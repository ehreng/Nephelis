# Membership Certificates

**Status:** DRAFT / PROTOTYPE — architecture and a working local CLI.  
**Not a production PKI.** Issuance policy, public key publication, and revocation still need founder decisions marked `[TBD]`.

Related:

- [`ONBOARDING.md`](./ONBOARDING.md) § Recognition
- [`HR_POLICIES.md`](./HR_POLICIES.md) § Recognition and membership certificates
- Tool: [`tools/membership-certificates/`](../../tools/membership-certificates/)

---

## 1. Purpose

A membership certificate is a numbered, printable recognition artifact for a volunteer or team member. It records:

- Member display name
- Role / track (observer, contributor, working-group member, core)
- Serial number
- Issue date
- Signature algorithm **ML-DSA-65 (FIPS 204)**
- Public-key fingerprint
- Verification metadata

A valid signature proves the certificate payload was signed by the holder of the matching private key and has not been altered. It does **not** prove employment, identity documents, lab authorization, or export-control clearance.

## 2. Numbering scheme

Serial format:

```text
NEPH-YYYY-NNNN
```

Examples: `NEPH-2027-0001`, `NEPH-2027-0002`.

| Field | Meaning |
|-------|---------|
| `NEPH` | Issuer prefix for Nephelis Industries / Project AETHER |
| `YYYY` | Certificate year (default `2027` in this prototype) |
| `NNNN` | Sequential counter, zero-padded to 4 digits, starting at `0001` |

Rules:

- The issuer assigns the next unused serial from a local registry (`tools/membership-certificates/state/registry.json`, gitignored).
- The registry stores issuance state **keyed by year**. Switching `--year` never overwrites earlier years or reuses serial numbers. Returning to a prior year continues that year's counter.
- Serials are never reused, including after revocation.
- Year rollover starts a new counter at `0001` for the new year and keeps prior-year records.
- If the counter would exceed `9999`, stop and extend the scheme (`[TBD]`).

The public ledger, if published, should list serial, track, issue date, fingerprint, and status — **not** private contact data. Ledger location: **`[TBD]`**.

## 3. Cryptographic choice

**Primary signature:** NIST **FIPS 204 ML-DSA-65** (Module-Lattice-Based Digital Signature Algorithm, security category 3).

Why ML-DSA-65:

- NIST-standardized post-quantum signatures (FIPS 204, 2024).
- Category 3 is a conservative default for long-lived recognition artifacts.
- Widely implemented; this prototype uses the audited-style, widely used [`@noble/post-quantum`](https://github.com/paulmillr/noble-post-quantum) library (FIPS 204 ML-DSA).

**Optional hybrid:** Ed25519 (classical) alongside ML-DSA-65. When `--hybrid` is used at `keygen` and `issue`, verification requires **both** signatures to succeed. The signed payload also includes `ed25519PublicKeyFingerprint` (SHA-256 of the Ed25519 SPKI public key). Verification checks that the embedded Ed25519 public key hashes to that payload fingerprint and, unless `--allow-unpinned` is used, to the pinned `--ed25519-fingerprint`. Hybrid protects against a surprise classical or lattice break during the transition years. NIST IR 8547 (final, Oct 2026) deprecates classical public-key signatures after 2030 and disallows them after 2035; new systems should treat ML-DSA as the long-term algorithm and Ed25519 as optional transition armor.

Domain separation: ML-DSA `context` is the UTF-8 string `nephelis.membership.v1`.

Payload signed: canonical JSON (sorted object keys, no extra whitespace) of the certificate `payload` object. The signature covers that exact byte string.

Fingerprint: `sha256:` plus the lowercase hex SHA-256 of the ML-DSA-65 public key bytes.

This prototype is **not** a FIPS 140 validated module. Production issuance should use a reviewed key store and an implementation whose side-channel posture matches the threat model. `@noble/post-quantum` is pure JavaScript and does not claim constant-time execution.

## 4. Certificate artifacts

Each `issue` writes:

| File | Role |
|------|------|
| `issued/<serial>.json` | Signed envelope: payload + signature(s) + public key(s) |
| `issued/<serial>.svg` | Printable certificate |
| `issued/<serial>.html` | Printable HTML certificate |

JSON envelope (illustrative):

```json
{
  "schema": "nephelis.membership.cert.v1",
  "payload": {
    "schema": "nephelis.membership.v1",
    "serial": "NEPH-2027-0001",
    "memberName": "Example Member",
    "role": "contributor",
    "tier": "contributor",
    "issuedAt": "2027-01-15",
    "issuer": "Nephelis Industries / Project AETHER",
    "algorithm": "ML-DSA-65 (FIPS 204)",
    "publicKeyFingerprint": "sha256:…",
    "hybrid": false,
    "ed25519PublicKeyFingerprint": "sha256:… (hybrid certificates only)"
  },
  "signature": {
    "algorithm": "ML-DSA-65",
    "context": "nephelis.membership.v1",
    "publicKey": "<base64>",
    "value": "<base64>"
  }
}
```

`issued/` is gitignored so member names are not committed by accident.

## 5. Key management and rotation

| Item | Prototype location | Git |
|------|--------------------|-----|
| ML-DSA-65 secret key | `tools/membership-certificates/keys/ml-dsa-65.secret.key` | **Never commit** |
| ML-DSA-65 public key | `tools/membership-certificates/keys/ml-dsa-65.public.key` | Do not commit until a publication process exists |
| Optional Ed25519 keys | `keys/ed25519.secret.key`, `keys/ed25519.public.key` | Secret **never commit** |
| Registry | `state/registry.json` | Gitignored |

Practices:

1. Generate keys on an offline or tightly controlled machine (`keygen`).
2. Store secret keys with filesystem permissions `0600`. Back them up encrypted, offline. Backup owner: **`[TBD]`**.
3. Publish the public key and fingerprint through **`[TBD: website path or signed announcement]`** before asking the public to verify certificates.
4. Rotate on a schedule **`[TBD: e.g. annually]`** or immediately on suspected compromise.
5. Rotation procedure: generate a new keypair into a new directory; publish the new public key and fingerprint; keep the old public key available so previously issued certificates still verify; record the rotation date on the public ledger.
6. Compromise: stop issuing, publish a revocation notice, rotate, and re-issue affected certificates with new serials if needed.
7. Issuance authority: **`[TBD: named issuer role]`**.

Never paste a secret key into chat, issues, CI logs, or AI prompts.

## 6. Offline verification

Anyone with the certificate JSON and the issuer public key can verify offline:

```bash
cd tools/membership-certificates
pnpm install
pnpm cli verify --cert issued/NEPH-2027-0001.json --fingerprint sha256:<published-ml-dsa-fingerprint>
```

Verification steps:

1. Parse the JSON envelope.
2. Reject unless `schema` is `nephelis.membership.cert.v1` **and** `payload.schema` is `nephelis.membership.v1`.
3. Require pinned fingerprints by default: `--fingerprint` for every certificate, plus `--ed25519-fingerprint` for hybrid certificates.
4. Recompute canonical JSON of `payload`.
5. Check `payload.publicKeyFingerprint` against SHA-256 of the ML-DSA public key, and match the pinned `--fingerprint`.
6. Verify the ML-DSA-65 signature over the canonical payload with context `nephelis.membership.v1`.
7. If `payload.hybrid` is true, hash the embedded Ed25519 public key, match `payload.ed25519PublicKeyFingerprint` and the pinned `--ed25519-fingerprint`, then verify the Ed25519 signature.
8. Reject on any mismatch, missing field, or tampered byte.

Trust anchor: the verifier must obtain the public key / fingerprint from the project’s published channel, not only from the certificate file. A forger can attach their own key unless the fingerprint is compared with the published issuer fingerprint. Unpinned verification is refused by default.

Local self-consistency smoke tests may pass `--allow-unpinned`. That flag prints a warning and does **not** prove issuer identity.

Hybrid pin example:

```bash
pnpm cli verify --cert issued/NEPH-2027-0001.json \
  --fingerprint sha256:<published-ml-dsa-fingerprint> \
  --ed25519-fingerprint sha256:<published-ed25519-fingerprint>
```

## 7. CLI

From `tools/membership-certificates/`:

```bash
pnpm install

# Generate issuer keys (private keys stay in ./keys, gitignored)
pnpm cli keygen
pnpm cli keygen --hybrid

# Issue the next numbered certificate
pnpm cli issue --name "Ada Lovelace" --role "contributor" --tier contributor
pnpm cli issue --name "Ada Lovelace" --role "working-group member" --tier working-group --hybrid
pnpm cli issue --name "Ada Lovelace" --role "contributor" --tier contributor --year 2028

# Verify with published issuer fingerprints (required by default)
pnpm cli verify --cert issued/NEPH-2027-0001.json --fingerprint sha256:<published-ml-dsa-fingerprint>
pnpm cli verify --cert issued/NEPH-2027-0001.json \
  --fingerprint sha256:<published-ml-dsa-fingerprint> \
  --ed25519-fingerprint sha256:<published-ed25519-fingerprint>

# Local self-consistency smoke test only
pnpm cli verify --cert issued/NEPH-2027-0001.json --allow-unpinned
```

Tiers: `observer` | `contributor` | `working-group` | `core`.

Tests:

```bash
pnpm test
```

## 8. Revocation

Prototype certificates do not embed a live revocation check. Operational revocation:

1. Record the serial on **`[TBD: revocation list]`** with date and reason category (superseded, compromise, offboarding-for-cause).
2. Verifiers who need current status consult that list in addition to the signature check.
3. Do not reuse the serial.

## 9. Open founder decisions

- `[TBD]` Who may issue and revoke certificates
- `[TBD]` Where the public key, fingerprint, ledger, and revocation list are published
- `[TBD]` Whether hybrid Ed25519 is required for production issuance
- `[TBD]` Display-name policy and consent for publishing names
- `[TBD]` Key backup custodian and rotation interval
