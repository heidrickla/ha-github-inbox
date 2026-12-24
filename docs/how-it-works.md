# How it works

## The panel in detail

| Part | What it shows |
|---|---|
| Tiles | Open issues, open pull requests (drafts counted apart), unseen items, items waiting on you, repositories, the oldest open item, and the last 7 days' activity with a sparkline. Click a tile to open its items: the first four filter the list (click again to clear), Repositories lists every item by repository, Oldest open opens that item, Activity goes to Recent activity. |
| By repository | Issues, pull requests and drafts per repository as stacked bars. Click a bar to filter the list to that repository. |
| Waiting on you | Items whose last word is someone else's, with the oldest listed. |
| Age of open items | Open items by age: a day, a week, a month, three months, a year, older. |
| Activity, last 14 days | Items opened, comments, reviews and closes per day. |
| The list | Every open item: title, number, repository, author, labels, age, the last word, `+additions −deletions` for pull requests and the comment count. Filter by kind, unseen or waiting; pick a repository; search; sort. |
| An open item | The description, then the timeline: every comment, review and line comment as one line (author, verb or review state, preview, time) that expands on click. Expand all, Collapse all, Open on GitHub. Opening an item marks it seen. |
| Recent activity | The newest 25 events across all repositories. |
| GitHub Actions CI | Failing, running and passing counts, then every installed repository with its latest default-branch run per active workflow; a failure ends when the workflow later passes for a commit of that branch, for example from a release tag; Dependabot update jobs are not counted. |

An item is unseen when someone other than you has written on it since you last opened it. It is waiting on you when the last comment or review is someone else's. You are the logins in the Your GitHub logins option.

Bodies are GitHub's own rendering, sanitised: links open on GitHub, images and videos become links, and scripts, styles and frames are dropped.

## Entities and actions

Each GitHub account has one service device.

| Entity | What it reports |
|---|---|
| Open issues | Open issues across the installed repositories. |
| Open pull requests | Open pull requests, including drafts. |
| Unseen | Items with activity from others since you last opened them. |
| Failing CI | The number of repositories with failing CI and their names. |
| Activity | Open, reopen, close, merge, comment, and review events. Attributes include the repository, item number and kind, title, URL, actor, whether the actor is a bot or one of your logins, and review state. |
| Last delivery | The latest webhook delivery time. This diagnostic sensor is disabled by default. |

The entities are unavailable after a failed sync or if the GitHub App is suspended or uninstalled. Administrators, automations, and scripts can run `github_inbox.resync` to refresh all configured accounts.

## Data updates

GitHub delivers each change to the webhook as it happens. Each delivery is checked against the app's webhook secret before it is read, and applied at once; a few seconds later the item is read from GitHub for its rendered text and full timeline.

A full sync runs at setup, on the resync action and the panel's Sync now, after Home Assistant Cloud reconnects, and when repositories are added to the installation or renamed. It reads only the items that changed since the stored copy, plus each repository's workflow list and its latest 50 default-branch Actions runs, and notifies once for anything it found that no webhook delivered. A repository GitHub refuses to list, or a listing cut short, keeps its stored items until a later sync reads it in full. An unreadable Actions listing keeps that repository's stored CI for the panel, marked unreadable, and the Failing CI sensor leaves it out; while the app lacks the Actions permission the sensor is unknown. A failed sync retries after 5, 15 and then 60 minutes.

Activity on a closed issue or a merged pull request does not return it to the list. A renamed repository keeps its items, seen marks and activity under the new name.

## Limits

- One entry covers one account or organization, with its own app. Add the integration again for another.
- The sync reads up to 1,000 open items per repository. Each item keeps its newest 200 comments, reviews and line comments.
- The activity log keeps 30 days, up to 500 events.
- GitHub does not redeliver a webhook Home Assistant missed; the sync after setup or a cloud reconnect recovers open items and new comments and reviews, and notifies them as one message.
- Images in comments are shown as links.

## More examples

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

Announce a new issue on one repository (`<account>` is your GitHub login in lowercase):

```yaml
triggers:
  - trigger: state
    entity_id: event.github_<account>_activity
conditions:
  - condition: template
    value_template: >-
      {{ trigger.to_state.attributes.event_type == 'opened'
         and trigger.to_state.attributes.kind == 'issue'
         and trigger.to_state.attributes.repo == '<account>/<repository>' }}
actions:
  - action: notify.mobile_app_phone
    data:
      title: New issue on <repository>
      message: "{{ trigger.to_state.attributes.title }}"
```

A dashboard badge for unseen items: add `sensor.github_<account>_unseen` as a badge or tile.

## Troubleshooting

| Symptom | Where to look |
|---|---|
| Nothing arrives | The app's page on GitHub, Advanced, Recent Deliveries, against the diagnostics' last delivery. Home Assistant answers 200 for a webhook no loaded entry has registered, so a 200 that leaves the last delivery unchanged means the entry is not loaded. 401 means the delivery was signed with a secret this entry does not hold, as when the app was recreated elsewhere. |
| A repair says GitHub cannot reach Home Assistant | The chosen route is down: sign in to Home Assistant Cloud, set an external URL, or Reconfigure to the other route. |
| The panel says Sync failed | Hover the chip for GitHub's answer. A rate limit or an outage clears on the next retry; Sync now retries at once. |
| A page says "Nothing is waiting" | The setup was closed or restarted. Start it again from Devices & services. |
| GitHub refuses the app name | Another app has it. Go back and choose another. |
| GitHub says it didn't find an App Manifest | The create page opened in a browser other than the one that sent the app's description. Start the setup again; if the phone asks which app opens GitHub, choose the browser the page opened in. From the Home Assistant app, Home Assistant needs a second address (Home Assistant Cloud or a local URL). |
| Last delivery is old | Enable the Last delivery sensor; compare it with GitHub's Recent Deliveries. |
| Actions permission needed | Follow the repair's GitHub App settings link, add Actions read under Repository permissions, tick Workflow run under Subscribe to events, and save. Then accept the new permission on the installation and Sync now. |

Diagnostics (the integration's three dots, Download diagnostics) carry the sync state and counts. The key, the webhook secret and id, the notify services, the app and installation ids and every account, organization and repository name are redacted, and no titles or bodies are included.
