# GitHub Inbox for Home Assistant

See open GitHub issues, pull requests, reviews, and GitHub Actions status in your Home Assistant sidebar. GitHub sends updates by webhook, and Home Assistant can notify you about new activity, CI failures, and recoveries.

![GitHub Inbox overview with activity, CI, and repository summaries](docs/images/dashboard-overview-preview.png)

<!-- ha-marketplace:exclude-start -->
## Install

Open GitHub Inbox in Home Assistant and install it from the Marketplace. On Home Assistant 2026.10 or earlier, download it through HACS. Restart Home Assistant when prompted.

[![Open GitHub Inbox in Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=heidrickla&repository=ha-github-inbox&category=integration)

[![Set up GitHub Inbox](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=github_inbox)
<!-- ha-marketplace:exclude-end -->

## Connect GitHub

Open Settings > Devices & services > Add integration and select GitHub Inbox. Follow the prompts to create a private, read-only GitHub App and install it on the repositories you want to follow. Choose where to send notifications. GitHub Inbox appears in the sidebar for administrators after setup.

Requires Home Assistant 2026.3 or later, a GitHub account or organization you manage, and either Home Assistant Cloud or an external Home Assistant URL that GitHub can reach.

## Using the inbox

Filter by repository, item type, unseen activity, or items waiting on you. Open an issue or pull request to expand individual comments and reviews. Use the inbox sensors and activity event in Home Assistant dashboards and automations.

If setup says GitHub cannot reach Home Assistant, connect Home Assistant Cloud or set an external URL in Settings > System > Network, then retry.

- [Setup, notification settings, and removal](docs/setup.md)
- [Panel guide, automation examples, and troubleshooting](docs/how-it-works.md)
- [Report an issue](https://github.com/heidrickla/ha-github-inbox/issues)

<!-- ha-marketplace:exclude-start -->
[Changelog](CHANGELOG.md) · [Development](docs/development.md) · [MIT license](LICENSE)
<!-- ha-marketplace:exclude-end -->
