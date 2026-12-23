#!/usr/bin/env bash
# Choose the lab CA's password. It is hidden as you type and saved in a git-ignored file.
# Usage: scripts/set-ca-password.sh
set -euo pipefail
cd "$(dirname "$0")/.."

# The CA's keys are locked with the first password, so changing the file later would break it.
[ ! -e ca/data/config/ca.json ] || { echo "The CA already exists. Its password was not changed." >&2; exit 1; }

read -rsp "Choose a lab password (12 characters or more): " one; echo
[ "${#one}" -ge 12 ] || { echo "Too short. Nothing was saved." >&2; exit 1; }
read -rsp "Type it again: " two; echo
[ "$one" = "$two" ] || { echo "They do not match. Nothing was saved." >&2; exit 1; }

umask 077
mkdir -p ca/secrets ca/data work .step
printf '%s' "$one" > ca/secrets/password.txt
echo "Saved. Only your user account can read it."
