#!/usr/bin/env bash
# Run the whole certificate story from LAB.md and check every answer.
# It works in a temporary copy with its own password, so your own CA is not touched.
# Usage: scripts/run-lab.sh [file for the recorded timeline]
# Needs Docker, step and jq. Takes about two minutes.
set -euo pipefail
cd "$(dirname "$0")/.."
out=${1:-}
[ -z "$out" ] || out=$(cd "$(dirname "$out")" && pwd)/$(basename "$out")

lab=$(mktemp -d "${TMPDIR:-/tmp}/rail-lab.XXXXXX")
export COMPOSE_PROJECT_NAME=rail-lab-run CA_PORT=${CA_PORT:-9010} CERT_LIFETIME=30s STEPPATH=$lab/.step
# A Linux host shares files by user number. Docker Desktop on a Mac does not need this.
[ "$(uname)" != Linux ] || export LAB_UID=${LAB_UID:-$(id -u)}
mkdir -p "$lab"/{scripts,ca/secrets,ca/data,work}
cp docker-compose.yml "$lab"/
cp scripts/configure-ca.sh scripts/revoke.sh "$lab"/scripts/
cd "$lab"
trap 'docker compose down >/dev/null 2>&1 || true; rm -r "$lab"' EXIT

pass=0
# check "what happened" yes|no command...   (yes: it must work, no: the CA must refuse)
# A refusal has to give the expected reason, so a broken lab cannot look like a pass.
check() {
  local what=$1 want=$2 reason=$3 said got=yes; shift 3
  said=$("$@" 2>&1 </dev/null) || got=no
  if [ "$got" != "$want" ] || { [ "$want" = no ] && ! grep -q "$reason" <<<"$said"; }; then
    printf 'FAIL  %s\n%s\n' "$what" "$said" >&2; exit 1
  fi
  pass=$((pass + 1)); echo "ok    $what"
}
save_log() { docker compose logs --no-log-prefix ca 2>/dev/null >> ca.log; }
policy() { save_log; scripts/configure-ca.sh "$1" >/dev/null 2>&1; echo "----  CA rule: $1"; }
renew() { step ca renew --force "work/$1.crt" "work/$1.key"; }
enrol() { step ca certificate train-01 work/train-01.crt work/train-01.key --force --provisioner depot --provisioner-password-file ca/secrets/password.txt; }
key_id() { step crypto key fingerprint "work/$1.key"; }
new_key() { [ "$(key_id train-01)" != "$(key_id thief)" ]; }
wait_for_expiry() { echo "----  $1 goes offline until its certificate ends"; while step certificate verify "work/$1.crt" --roots "$STEPPATH/certs/root_ca.crt" >/dev/null 2>&1; do sleep 1; done; sleep 1; }

(umask 077; openssl rand -hex 16 | tr -d '\n' > ca/secrets/password.txt)
docker compose up -d --quiet-pull ca >/dev/null 2>&1
for _ in $(seq 1 60); do docker compose exec -T ca step ca health >/dev/null 2>&1 && break; sleep 1; done
scripts/configure-ca.sh strict >/dev/null 2>&1   # also discards the first log, which prints the password
echo "----  CA rule: strict"
step ca bootstrap --ca-url "https://localhost:$CA_PORT" --fingerprint "$(step certificate fingerprint ca/data/certs/root_ca.crt)" >/dev/null 2>&1

# To judge an expired certificate, step-ca checks it as of one minute before it ended.
# The CA must be older than that, so wait before issuing 30 second certificates.
echo "----  waiting 40 seconds for the new CA to be old enough"
sleep 40

denied="lacked necessary authorization"
check "the depot enrols train-01"                       yes "" enrol
check "train-01 renews while its certificate is valid"  yes "" renew train-01
wait_for_expiry train-01
check "strict: the late train is refused"               no "certificate expired" renew train-01
policy lenient
check "lenient: the same late train gets back in"       yes "" renew train-01
cp work/train-01.crt work/thief.crt; cp work/train-01.key work/thief.key
echo "----  a thief copies train-01's certificate and key"
check "the real train renews"                           yes "" renew train-01
check "the depot blocks the real train's certificate"   yes "" scripts/revoke.sh work/train-01.crt "unit reported stolen"
check "the thief's older copy still renews"             yes "" renew thief
check "the honest train is refused"                     no "$denied" renew train-01
policy strict
wait_for_expiry thief
check "strict: the thief's copy is refused"             no "certificate expired" renew thief
check "the depot enrols the train again"                yes "" enrol
check "the train's new key is not the stolen one"       yes "" new_key
save_log
echo "All $pass checks passed."

if [ -n "$out" ]; then
  # Copy named fields only. The full log also holds one-time tokens.
  jq -Rc 'fromjson? | select((.path // "") | test("sign|renew|revoke"))
    | {time, action: (.path | ltrimstr("/")), status, serial, valid_to: ."valid-to", error}' ca.log > "$out"
  echo "Timeline saved in $out"
fi
