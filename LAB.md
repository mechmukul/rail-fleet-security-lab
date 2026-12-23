# The certificate lab

One private certificate authority (CA), one simulated train and one thief. You run each step and see the CA's real answers.

**What it shows:** the same rule that lets an honest late train back in also helps someone holding a stolen copy of its key.

[![Certificate lab](https://github.com/mechmukul/rail-fleet-security-lab/actions/workflows/certificate-lab.yml/badge.svg)](https://github.com/mechmukul/rail-fleet-security-lab/actions/workflows/certificate-lab.yml)

## See it on GitHub, with nothing to install

GitHub's own server can run the whole lab. Open [the latest runs](https://github.com/mechmukul/rail-fleet-security-lab/actions/workflows/certificate-lab.yml), choose one, then select **run** to read each check.

To start a new run, the repository owner selects **Run workflow** on that page. Anyone else can fork the repository and do the same in their copy.

## Run it on your computer in two minutes

You need Docker, the [step](https://smallstep.com/docs/step-cli/installation/) tool and `jq`.

```bash
scripts/run-lab.sh
```

It runs the whole story in a temporary copy, checks 11 answers and cleans up after itself. Certificates last 30 seconds in this version.

## Do it by hand

This takes about 20 minutes. Certificates last five minutes. Run everything from the top folder of this repository.

On Linux, run `export LAB_UID=$(id -u)` first.

### 1. Set up

```bash
scripts/set-ca-password.sh                 # choose a new password for this lab only
docker compose up -d --wait ca             # start the CA
scripts/configure-ca.sh strict             # 5 minute certificates, no late renewal
export STEPPATH="$PWD/.step"               # keep the step tool's settings in this folder
step ca bootstrap --ca-url https://localhost:9000 --fingerprint "$(step certificate fingerprint ca/data/certs/root_ca.crt)"
```

Do not share the CA's first log. It prints the password. `configure-ca.sh` replaces the container, which clears that log.

### 2. Enrol the train, then renew

```bash
step ca certificate train-01 work/train-01.crt work/train-01.key --provisioner depot --provisioner-password-file ca/secrets/password.txt
step ca renew --force work/train-01.crt work/train-01.key
```

Enrolment needs the depot's password. Renewal does not, because the train proves itself with the certificate it already has.

### 3. Miss the renewal

Wait six minutes, then renew again.

```bash
step ca renew --force work/train-01.crt work/train-01.key
```

**Refused: certificate expired.** Nothing is wrong with the train except the time.

### 4. Relax the rule

```bash
scripts/configure-ca.sh lenient
step ca renew --force work/train-01.crt work/train-01.key
```

**Accepted.** The same train and the same expired certificate get a different answer.

### 5. Steal the identity

```bash
cp work/train-01.crt work/thief.crt && cp work/train-01.key work/thief.key
step ca renew --force work/train-01.crt work/train-01.key          # the real train gets a new serial number
scripts/revoke.sh work/train-01.crt "unit reported stolen"         # the depot blocks that serial number
step ca renew --force work/thief.crt work/thief.key                # the thief uses the older one
step ca renew --force work/train-01.crt work/train-01.key          # the real train tries again
```

**The thief is accepted and the honest train is refused.** Revocation blocked one serial number, not the train.

### 6. Recover

```bash
scripts/configure-ca.sh strict
```

Wait six minutes, then:

```bash
step ca renew --force work/thief.crt work/thief.key
step ca certificate train-01 work/train-01.crt work/train-01.key --force --provisioner depot --provisioner-password-file ca/secrets/password.txt
```

**The thief is refused, and the train returns with a new key.** A thief who kept renewing before each expiry would still get through, so the depot must block every live certificate for that train.

## Recorded results

Run by hand by Mukul Mech on 23 December 2026. Times are UTC. [Full timeline](recordings/2026-12-23-by-hand.jsonl).

| Time | Event | CA's answer |
|---|---|---|
| 08:31:18 | Train enrolled | Accepted (201) |
| 08:31:37 | Train renews while valid | Accepted (201) |
| 08:38:22 | Strict: train renews after expiry | **Refused (401), expired** |
| 08:39:52 | Lenient: same train, same certificate | Accepted (201) |
| 08:41:59 | Real train renews | Accepted (201) |
| 08:42:02 | Depot blocks the real train's certificate | Blocked (200) |
| 08:42:05 | Thief renews the older copy | **Accepted (201)** |
| 08:42:11 | Honest train renews | Refused (401), revoked |
| 08:42:13 | Depot repeats the block | Rejected (400), already revoked |
| 08:49:23 | Strict: thief renews after expiry | Refused (401), expired |
| 08:50:02 | Train enrolled again with a new key | Accepted (201) |

## Limits

- One simulated train on one computer. The person at the keyboard plays the train, the depot and the thief.
- The CA's keys and password sit in files. A real CA would keep its keys in a hardware security module, and a train would keep its key in a security chip.
- Revocation here stops renewal only. A blocked certificate still works until it expires.
- step-ca's late renewal setting has no time limit. A limited grace period would need extra control around it.

## Stop or start again

```bash
docker compose stop ca             # keeps everything
docker compose up -d --wait ca     # carries on later
```
