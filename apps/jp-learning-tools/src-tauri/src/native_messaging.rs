//! Registers the subs2clipboard native messaging host with Firefox.

use std::error::Error;
use std::fs;
use std::path::{Path, PathBuf};

use tauri::path::BaseDirectory;
use tauri::{AppHandle, Manager};

// Must match the name the extension passes to `connectNative`
#[cfg(not(windows))]
const HOST_NAME: &str = "subs2clipboard_native_messenger";

/// Where Firefox looks for the manifest. On Windows the location is instead
/// given by the registry key in `windows/fragments/registry.wxs`.
fn manifest_path(app: &AppHandle) -> tauri::Result<PathBuf> {
    #[cfg(windows)]
    return Ok(app.path().app_data_dir()?.join("manifest-firefox.json"));

    #[cfg(not(windows))]
    {
        let directory = if cfg!(target_os = "macos") {
            "Library/Application Support/Mozilla/NativeMessagingHosts"
        } else {
            ".mozilla/native-messaging-hosts"
        };
        Ok(app
            .path()
            .home_dir()?
            .join(directory)
            .join(format!("{HOST_NAME}.json")))
    }
}

/// Writes the template with its `path` set to `host`, replacing a stale
/// manifest left by an app which has since moved.
fn write_manifest(template: &Path, host: &Path, destination: &Path) -> Result<(), Box<dyn Error>> {
    if !host.is_file() {
        return Err(format!("Native messaging host not found: {}", host.display()).into());
    }

    let mut manifest: serde_json::Value = serde_json::from_str(&fs::read_to_string(template)?)?;
    manifest["path"] = host.to_string_lossy().into_owned().into();
    let contents = serde_json::to_string_pretty(&manifest)?;

    if fs::read_to_string(destination).is_ok_and(|current| current == contents) {
        return Ok(());
    }
    if let Some(parent) = destination.parent() {
        fs::create_dir_all(parent)?;
    }
    fs::write(destination, contents)?;
    Ok(())
}

fn install(app: &AppHandle) -> Result<(), Box<dyn Error>> {
    let template = app.path().resolve(
        "resources/manifest/manifest-firefox.json",
        BaseDirectory::Resource,
    )?;
    // Tauri places sidecars next to the app executable
    let host = std::env::current_exe()?.with_file_name(format!(
        "subs2clipboard-native-messenger{}",
        std::env::consts::EXE_SUFFIX
    ));
    write_manifest(&template, &host, &manifest_path(app)?)
}

#[tauri::command]
pub fn install_firefox_manifest(app: AppHandle) -> Result<(), String> {
    install(&app).map_err(|error| error.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn writes_and_updates_the_manifest() {
        let root = std::env::temp_dir().join(format!("jplt-manifest-{}", std::process::id()));
        fs::create_dir_all(&root).unwrap();
        let template = root.join("template.json");
        fs::write(&template, r#"{"name":"host","path":"PATH_TO_EXECUTABLE"}"#).unwrap();
        let destination = root.join("missing/dir/manifest.json");

        assert!(write_manifest(&template, &root.join("absent"), &destination).is_err());
        assert!(!destination.exists());

        for name in ["old-host", "new-host"] {
            let host = root.join(name);
            fs::write(&host, "").unwrap();
            write_manifest(&template, &host, &destination).unwrap();

            let written: serde_json::Value =
                serde_json::from_str(&fs::read_to_string(&destination).unwrap()).unwrap();
            assert_eq!(written["name"], "host");
            assert_eq!(written["path"], host.to_string_lossy().as_ref());
        }

        fs::remove_dir_all(root).unwrap();
    }
}
