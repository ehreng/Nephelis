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
pnpm cli issue --name "Ada Lovelace" --role "contributor" --tier contributor --year 2028

# Pinned verification is required by default
pnpm cli verify --cert issued/NEPH-2027-0001.json --fingerprint sha256:<published-ml-dsa-fingerprint>
pnpm cli verify --cert issued/NEPH-2027-0001.json \
  --fingerprint sha256:<published-ml-dsa-fingerprint> \
  --ed25519-fingerprint sha256:<published-ed25519-fingerprint>

# Local self-consistency smoke test only (prints a warning)
pnpm cli verify --cert issued/NEPH-2027-0001.json --allow-unpinned
```

Hybrid certificates bind the Ed25519 public-key fingerprint into the signed payload. Verification checks that fingerprint against the embedded key and against `--ed25519-fingerprint`.

Issuance state is stored per year in `state/registry.json`. Switching `--year` keeps prior-year records and continues each year's serial counter.

## Tests

```bash
pnpm test
```
