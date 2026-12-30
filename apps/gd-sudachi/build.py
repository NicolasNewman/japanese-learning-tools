import argparse
import subprocess
import sys
from pathlib import Path


def build_command(platform, version, host, sudachipy_dir, dictionary_dir):
    command = [
        sys.executable,
        "-m",
        "nuitka",
        "--onefile",
        "gd_sudachi/main.py",
        "--onefile-tempdir-spec={CACHE_DIR}/gd-sdachi/{VERSION}",
        f"--product-version={version}",
        "--output-dir=../../dist/target/gd-sudachi/",
        f"--output-filename=gd-sudachi-{host}",
        f"--include-data-dir={sudachipy_dir / 'resources'}=sudachipy/resources",
        f"--include-data-dir={dictionary_dir / 'resources'}=sudachidict_core/resources",
    ]
    if platform == "macos":
        command.append("--static-libpython=no")
        if host.startswith("aarch64-apple-"):
            command.append("--disable-cache=ccache")
    elif platform == "windows":
        command.append("--assume-yes-for-downloads")
    return command


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--platform", required=True, choices=["linux", "macos", "windows"]
    )
    parser.add_argument("--version", default="1.0")
    args = parser.parse_args()

    expected_platform = {"linux": "linux", "macos": "darwin", "windows": "win32"}
    if sys.platform != expected_platform[args.platform]:
        parser.error(f"{args.platform} builds must run on {args.platform}")

    import sudachidict_core
    import sudachipy

    rustc = subprocess.run(["rustc", "-Vv"], check=True, capture_output=True, text=True)
    host = next(
        (
            line.removeprefix("host: ")
            for line in rustc.stdout.splitlines()
            if line.startswith("host: ")
        ),
        None,
    )
    if not host:
        raise RuntimeError("rustc did not report a host target")

    command = build_command(
        args.platform,
        args.version,
        host,
        Path(sudachipy.__path__[0]),
        Path(sudachidict_core.__path__[0]),
    )
    subprocess.run(command, check=True)


if __name__ == "__main__":
    main()
