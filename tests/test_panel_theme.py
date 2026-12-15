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
        ("VERSION", "78b591400c56b7b67b8cb3b2b8a8e65e9093897f02ce0878e6b5405c68620fa7"),
        (
            "theme.css",
            "a8be8921a6f84ac6b945bd94de09ea5e134e024dafd49a65a99f46b88a0522ed",
        ),
        (
            "theme.js",
            "c9b75e8dfccef8e357154768efaa2f48bdbd79cb3414dd1b206e99583e48d5cc",
        ),
    ],
)
def test_vendored_airgap_theme_matches_version_1_4_0(name: str, digest: str) -> None:
    assert sha256((THEME / name).read_bytes()).hexdigest() == digest


def test_panel_has_no_local_palette() -> None:
    panel = (FRONTEND / "github-inbox-panel.js").read_text(encoding="utf-8")
    assert not re.search(r"--[\w-]+\s*:", panel)
    assert not re.search(r"#[0-9a-fA-F]{3,8}\b|rgba?\((?!var\()", panel)


def test_panel_toggle_cycles_dark_light_and_home_assistant_default() -> None:
    panel = (FRONTEND / "github-inbox-panel.js").read_text(encoding="utf-8")
    assert 'const THEMES = ["dark", "light", "default"];' in panel
