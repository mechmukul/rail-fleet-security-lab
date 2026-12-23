#!/usr/bin/env bash
# The depot blocks one certificate, so the CA will not renew it again.
# Usage: scripts/revoke.sh work/train-01.crt "reason"
set -euo pipefail
[ $# -eq 2 ] || { echo "usage: $0 certificate-file \"reason\"" >&2; exit 2; }
cert=$(cd "$(dirname "$1")" && pwd)/$(basename "$1")
cd "$(dirname "$0")/.."
export STEPPATH="$PWD/.step"

serial=$(step certificate inspect "$cert" --format json | jq -r .serial_number)
# A one-time token shows the CA that the depot approved this.
token=$(step ca token --revoke --provisioner depot --provisioner-password-file ca/secrets/password.txt "$serial" 2>/dev/null)
step ca revoke --token "$token" --reason "$2" "$serial"
