# Changelog

Everything a user of this integration would notice, newest first. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); the version numbers are the ones in `manifest.json`.

## [0.2.4] - 2026-12-24

### Changed

- Update the panel to Airgap Theme 1.4: passing CI is green instead of teal, and red, amber, blue and gray text have more contrast in light and dark mode.

### Fixed

- A failed run on the default branch stops counting once the same workflow passes for one of that branch's commits under a tag or another branch, so a release that failed as a trial and then passed from its tag no longer leaves the repository failing.

## [0.2.3] - 2026-12-11

### Changed

- Simplify the Marketplace README and move the setup details and automation examples into the linked guides.

### Fixed

- Check that links from issue and pull request details use HTTPS on GitHub, including links to individual comments and reviews.

## [0.2.2] - 2026-12-03

### Fixed

- Vendor Airgap Theme 1.3.1: light-mode cyan reaches 4.5:1 contrast, so cyan text and the primary button read on every light surface; in the Home Assistant default theme, card subtitles lose their letter-spacing and tiles their tinted gradient.

## [0.2.1] - 2026-12-03

### Fixed

- Diagnostics redact the GitHub account, organization and repository names wherever they appear, including in a sync error's API path, as well as the app and installation ids and the Your GitHub logins option.
- The Failing CI sensor is unknown while the app cannot read Actions, and leaves out a repository whose Actions listing GitHub refused, where it used to count stored runs.
- A sync that fails with an unexpected error retries on the same 5, 15 and 60 minute backoff as a GitHub error.

### Changed

- The README is the short store page; setup, options, the panel tour, limits and troubleshooting moved to `docs/setup.md` and `docs/how-it-works.md`, and the module map to `docs/development.md`.

## [0.2.0] - 2026-12-03

### Added

- The panel's theme button cycles dark, light and Home Assistant default. Default draws the panel with your Home Assistant theme's colors and font, flat, with no glow, grid or scan sweep. The button names the next theme, the choice is remembered and the first visit stays dark. Airgap Theme 1.3.0.

## [0.1.13] - 2026-12-03

### Changed

- The README opens with the panel preview and a quick start, lists the requirements, and links the development guide in `docs/development.md`.
- The panel previews and both setup screens are retaken, and the setup screen shows the Actions runs permission.
- A test asserts that the resync action admits the owner and refuses a system user.

## [0.1.12] - 2026-11-26

### Changed

- Airgap Theme 1.2.0 gives the repository chart rounded, separated fills with colour-matched glows.
- Amber highlights requested changes, a retained snapshot, unreadable CI, unknown sync or CI status, and an installation still waiting for its first delivery.

## [0.1.11] - 2026-11-26

### Changed

- The sidebar panel uses Airgap Theme 1.0.0, including its animated background and dark and light styles.

## [0.1.10] - 2026-11-16

### Fixed

- A workflow that runs less often than the repository's other workflows, such as a nightly job, no longer drops out of CI status. A failing one no longer sends a recovery notice.

## [0.1.9] - 2026-11-14

### Fixed

- A disabled workflow no longer keeps a repository's CI failing with its last run, and Dependabot update jobs no longer count as CI.

## [0.1.8] - 2026-10-31

### Added

- GitHub Actions status for every installed repository, with the latest default-branch run of each workflow in the panel and a Failing CI sensor.
- Notifications when a repository starts failing CI or recovers to passing, with a CI notification option.
- A repair with GitHub links to add Actions read permission and the Workflow run event subscription to an existing app.

## [0.1.7] - 2026-10-30

### Changed

- The integration ships `translations/en.json` alone, as Home Assistant's integration marketplace expects, and `hacs.json` carries only the keys it reads.

### Fixed

- Submit on the Connect GitHub screen works with Advanced collapsed. Before, the dialog left the app name and route empty and answered "Not all required fields are filled in."

## [0.1.6] - 2026-10-29

### Changed

- The setup asks for nothing to be typed. The first screen is Connect GitHub with one Submit; the app's name, an organization and the webhook route sit in a collapsed Advanced section with their defaults.
- When GitHub cannot reach Home Assistant, the setup shows how to fix it (Home Assistant Cloud or an external URL) and checks again on Submit, instead of ending.
- The last step chooses where notifications go, with the phones that have the Home Assistant app already ticked, so a new inbox notifies without a trip to Configure.
- The README opens the repository in HACS and starts the setup with My Home Assistant buttons.

## [0.1.5] - 2026-10-23

### Fixed

- A setup cut off by a Home Assistant restart while it waited on GitHub no longer leaves its Home Assistant Cloud webhook behind. The integration records each cloudhook it makes and, at startup and when a setup opens, deletes those that no entry on the cloud route and no open setup uses.

## [0.1.4] - 2026-10-23

### Added

- The panel's tiles open their items in the list: open issues, open pull requests, unseen and waiting on you set the list's filter, a second press clears it; repositories lists every open item by repository; oldest open opens that item; activity goes to recent activity.

### Fixed

- A long title in Waiting on you is cut at the card's edge. It had run past the card and widened the page.

## [0.1.3] - 2026-10-23

### Fixed

- On Android with the GitHub app installed, Open website on the install step opens GitHub's install page in the browser. The GitHub app had shown a list of browsers first.

## [0.1.2] - 2026-10-23

### Fixed

- On Android with the GitHub app installed, GitHub's create page stays in the browser that sent the app's description. The browser had handed it to the GitHub app, which offered other browsers, and GitHub answered "We didn't find an App Manifest for your request" in any of them.

## [0.1.1] - 2026-10-23

### Fixed

- Setup started from the Home Assistant app opens GitHub's create page in the phone's browser, at another of Home Assistant's addresses, where GitHub has your sign-in. GitHub had answered "We didn't find an App Manifest for your request".

## [0.1.0] - 2026-10-23

### Added

- A private GitHub App created from the config flow through GitHub's manifest flow, installed on all repositories or a selection, with its webhook on Home Assistant Cloud or the external URL.
- The GitHub Inbox sidebar panel: tiles, charts by repository, age and day, the open-item list with filters, and each item's timeline collapsed to one line per comment or review.
- Sensors for open issues, open pull requests, unseen items and the last delivery; an activity event entity.
- Notifications to chosen notify services and a persistent notification, batched over 5 seconds, with a link into the panel on the Companion app.
- The `github_inbox.resync` administrator action.
- The Your GitHub logins option, for an organization's inbox: the logins counted as you for own activity, unseen and waiting.
- Re-authentication, reconfiguration of the webhook route, a repair when the route is down, and diagnostics.
