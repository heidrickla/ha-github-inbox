# Development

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

`tools/make_brand.py` scales `brand/icon-source.png`, draws the wide logos in `custom_components/github_inbox/brand/`, and checks the outputs against Home Assistant's rules.

## Modules

| Module | Role |
|---|---|
| `api.py` | GitHub REST client: app JWTs, installation tokens, pagination. No Home Assistant imports. |
| `model.py` | Items and timelines from GitHub's JSON, the seen and waiting rules, the panel snapshot. No Home Assistant imports. |
| `sanitize.py` | Allowlist HTML sanitiser for GitHub's rendering. |
| `notes.py` | Notification text. |
| `coordinator.py` | The inbox: webhook events, the sync, notifications. |
| `store.py` | Persisted state: open items, seen marks, the activity log, recent delivery ids. |
| `route.py` | How GitHub reaches Home Assistant: a Home Assistant Cloud cloudhook or the external URL. |
| `webhook.py` | Signature check and delivery. |
| `config_flow.py`, `views.py` | App creation through GitHub's manifest flow, installation, reauth, reconfigure, options. |
| `sensor.py`, `event.py`, `entity.py` | The sensors, the activity event and the service device. |
| `services.py`, `diagnostics.py` | The resync action and the diagnostics download. |
| `panel.py`, `websocket.py`, `frontend/` | The panel's registration, its commands and the panel. |

The integration is built to the Integration Quality Scale's platinum rules; `custom_components/github_inbox/quality_scale.yaml` lists each rule with the reason for every exemption.

## Commits

Commit messages follow Conventional Commits: `type(scope): description`, with the type one of feat, fix, refactor, perf, style, test, docs, build, ops or chore, and the description in the imperative, lowercase, without a final period.

## Pull requests

- Add or update tests with the change.
- Add an entry to `CHANGELOG.md` for anything a user of the integration would notice.
- Keep the README current with the change.
