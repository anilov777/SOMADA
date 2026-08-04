#!/bin/bash
# SessionStart hook: install and authenticate the Google Workspace CLI (gws).
#
# Credentials are NEVER stored in this repository. The hook reads the
# authorized_user JSON from the environment and writes it to the config
# directory gws reads by default. Two variables are accepted, both set in the
# Claude Code cloud environment settings:
#
#   GWS_CREDENTIALS_B64   base64 of the JSON (preferred: single line, so it
#                         survives .env parsing intact)
#   GWS_CREDENTIALS_JSON  the raw JSON, which must be on one line
set -euo pipefail

# Only run in Claude Code on the web / remote containers.
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

# 1. Install gws if it is not already on PATH (container state is cached, so
#    this is usually a no-op on subsequent sessions).
if ! command -v gws >/dev/null 2>&1; then
  npm install -g @googleworkspace/cli
fi

# 2. Containers have no desktop keyring; use the file backend.
if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
  echo 'export GOOGLE_WORKSPACE_CLI_KEYRING_BACKEND="file"' >> "$CLAUDE_ENV_FILE"
fi

# 3. Install credentials, if provided.
GWS_CONFIG_DIR="${GOOGLE_WORKSPACE_CLI_CONFIG_DIR:-$HOME/.config/gws}"
# Reject anything that is not an authorized_user credential object. Without
# this, a truncated or mistyped value would overwrite good credentials with
# garbage, and gws would fail later with a confusing error.
valid_creds() {
  python3 -c '
import json, sys
try:
    d = json.load(sys.stdin)
except Exception:
    sys.exit(1)
sys.exit(0 if isinstance(d, dict) and d.get("client_id") and d.get("refresh_token") else 1)
' 2>/dev/null
}

CREDS=""
if [ -n "${GWS_CREDENTIALS_B64:-}" ]; then
  # Tolerate whitespace and newlines that copy/paste may introduce. base64 can
  # emit partial output before failing, so the exit status is checked directly.
  if CREDS="$(printf '%s' "$GWS_CREDENTIALS_B64" | tr -d '[:space:]' | base64 -d 2>/dev/null)"; then
    :
  else
    CREDS=""
    echo "gws: GWS_CREDENTIALS_B64 is not valid base64; leaving credentials untouched." >&2
  fi
elif [ -n "${GWS_CREDENTIALS_JSON:-}" ]; then
  CREDS="$GWS_CREDENTIALS_JSON"
fi

if [ -n "$CREDS" ] && ! printf '%s' "$CREDS" | valid_creds; then
  echo "gws: credentials are not a valid authorized_user JSON object" >&2
  echo "gws: (needs client_id and refresh_token); leaving credentials untouched." >&2
  CREDS=""
fi

if [ -n "$CREDS" ]; then
  mkdir -p "$GWS_CONFIG_DIR"
  # Write to a private temp file first so the credentials are never briefly
  # readable at the default umask.
  UMASK_OLD="$(umask)"
  umask 077
  printf '%s' "$CREDS" > "$GWS_CONFIG_DIR/credentials.json"
  umask "$UMASK_OLD"
  echo "gws: credentials installed at $GWS_CONFIG_DIR/credentials.json"
else
  echo "gws: no credentials in the environment; gws is installed but unauthenticated." >&2
  echo "gws: set GWS_CREDENTIALS_B64 in your Claude Code cloud environment settings." >&2
fi

gws --version
