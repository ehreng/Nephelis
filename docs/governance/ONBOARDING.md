# Volunteer & Team Onboarding

**Status:** DRAFT / BOILERPLATE — 2027 best-practices starting point.  
**Not legal advice.** Placeholders marked `[TBD]` need a founder decision before this is treated as operational policy.

This guide explains what it means to join Nephelis Industries / Project AETHER as a volunteer or team member, how membership tracks relate to existing AETHER OS contribution levels, and the first-PR path.

Related:

- [`CONTRIBUTING.md`](../../CONTRIBUTING.md) — how to claim work and open PRs
- [`CODE_OF_CONDUCT.md`](../../CODE_OF_CONDUCT.md)
- [`HR_POLICIES.md`](./HR_POLICIES.md)
- [`MEMBERSHIP_CERTIFICATES.md`](./MEMBERSHIP_CERTIFICATES.md)
- [`docs/AETHER_OS_Architecture_v1.md`](../AETHER_OS_Architecture_v1.md)
- [`docs/regulatory-path.md`](../regulatory-path.md)
- [`aether-os/LEGAL_STATUS.md`](../../aether-os/LEGAL_STATUS.md)

---

## 1. What joining means

Joining as a **volunteer** or **team member** means you choose to contribute time, skill, or review to Project AETHER under the public repository, the Code of Conduct, and AETHER OS contribution gates.

Until entity filings change, treat the project as founder-led and pre-nonprofit. See `aether-os/LEGAL_STATUS.md`. Do **not** describe yourself as an employee, officer, or official representative unless **`[TBD: who may speak for the project]`** has authorized that in writing.

Joining does **not** automatically mean:

- Employment, wages, benefits, or equity
- Authority to spend funds, sign contracts, or speak for the project
- Access to export-controlled technical data, lab spaces, or L3 hardware work
- A guarantee that every contribution will be merged

What you **do** get:

- A public, reviewable way to contribute (issues, PRs, research notes)
- Attribution in `aether-os/CONTRIBUTIONS.md` after verification
- A path from observer → contributor → working-group member → core, based on sustained, verified work
- Optional numbered, post-quantum signed membership certificates after the certificate process is approved (see §8)

Volunteer intake today: [nephelisindustries.com/#contribute](https://www.nephelisindustries.com/#contribute) and GitHub issues labeled `claimable`.

## 2. Membership tracks and AETHER OS levels

AETHER OS already uses contribution **levels** L1–L3 (`CONTRIBUTING.md`). Membership **tracks** describe relationship and trust, not a second competing ladder.

| Track | Typical AETHER OS level | What it means | Gate |
|-------|-------------------------|---------------|------|
| **Observer** | L1 (read / light help) | Follows the mission, may comment, suggest, or do small open tasks. No expectation of ongoing hours. | Open. Accept Code of Conduct. |
| **Contributor** | L1–L2 | Claims issues, opens PRs, writes research or content, completes verified tasks. | First verified contribution + CoC acknowledgment. |
| **Working-group member** | L2, sometimes L3 | Recurring owner for a domain (structures, avionics, software, science, comms, ops, design, outreach). Coordinates with the Daily Mission Brief. | Invitation or explicit reviewer acknowledgment after sustained contributions. |
| **Core** | L3 / trusted | Trusted with hardware, regulatory, sensitive ops, or merge-adjacent review. May steward onboarding for others. | Invite only. Founder Emeritus or designated reviewer. |

Levels still control **work type**:

- **L1** — anyone: content, social, ideas, simple graphics
- **L2** — skilled: code, simulations, technical writing, design, automation (PR review)
- **L3** — trusted: hardware, regulatory, deep engineering (invite / explicit review)

A person can be a Contributor at L2 without being Core. Hardware and export-sensitive work stay L3 even if someone is enthusiastic.

## 3. Onboarding checklist

Copy this list into the volunteer’s first issue or a private onboarding note. Do not put personal data in public issues.

### Before first contribution

- [ ] Read [`README.md`](../../README.md), [`CONTRIBUTING.md`](../../CONTRIBUTING.md), and this file
- [ ] Read and acknowledge [`CODE_OF_CONDUCT.md`](../../CODE_OF_CONDUCT.md)
- [ ] Read [`HR_POLICIES.md`](./HR_POLICIES.md) (async norms, privacy, lab safety, conflicts)
- [ ] Skim [`docs/AETHER_OS_Architecture_v1.md`](../AETHER_OS_Architecture_v1.md) and the latest [`aether-os/briefs/latest.md`](../../aether-os/briefs/latest.md)
- [ ] Confirm volunteer (unpaid) status and that entity/nonprofit status is still evolving
- [ ] Complete volunteer / IP / open-source acknowledgment: **`[TBD: volunteer agreement form or signed note]`**
- [ ] Complete export-control awareness acknowledgment (see §7): **`[TBD: EAR/ITAR awareness form]`**
- [ ] Share timezone, preferred async channel, and skills (structures, avionics, software, AI, fabrication, science, ops, design, other)
- [ ] State any conflict of interest (employer, competitor, vendor) per HR policies

### First week

- [ ] Introduce yourself in the agreed channel: **`[TBD: GitHub Discussions / other]`**
- [ ] Pick one small, claimable task (prefer L1 or a tightly scoped L2)
- [ ] Comment `claiming` on the issue
- [ ] Open a first PR or attach evidence (see §5)
- [ ] After verification, confirm the contribution row in `aether-os/CONTRIBUTIONS.md`

### Before working-group or core access

- [ ] Sustained verified contributions over **`[TBD: e.g. 4–8 weeks]`**
- [ ] Reviewer nomination
- [ ] For L3 / lab / hardware: safety briefing and named supervisor **`[TBD]`**
- [ ] For any non-public technical data: export-control check before sharing

## 4. Async / remote workflow

The project is remote-first and review is asynchronous. Founder Emeritus review can pause any loop; do not block L1–L2 work waiting for a same-week answer (`CONTRIBUTING.md`).

Norms:

1. **Write it down.** Decisions, claims, and evidence belong in issues, PRs, or `docs/` — not only in chat.
2. **Claim before you start.** Comment `claiming` so two people do not duplicate work.
3. **One owner per file** when working in an agent-team run (`AGENTS.md`).
4. **Prefer PRs** for research and public claims. Agents propose; humans merge high-impact public claims.
5. **No invented partners, contracts, or science results.**
6. **Response expectation:** **`[TBD: e.g. acknowledge within 3 days; review within 7 days]`**. Silence is not approval for L3, spend, or public representation.
7. **Time zones:** default to async. Live meetings are optional and recorded as notes, not as the only source of truth.
8. **Daily Mission:** `aether-os/briefs/latest.md` is the current priority list.

Local site setup (for code/content work):

```bash
cd site && pnpm install && pnpm dev
# http://localhost:3000
```

After data edits: `cd site && pnpm validate:content`. Full site CI: `cd site && pnpm run ci`.

## 5. First-PR path

1. Fork or branch from `main`. Do not push directly to `main`.
2. Keep the change small and factual.
3. If you edit `site/content/data/`, run `cd site && pnpm validate:content`.
4. Open a pull request using the repository template.
5. Link the issue you claimed.
6. Wait for review. Address comments in the PR.
7. After merge and verification, a row is added to `aether-os/CONTRIBUTIONS.md`.

Good first PRs: a cited research note, a docs clarification, a small site copy fix that follows existing data-first rules, or a tightly scoped bug.

Do **not** start with: live funding mode changes, invented partner claims, hardware build steps that skip program gates, or edits to secrets.

## 6. Volunteer agreement, IP, and open-source contribution

**`[TBD: counsel-reviewed volunteer agreement]`** should cover, at minimum:

- Volunteer status (unpaid; no employment relationship unless a later written agreement says otherwise)
- Agreement to the Code of Conduct and HR policies
- License for contributions: inbound contributions to this repository are offered under the repository’s license **`[TBD: confirm SPDX / license file — none is published at repo root today]`**
- Original work / right to contribute; no confidential third-party material
- No expectation of compensation, equity, or certificate issuance
- Public attribution preference (GitHub handle vs legal name)
- Hardware, invention, and patent assignment **`[TBD: only if counsel requires it]`**
- Photo / name use in public mission materials **`[TBD: opt-in]`**

Until that agreement exists, contributors should still:

- Submit only work they have the right to contribute
- Mark third-party material with its license
- Avoid pasting employer-confidential or export-controlled data into the public repo

## 7. Aerospace ITAR / EAR export-control awareness

Project AETHER is an aerospace / Venus aerobot mission. Some hardware, software, and technical data may later fall under U.S. **ITAR** (International Traffic in Arms Regulations) or **EAR** (Export Administration Regulations). Classification has **not** been completed. See [`docs/regulatory-path.md`](../regulatory-path.md). This section is awareness, not a classification and not legal advice.

Volunteers and team members must:

- Treat unpublished hardware designs, manufacturing know-how, and some software as **possibly controlled** until counsel or a designated reviewer says otherwise
- **Not** send potentially controlled technical data to foreign persons, foreign servers, or public channels without an export review
- Flag nationality / location constraints privately to **`[TBD: export-control contact]`** when requesting L3 or lab access — do not post passport or visa details in GitHub issues
- Keep L3 hardware, regulatory, and deep engineering work behind invite / explicit review
- Log safety or export concerns in the appropriate private channel, not in public social posts
- Understand that “open source on GitHub” does **not** automatically mean every future engineering artifact can be published

Observers and L1 content work on already-public materials generally do not need controlled data. When in doubt, ask before sharing.

## 8. Recognition and membership certificates

Verified work is logged in `aether-os/CONTRIBUTIONS.md`. After a person reaches a recognized track, the project may issue a numbered membership certificate (`NEPH-2027-0001` and onward), digitally signed with **ML-DSA-65 (FIPS 204)**.

Certificates are recognition artifacts. They are not employment credentials, security clearances, or proof of export authorization.

Architecture, key management, and the CLI live in [`MEMBERSHIP_CERTIFICATES.md`](./MEMBERSHIP_CERTIFICATES.md) and [`tools/membership-certificates/`](../../tools/membership-certificates/).

Issuance authority: **`[TBD: who may issue or revoke certificates]`**.

## 9. Offboarding (summary)

Anyone may step back at any time. Tell the onboarding contact **`[TBD]`**, hand off claimed issues, and return any lab access or hardware. Access, roles, and certificates can be revoked for conduct, safety, or export-control reasons. Full notes: [`HR_POLICIES.md`](./HR_POLICIES.md) § Respectful offboarding.
