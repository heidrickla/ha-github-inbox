"""The GitHub Inbox panel uses the pinned Airgap Theme palette."""

import re
from hashlib import sha256
from pathlib import Path

import pytest

FRONTEND = (
    Path(__file__).resolve().parents[1] / "custom_components/github_inbox/frontend"
)
THEME = FRONTEND / "airgap-theme"


# SHA-256 of the three upstream files for the pinned release.
@pytest.mark.parametrize(
    ("name", "digest"),
    [
        ("VERSION", "10e2e117b01523891ca271a615ae36e9d5e52348fd7d642f66727602c1b8dcbe"),
        (
            "theme.css",
            "d42df6a9fc296b34b53c720ca0fabcff5fa08a15aabcd72f21c92e2e032f5467",
        ),
        (
            "theme.js",
            "546a8e986bd307589e88689639dff87efd591f68b89b162b78e7c1d0d08f7374",
        ),
    ],
)
def test_vendored_airgap_theme_matches_version_1_3_1(name: str, digest: str) -> None:
    assert sha256((THEME / name).read_bytes()).hexdigest() == digest


def test_panel_has_no_local_palette() -> None:
    panel = (FRONTEND / "github-inbox-panel.js").read_text(encoding="utf-8")
    assert not re.search(r"--[\w-]+\s*:", panel)
    assert not re.search(r"#[0-9a-fA-F]{3,8}\b|rgba?\((?!var\()", panel)


def test_panel_toggle_cycles_dark_light_and_home_assistant_default() -> None:
    panel = (FRONTEND / "github-inbox-panel.js").read_text(encoding="utf-8")
    assert 'const THEMES = ["dark", "light", "default"];' in panel
