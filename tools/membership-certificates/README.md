# Membership certificates (prototype)

Local CLI that issues numbered, printable membership certificates signed with **ML-DSA-65 (FIPS 204)**, optionally hybrid with Ed25519.

Architecture and policy: [`docs/governance/MEMBERSHIP_CERTIFICATES.md`](../../docs/governance/MEMBERSHIP_CERTIFICATES.md).

Private keys are written only under `keys/` and must never be committed.

## Setup

```bash
cd tools/membership-certificates
pnpm install
```

## Commands

```bash
pnpm cli keygen
pnpm cli keygen --hybrid

pnpm cli issue --name "Ada Lovelace" --role "contributor" --tier contributor
pnpm cli issue --name "Ada Lovelace" --role "core" --tier core --hybrid

pnpm cli verify --cert issued/NEPH-2027-0001.json
pnpm cli verify --cert issued/NEPH-2027-0001.json --fingerprint sha256:<hex>
```

## Tests

```bash
pnpm test
```
