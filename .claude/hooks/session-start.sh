#!/bin/bash
# SessionStart hook: install and authenticate the Google Workspace CLI (gws).
#
# Credentials are NEVER stored in this repository. The hook reads the
# authorized_user JSON from the GWS_CREDENTIALS_JSON environment variable,
# which is configured in the Claude Code environment settings, and writes it
# to the config directory gws reads by default.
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
if [ -n "${GWS_CREDENTIALS_JSON:-}" ]; then
  mkdir -p "$GWS_CONFIG_DIR"
  printf '%s' "$GWS_CREDENTIALS_JSON" > "$GWS_CONFIG_DIR/credentials.json"
  chmod 600 "$GWS_CONFIG_DIR/credentials.json"
  echo "gws: credentials installed at $GWS_CONFIG_DIR/credentials.json"
else
  echo "gws: GWS_CREDENTIALS_JSON is not set; gws is installed but unauthenticated." >&2
  echo "gws: add it as an environment variable in your Claude Code environment settings." >&2
fi

gws --version
