import importlib.util
import os
import subprocess
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

spec = importlib.util.spec_from_file_location(
    "gd_sudachi_build", Path(__file__).resolve().parents[1] / "build.py"
)
build = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)


@pytest.mark.parametrize(
    "args",
    [
        ["-c", "from gd_sudachi import main"],
        ["gd_sudachi/main.py", "--help"],
    ],
)
def test_cli_imports_as_package_and_script(args):
    env = os.environ.copy()
    env.pop("PYTHONPATH", None)
    subprocess.run(
        [sys.executable, *args],
        cwd=Path(__file__).resolve().parents[1],
        env=env,
        check=True,
        capture_output=True,
        text=True,
    )


@pytest.mark.parametrize(
    "platform",
    ["linux", "macos", "windows"],
)
def test_build_command(platform):
    command = build.build_command(
        platform,
        "1.2.3",
        "test-target",
        Path("with spaces/sudachi"),
        Path("dictionary"),
    )
    assert "--product-version=1.2.3" in command
    assert "--output-filename=gd-sudachi-test-target" in command
    sudachi_resources = Path("with spaces/sudachi/resources")
    assert f"--include-data-dir={sudachi_resources}=sudachipy/resources" in command
    assert (
        f"--include-data-dir={Path('dictionary/resources')}=sudachidict_core/resources"
        in command
    )
    assert ("--static-libpython=no" in command) == (platform == "macos")
    assert ("--assume-yes-for-downloads" in command) == (platform == "windows")


@pytest.mark.parametrize(
    ("platform", "host", "disabled"),
    [
        ("macos", "aarch64-apple-darwin", True),
        ("macos", "x86_64-apple-darwin", False),
        ("linux", "aarch64-unknown-linux-gnu", False),
        ("windows", "aarch64-pc-windows-msvc", False),
    ],
)
def test_disable_ccache_only_on_apple_silicon(platform, host, disabled):
    command = build.build_command(platform, "1.0", host, Path("sudachi"), Path("dict"))
    assert ("--disable-cache=ccache" in command) == disabled


@pytest.mark.parametrize(
    ("version_args", "expected"), [([], "1.0"), (["--version", "2.3.4"], "2.3.4")]
)
def test_main_forwards_version_and_host(monkeypatch, version_args, expected):
    monkeypatch.setattr(sys, "argv", ["build.py", "--platform", "linux", *version_args])
    monkeypatch.setattr(sys, "platform", "linux")
    monkeypatch.setitem(sys.modules, "sudachipy", SimpleNamespace(__path__=["sudachi"]))
    monkeypatch.setitem(
        sys.modules, "sudachidict_core", SimpleNamespace(__path__=["dict"])
    )
    calls = []

    def run(command, **kwargs):
        calls.append(command)
        return SimpleNamespace(stdout="release: 1.0\nhost: x86_64-unknown-linux-gnu\n")

    monkeypatch.setattr(subprocess, "run", run)
    build.main()

    assert calls[0] == ["rustc", "-Vv"]
    assert f"--product-version={expected}" in calls[1]
    assert "--output-filename=gd-sudachi-x86_64-unknown-linux-gnu" in calls[1]


def test_main_fails_without_rust_host(monkeypatch):
    monkeypatch.setattr(sys, "argv", ["build.py", "--platform", "linux"])
    monkeypatch.setattr(sys, "platform", "linux")
    monkeypatch.setitem(sys.modules, "sudachipy", SimpleNamespace(__path__=["sudachi"]))
    monkeypatch.setitem(
        sys.modules, "sudachidict_core", SimpleNamespace(__path__=["dict"])
    )
    monkeypatch.setattr(
        subprocess, "run", lambda *args, **kwargs: SimpleNamespace(stdout="")
    )

    with pytest.raises(RuntimeError, match="rustc did not report a host target"):
        build.main()


def test_main_rejects_building_for_another_platform(monkeypatch, capsys):
    monkeypatch.setattr(sys, "argv", ["build.py", "--platform", "windows"])
    monkeypatch.setattr(sys, "platform", "darwin")

    with pytest.raises(SystemExit) as exc:
        build.main()

    assert exc.value.code == 2
    assert "windows builds must run on windows" in capsys.readouterr().err
