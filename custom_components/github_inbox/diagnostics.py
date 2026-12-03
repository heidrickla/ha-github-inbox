"""Diagnostics: counts and sync state, with secrets and every account, organization and repository name redacted."""

from __future__ import annotations

import re
from typing import Any

from homeassistant.components.diagnostics import REDACTED, async_redact_data
from homeassistant.core import HomeAssistant

from . import model
from .const import (
    CONF_ACCOUNT,
    CONF_ACCOUNT_ID,
    CONF_APP_ID,
    CONF_APP_SLUG,
    CONF_APP_URL,
    CONF_INSTALLATION_ID,
    CONF_ME,
    CONF_NOTIFY_TARGETS,
    CONF_PRIVATE_KEY,
    CONF_WEBHOOK_ID,
    CONF_WEBHOOK_SECRET,
)
from .coordinator import InboxConfigEntry

# Secrets, and the fields that name the GitHub account, its app or its installation.
TO_REDACT = {
    CONF_PRIVATE_KEY,
    CONF_WEBHOOK_SECRET,
    CONF_WEBHOOK_ID,
    CONF_ACCOUNT,
    CONF_ACCOUNT_ID,
    CONF_APP_ID,
    CONF_APP_SLUG,
    CONF_APP_URL,
    CONF_INSTALLATION_ID,
}
# Notify service names carry device names; `me` lists the user's logins.
OPTIONS_TO_REDACT = {CONF_NOTIFY_TARGETS, CONF_ME}


def _scrub(value: Any, names: re.Pattern[str]) -> Any:
    """Redact account and repository names wherever free text carries them (an error names its API path)."""
    if isinstance(value, str):
        return names.sub(REDACTED, value)
    if isinstance(value, dict):
        return {k: _scrub(v, names) for k, v in value.items()}
    if isinstance(value, list):
        return [_scrub(v, names) for v in value]
    return value


def _names(entry: InboxConfigEntry) -> re.Pattern[str]:
    coordinator = entry.runtime_data
    # The account is required at setup, so the set is never empty.
    found = {coordinator.account, *coordinator.me}
    for repo in coordinator.store.data["repos"]:
        found.update({repo, *repo.split("/")})
    found.discard("")
    alternatives = "|".join(re.escape(n) for n in sorted(found, key=len, reverse=True))
    # Whole names only: a short login must not eat part of an ordinary word.
    return re.compile(rf"(?<![\w.-])(?:{alternatives})(?![\w.-])", re.IGNORECASE)


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: InboxConfigEntry
) -> dict[str, Any]:
    coordinator = entry.runtime_data
    stored = coordinator.store.data
    report: dict[str, Any] = {
        "entry": {
            "data": async_redact_data(dict(entry.data), TO_REDACT),
            "options": async_redact_data(dict(entry.options), OPTIONS_TO_REDACT),
        },
        "sync": {
            "state": coordinator.sync_state,
            "error": coordinator.sync_error,
            "installation_lost": coordinator.installation_lost,
            "last_sync": stored["last_sync"],
            "last_delivery": stored["last_delivery"],
            "last_update_success": coordinator.last_update_success,
        },
        "counts": {
            **{k: v for k, v in coordinator.data.items() if k != "last_delivery"},
            "repositories": len(stored["repos"]),
            "items": len(stored["items"]),
            "activity": len(stored["activity"]),
            "deliveries_remembered": len(stored["deliveries"]),
            "ci": {
                state: sum(
                    model.ci_state(value["workflows"]) == state
                    for value in stored["ci"].values()
                )
                for state in (
                    "failing",
                    "running",
                    "passing",
                    "no_ci",
                    "cancelled",
                    "action_required",
                )
            },
            "ci_unreadable": sum(
                bool(value.get("unreadable")) for value in stored["ci"].values()
            ),
        },
    }
    scrubbed: dict[str, Any] = _scrub(report, _names(entry))
    return scrubbed
