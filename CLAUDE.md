# SOMADA

Physics and Circuits Laboratory Management System.

## Google Workspace CLI (`gws`)

This repo is set up to use the [Google Workspace CLI](https://github.com/googleworkspace/cli).
`.claude/hooks/session-start.sh` installs it and restores credentials at the start of
every remote session, so `gws` is available on `PATH` without any manual setup.

`gws` builds its command surface at runtime from Google's Discovery Service. The shape is:

```
gws <service> <resource> [sub-resource] <method> [flags]
```

Services include `drive`, `docs`, `sheets`, `slides`, `gmail`, `calendar`, `tasks`,
`forms`, `people`, `chat`, `classroom`, `keep`, `meet`, `script`.

### Checking auth

```bash
gws auth status          # credential_source should not be "none"
```

If it reports `"auth_method": "none"`, the `GWS_CREDENTIALS_B64` environment variable
is missing from the cloud environment settings (set it at claude.ai/code via the cloud
icon above the message box). Do not attempt `gws auth login` — the container is
headless and the browser flow cannot complete.

To regenerate the value, on a machine where `gws` is already authenticated:

```bash
gws auth export --unmasked | base64 -w0        # Linux/macOS
```
```powershell
[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes((gws auth export --unmasked | Out-String)))
```

### Reading

```bash
gws drive files list --params '{"pageSize": 10}'
gws drive files list --params '{"q": "name contains '"'"'lab'"'"'"}'
gws docs documents get --params '{"documentId": "DOC_ID"}'
gws sheets spreadsheets values get --params '{"spreadsheetId": "ID", "range": "Sheet1!A1:D20"}'
```

### Writing and editing

```bash
# Create a doc
gws docs documents create --json '{"title": "Lab Report"}'

# Edit a doc (batchUpdate takes a list of requests)
gws docs documents batchUpdate \
  --params '{"documentId": "DOC_ID"}' \
  --json '{"requests": [{"insertText": {"location": {"index": 1}, "text": "Hello"}}]}'

# Write a sheet range
gws sheets spreadsheets values update \
  --params '{"spreadsheetId": "ID", "range": "Sheet1!A1", "valueInputOption": "USER_ENTERED"}' \
  --json '{"values": [["Voltage", "Current"], [5, 0.2]]}'
```

### Useful flags

- `--dry-run` validates a request locally without sending it. Use it before any
  destructive or bulk write.
- `gws schema <service.resource.method>` prints the request/response schema.
- `--format table|yaml|csv` for non-JSON output; `--page-all` to auto-paginate.

### Rules

- Never commit credentials. `~/.config/gws/` holds the tokens and is outside the repo;
  `.gitignore` also blocks the common credential filenames.
- Writes hit the user's real Google account. Confirm with the user before bulk edits,
  deletions, or anything that sends mail.
