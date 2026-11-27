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
        ("VERSION", "1e5b51cde515396a9fa762909cf8ca6584ccc564b325d2eebeea76175fe95c4d"),
        (
            "theme.css",
            "48ca3cd3992698f58093bb9eec141452f994c2da9d9ea70f45079d23be893bf6",
        ),
        (
            "theme.js",
            "da4bae5b985f46d3cc09af6b5c9e28b98071b80b982ca4ac7cf47a0281417f35",
        ),
    ],
)
def test_vendored_airgap_theme_matches_version_1_2_0(name: str, digest: str) -> None:
    assert sha256((THEME / name).read_bytes()).hexdigest() == digest


def test_panel_has_no_local_palette() -> None:
    panel = (FRONTEND / "github-inbox-panel.js").read_text(encoding="utf-8")
    assert not re.search(r"--[\w-]+\s*:", panel)
    assert not re.search(r"#[0-9a-fA-F]{3,8}\b|rgba?\((?!var\()", panel)
