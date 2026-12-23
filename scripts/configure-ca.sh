#!/usr/bin/env bash
# Set the CA's certificate lifetimes and late-renewal policy.
# Usage: scripts/configure-ca.sh strict|lenient
#   strict:  an expired certificate cannot renew
#   lenient: an expired certificate can renew, with no time limit
# CERT_LIFETIME changes the certificate length, for example CERT_LIFETIME=30s.
set -euo pipefail

case "${1:-}" in
  strict) late=false ;;
  lenient) late=true ;;
  *) echo "usage: $0 strict|lenient" >&2; exit 2 ;;
esac

cd "$(dirname "$0")/.."
life=${CERT_LIFETIME:-5m}
config=ca/data/config/ca.json
[ -f "$config" ] || { echo "No CA yet. Run: docker compose up -d ca" >&2; exit 1; }

# 5 minutes is step-ca's default minimum, so a full lifetime fits in one recording.
new=$(jq --argjson late "$late" --arg life "$life" '
  .logger.format = "json"
  | .authority.claims = {
      minTLSCertDuration: $life,
      defaultTLSCertDuration: $life,
      maxTLSCertDuration: "24h",
      allowRenewalAfterExpiry: $late
    }' "$config")
printf '%s\n' "$new" > "$config"

# A new container also discards the first-start log, which prints the CA password.
docker compose up -d --force-recreate ca

for _ in $(seq 1 20); do
  if docker compose exec -T ca step ca health >/dev/null 2>&1; then
    echo "CA ready: $life certificates, $1 renewal."
    exit 0
  fi
  sleep 1
done
echo "CA did not become healthy. Check: docker compose logs ca" >&2
exit 1
