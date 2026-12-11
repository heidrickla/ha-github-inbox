"""The inbox detail view links to GitHub items and their timeline entries."""

import shutil
import subprocess
from pathlib import Path

import pytest


def test_detail_limits_links_to_github_and_keeps_timeline_anchors() -> None:
    node = shutil.which("node")
    if node is None:
        pytest.skip("Node.js is required to render the panel")

    panel = (
        Path(__file__).resolve().parents[1]
        / "custom_components/github_inbox/frontend/github-inbox-panel.js"
    )
    subprocess.run(
        [
            node,
            "--input-type=module",
            "-e",
            """
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
let panel;
globalThis.HTMLElement = class {};
globalThis.CSSStyleSheet = class { replaceSync() {} };
globalThis.customElements = { get() {}, define(_name, component) { panel = component; } };
await import("data:text/javascript;base64," + readFileSync(process.argv[1], "base64"));
const item = "https://github.com/example/project/pull/12";
const entry = item + "#discussion_r34";
const detail = {
  _details: new Map([["item", {
    timeline: [
      { id: "comment", url: entry },
      { id: "external", url: "https://example.invalid/timeline" },
    ],
  }]]),
  _openEntries: new Set(),
};
const render = (url) =>
  panel.prototype._detailHtml.call(detail, { key: "item", kind: "pr", url }, () => false);
const allowed = render(item);
assert.ok(allowed.includes('href="' + item + '"'), "keep the pull request link");
assert.ok(allowed.includes('href="' + entry + '"'), "keep the anchored comment link");
assert.ok(!allowed.includes('href="https://example.invalid/timeline"'), "omit external timeline links");
const external = render("http://github.com/example/project/pull/12");
assert.ok(!external.includes('href="http:'), "omit insecure item links");
""",
            str(panel),
        ],
        check=True,
        timeout=10,
    )
