# GitHub Inbox for Home Assistant

Open issues, pull requests and GitHub Actions CI across your GitHub repositories, in a Home Assistant sidebar panel that GitHub updates by webhook.

![GitHub Inbox overview with activity, CI and repository summaries](docs/images/dashboard-overview-preview.png)

The screenshots render the committed panel with invented repositories and activity; they contain no account data.

## Quick start

| Step | What to do |
|---|---|
| Install | Press the button, then Download, and restart Home Assistant. [![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=heidrickla&repository=ha-github-inbox&category=integration) |
| Connect | Press the button, then Submit, Create GitHub App on GitHub, install the app on your repositories, and Submit on the last screen. [![Open your Home Assistant instance and start setting up GitHub Inbox.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=github_inbox) |
| Check | GitHub Inbox appears in the sidebar for administrators and fills as the first sync completes. |

The integration creates a private, read-only GitHub App for your account from inside the config flow. GitHub hands the app's key and webhook secret to Home Assistant once; the setup asks for nothing to be typed, and no personal access token is involved. New activity and CI failures or recoveries can also notify your phone.

## Requirements

| Need | Detail |
|---|---|
| Home Assistant | 2026.3 or later |
| A route GitHub can reach | Home Assistant Cloud (a cloudhook is made for you) or an external URL reachable from the internet |
| GitHub | An account, or an organization you own |

## What you get

### The panel

GitHub Inbox in the sidebar, for administrators. Dark by default; the theme button cycles dark, light and Home Assistant default, which follows your Home Assistant theme.

![GitHub Inbox list filtered to open issues, with one issue open](docs/images/dashboard-filtered-preview.png)

Tiles count open issues, pull requests, unseen items and items waiting on you; charts show items by repository, by age and the last 14 days of activity; the list holds every open item with its timeline collapsed to one line per comment or review; a CI section shows the latest default-branch run of each active workflow per repository. The full tour is in [docs/how-it-works.md](docs/how-it-works.md).

### Entities

One service device per GitHub account.

| Entity | Type | What it is |
|---|---|---|
| Open issues | sensor | Open issues across the installed repositories. |
| Open pull requests | sensor | Open pull requests, drafts included. |
| Unseen | sensor | Items with activity from others since you last opened them. |
| Failing CI | sensor | Installed repositories whose latest workflow run fails; their names are an attribute. Unknown while the app cannot read Actions. |
| Activity | event | Fires for every event: `opened`, `reopened`, `closed`, `merged`, `commented`, `reviewed`, with `repo`, `number`, `kind`, `title`, `url`, `actor`, `bot`, `own` and `state` attributes. |
| Last delivery | sensor (diagnostic, disabled by default) | When GitHub last delivered a webhook. |

The entities are unavailable after a failed sync and while GitHub reports the app uninstalled or suspended.

### Notifications and actions

New activity goes to the notify services you pick and, optionally, to Home Assistant's notification list, batched over 5 seconds. Your own and bot activity is left out unless you turn it on.

`github_inbox.resync` reads every open issue and pull request again, for every account. Only administrators may call it; automations and scripts run it.

## Configuration

Settings, Devices & services, GitHub Inbox, Configure:

| Option | Default |
|---|---|
| Notify services | none |
| Home Assistant notification | on |
| Notify on | new and reopened items, comments, reviews |
| Include bots | off |
| Include my own activity | off |
| CI notifications | on |
| Your GitHub logins | the account |

Each option, the setup's Advanced section, reconfiguring the route, re-authentication and removal are described in [docs/setup.md](docs/setup.md).

## Example

Flash the office light when a review asks for changes (`<account>` is your GitHub login in lowercase):

```yaml
triggers:
  - trigger: state
    entity_id: event.github_<account>_activity
conditions:
  - condition: template
    value_template: >-
      {{ trigger.to_state.attributes.event_type == 'reviewed'
         and trigger.to_state.attributes.state == 'changes_requested' }}
actions:
  - action: light.turn_on
    target:
      entity_id: light.office
    data:
      flash: short
```

## How it updates

GitHub pushes each change to the webhook, signed with the app's secret, and the inbox applies it at once. A full sync runs at setup, on the resync action, after Home Assistant Cloud reconnects and when repositories are added; there is no polling. Limits and the data-update details are in [docs/how-it-works.md](docs/how-it-works.md).

## Troubleshooting

| Symptom | Fix |
|---|---|
| A repair says GitHub cannot reach Home Assistant | Sign in to Home Assistant Cloud, set an external URL, or Reconfigure to the other route. |
| GitHub says it didn't find an App Manifest | The create page opened in another browser. Start the setup again and pick the browser the page opened in. |
| Actions permission needed | Follow the repair's link, add Actions read and the Workflow run event, then accept the permission on the installation. |

More symptoms, and what the diagnostics download holds, are in [docs/how-it-works.md](docs/how-it-works.md#troubleshooting).

## Removing it

Delete the integration under Settings, Devices & services; this removes the cloudhook and the stored inbox. Then delete the GitHub App on GitHub (its page, Advanced, Delete GitHub App).

## Links

[CHANGELOG.md](CHANGELOG.md), [docs/development.md](docs/development.md) for development and contributions, and the [MIT licence](LICENSE).
