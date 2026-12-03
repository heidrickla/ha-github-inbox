# Contributing

Issues and pull requests are welcome on GitHub.

## Checks

Run these from the repository root with Python 3.14 and `pytest-homeassistant-custom-component` 0.13.357 installed.

| Check | Command |
|---|---|
| Tests, 95 percent coverage | `python -m pytest tests --cov=custom_components/github_inbox --cov-fail-under=95` |
| Types | `python -m mypy custom_components/github_inbox` |
| Lint and format | `python -m ruff check .` and `python -m ruff format --check .` |
| Home Assistant and HACS rules | `python tools/validate_local.py` |

A change to the panel (`custom_components/github_inbox/frontend/github-inbox-panel.js`) keeps the vendored Airgap Theme files under `frontend/airgap-theme/` unchanged; `tests/test_panel_theme.py` pins their digests.

## Commits

Commit messages follow Conventional Commits: `type(scope): description`, with the type one of feat, fix, refactor, perf, style, test, docs, build, ops or chore, and the description in the imperative, lowercase, without a final period.

## Pull requests

- Add or update tests with the change.
- Add an entry to `CHANGELOG.md` for anything a user of the integration would notice.
- Keep the README current with the change.
