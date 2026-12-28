# Rail Fleet Security Lab

[![Certificate lab](https://github.com/mechmukul/rail-fleet-security-lab/actions/workflows/certificate-lab.yml/badge.svg)](https://github.com/mechmukul/rail-fleet-security-lab/actions/workflows/certificate-lab.yml)

**Live course: https://mechmukul.github.io/rail-fleet-security-lab/**

How do trains that keep losing signal prove who they are? This interactive course follows a passenger from Birmingham New Street to the security operations centre, then looks closely at one problem: an honest train that is locked out because its certificate ended while it was offline.

It is made for mixed groups. Engineers, operations staff and managers can use the same pictures, and most lessons end in a decision with a reason for every answer.

## What works today

| Part | State |
|---|---|
| Interactive course: 11 journey stops, 5 lessons behind the train, 2 comics, 9 lab steps | Working |
| Practice: 18 exercises, including a shift in the SOC | Working, with tests |
| Blueprints: certificates for a fleet, the network on board, a rail SOC | Reference designs in four stages each. Not built or run |
| Cheatsheets: 10 pages, with links to the lessons and sources | Working |
| Certificate lifetime model with sliders | Working, with tests |
| Lab replay of three offline scenarios | Working on **hand-made sample events**, not yet on recordings |
| Certificate lab: a private authority (step-ca) in Docker and one simulated train | Working. [Follow the guide](LAB.md) or see [the recorded results](recordings/) |

## Planned

1. Train containers that renew by themselves and lose their connection, and real recordings in the course in place of the samples.
2. Signed updates: check before install, staged rollout and rollback.
3. A software bill of materials (SBOM) for each build, with findings ranked by CISA KEV and EPSS.
4. A threat model, IEC 62443 zones and conduits, and a patch governance procedure.

## Run it

```bash
cd visualiser
npm install
npm run dev
```

The course opens at http://localhost:5188. See [visualiser/README.md](visualiser/README.md) for how it is built and taught.

## Limits

This is a lab, not a train. A production design would need hardware-protected CA and signing keys, device identity held in hardware such as a TPM, monitoring, and validation on representative test rigs with the safety team.

Product descriptions come from the maker's public website. This is an independent project, not made or endorsed by Petards, and the incidents in it are invented unless a lesson says otherwise.

Designed and created by [Mukul Mech](https://www.linkedin.com/in/mukulmech/).
