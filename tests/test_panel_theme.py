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
        ("VERSION", "59854984853104df5c353e2f681a15fc7924742f9a2e468c29af248dce45ce03"),
        (
            "theme.css",
            "e5f2977e05c50d088b9fafcd4e12c8a85a99a5123786cceca469e790f1ed9c65",
        ),
        (
            "theme.js",
            "66d564d4e22725963a89b82fc96e51b0b91fb95336cd0a5c2aed5f66ce3952f2",
        ),
    ],
)
def test_vendored_airgap_theme_matches_version_1_0_0(name: str, digest: str) -> None:
    assert sha256((THEME / name).read_bytes()).hexdigest() == digest


def test_panel_has_no_local_palette() -> None:
    panel = (FRONTEND / "github-inbox-panel.js").read_text(encoding="utf-8")
    assert not re.search(r"--[\w-]+\s*:", panel)
    assert not re.search(r"#[0-9a-fA-F]{3,8}\b|rgba?\((?!var\()", panel)
