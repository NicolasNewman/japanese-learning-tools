fn main() {
    // libmpv-wrapper loads `libmpv.dylib` by name, and dyld doesn't search
    // Homebrew's Apple Silicon prefix unless the executable lists it
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("macos") {
        println!("cargo:rustc-link-arg-bins=-Wl,-rpath,/opt/homebrew/lib");
    }
    tauri_build::build()
}
