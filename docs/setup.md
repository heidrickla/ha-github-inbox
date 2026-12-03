# Setup and configuration

## Requirements

- Home Assistant 2026.3 or later.
- A route GitHub can reach: a Home Assistant Cloud subscription (the integration makes a cloudhook), or an external URL reachable from the internet (Settings, System, Network).
- A GitHub account, or an organization you own.

## Installation

1. Open the repository in HACS with the README's button, press Download, and restart Home Assistant when it asks.
2. Start the setup with the README's second button, or Settings, Devices & services, Add integration, GitHub Inbox.

The setup asks for nothing to be typed:

1. Connect GitHub: press Submit. A window opens on GitHub showing the app it is about to create.
2. Press Create GitHub App on GitHub. The dialog moves on to the app's install page.
3. Install it on all repositories, or a selection. GitHub returns you to Home Assistant.
4. Notifications: your phones with the Home Assistant app are already ticked. Press Submit.

The Advanced section of the first screen holds the app's name, an organization to create it on instead of your account, and the webhook route; the defaults fit most setups. If GitHub cannot reach Home Assistant yet, the setup says so and links to Home Assistant Cloud and the network settings, and Submit checks again.

![The Connect GitHub setup screen with the Advanced section collapsed](images/setup.png)

![The setup screen shown when GitHub cannot reach Home Assistant](images/no-route.png)

Without the buttons: HACS, the three-dot menu, Custom repositories, add `https://github.com/heidrickla/ha-github-inbox` as an Integration, download GitHub Inbox and restart. Manual install: copy `custom_components/github_inbox` into your configuration's `custom_components` folder and restart.

From the Home Assistant app, the GitHub pages open in the phone's browser at another of Home Assistant's addresses: the Home Assistant Cloud address while the app uses the local one, the local address otherwise. On Android the create and install pages first open an `intent:` address that no app handles, so the browser keeps GitHub's pages and does not pass them to the GitHub app.

The first sync reads every open issue, pull request and repository's latest default-branch Actions runs; the panel fills as it completes.

A setup that is closed, or cut off by a restart, leaves no cloudhook behind: the integration records each cloudhook it makes and deletes those no entry or open setup uses, at startup and whenever a setup opens.

## Installation parameters

| Parameter | Meaning |
|---|---|
| App name | The GitHub App's name, up to 34 characters. GitHub App names are unique across GitHub; the default carries a random suffix. |
| Organization | An organization's login to create the app under it, for that organization's repositories. Blank for your personal account. |
| Webhook route | Home Assistant Cloud or the external URL. Only the routes available now are offered. |

The app is private, read-only (issues, pull requests, Actions and metadata), and subscribed to issues, issue comments, pull requests, reviews, review comments, repository and workflow run events.

## Configuration parameters

Settings, Devices & services, GitHub Inbox, Configure:

| Option | Default | Meaning |
|---|---|---|
| Notify services | none | The `notify` services to send to, such as `mobile_app_<phone>`. |
| Home Assistant notification | on | Also post to Home Assistant's notification list. |
| Notify on | new and reopened items, comments, reviews | Which events notify. Closed and merged is the fourth choice. |
| Include bots | off | Notify for activity by bots such as Dependabot. |
| Include my own activity | off | Notify for activity by your GitHub logins. |
| CI notifications | on | Notify when a repository starts failing CI or recovers to passing. |
| Your GitHub logins | the account | The logins counted as you for own activity, unseen and waiting. For an organization's inbox, add your personal login. |

Saving reloads the inbox with the new options.

## Notifications

New activity goes to the notify services you choose and, optionally, to a persistent notification. Events within 5 seconds of each other become one message ("3 updates in your repositories"). Each message is its own card in Home Assistant's notification list. On the Home Assistant Companion app a notification opens the panel and carries an Open on GitHub action. Your own and bot activity is left out unless you turn it on. CI failure and recovery notifications include the workflow run link regardless of who pushed.

## Reconfiguring

Reconfigure on the integration's menu moves the webhook between Home Assistant Cloud and the external URL, and points the GitHub App at the new address.

## Re-authenticating

Home Assistant asks for re-authentication when GitHub stops accepting the app's key or reports the app uninstalled or suspended. If the app still exists, the flow reinstalls it; if GitHub no longer accepts its key, it creates a new app on the same webhook. Reinstalling the app from GitHub's side is followed without a re-authentication: the installation's own webhook delivery names it.

## Removing it

1. Settings, Devices & services, GitHub Inbox, the three dots, Delete. This removes the cloudhook and the stored inbox.
2. On GitHub, open the app (the device page's Visit link, or Settings, Developer settings, GitHub Apps), then Advanced, Delete GitHub App.
