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
        ("VERSION", "64d23f858ef51b0f996e4966d4e27c0371b437e2d2787890b1f7ad22d4ec5663"),
        (
            "theme.css",
            "484e6eb9221a610e2cc405c250ec088425e1e1ce29425bcf7f9fcc97f3145a5f",
        ),
        (
            "theme.js",
            "b01f30781664e373bf6ce09db828aab0318031910d9413259e0cbe4e78b11a2a",
        ),
    ],
)
def test_vendored_airgap_theme_matches_version_1_3_0(name: str, digest: str) -> None:
    assert sha256((THEME / name).read_bytes()).hexdigest() == digest


def test_panel_has_no_local_palette() -> None:
    panel = (FRONTEND / "github-inbox-panel.js").read_text(encoding="utf-8")
    assert not re.search(r"--[\w-]+\s*:", panel)
    assert not re.search(r"#[0-9a-fA-F]{3,8}\b|rgba?\((?!var\()", panel)


def test_panel_toggle_cycles_dark_light_and_home_assistant_default() -> None:
    panel = (FRONTEND / "github-inbox-panel.js").read_text(encoding="utf-8")
    assert 'const THEMES = ["dark", "light", "default"];' in panel
