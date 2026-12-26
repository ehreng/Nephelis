# Contributing to Nephelis Industries (Project AETHER)

Thank you for helping humanity's return to the clouds.

This project runs under **AETHER OS** — an AI-coordinated, contribution-first operating system.  
Architecture: [`docs/AETHER_OS_Architecture_v1.md`](./docs/AETHER_OS_Architecture_v1.md) · Task format: [`docs/TASK_TEMPLATE.md`](./docs/TASK_TEMPLATE.md) · Agent team: [`docs/agent-team-rsi.md`](./docs/agent-team-rsi.md)

Please read and follow the [Code of Conduct](./CODE_OF_CONDUCT.md). Governance drafts (onboarding, volunteer policies, membership certificates) live under [`docs/governance/`](./docs/governance/README.md). Those drafts are boilerplate until `[TBD]` founder decisions are filled in.

## What it means to join

A volunteer or team member contributes time and skill under this repository, the Code of Conduct, and AETHER OS gates. Joining is not employment and does not grant authority to spend funds, speak for the project, or access L3 hardware / export-sensitive work.

Membership tracks (observer → contributor → working-group member → core) sit alongside the L1–L3 work levels below. Full checklist, async workflow, first-PR path, volunteer/IP placeholders, and ITAR/EAR awareness: [`docs/governance/ONBOARDING.md`](./docs/governance/ONBOARDING.md). Lightweight HR / volunteer policies: [`docs/governance/HR_POLICIES.md`](./docs/governance/HR_POLICIES.md).

## Contribution tiers

| Level | Who | Examples | Gate |
|-------|-----|----------|------|
| **L1** | Anyone | Content, social, ideas, simple graphics | Open |
| **L2** | Skilled | Code, simulations, technical writing, design, automation | PR review |
| **L3** | Trusted | Hardware, regulatory, deep engineering | Invite / explicit review |

| Membership track | Typical level | Gate |
|------------------|---------------|------|
| Observer | L1 | Open; accept the Code of Conduct |
| Contributor | L1–L2 | First verified contribution |
| Working-group member | L2 (sometimes L3) | Invitation after sustained work |
| Core | L3 / trusted | Invite only |

### How to claim work

1. Open a **Daily Mission Brief**: `aether-os/briefs/latest.md` (or GitHub Issues labeled `claimable`).
2. File or pick an issue (use templates: L1 / L2 / L3 / Task).
3. Comment: **`claiming`**.
4. Submit a PR or attach evidence (screenshots, paths, URLs, commit SHAs).
5. After verification, a row is added to [`aether-os/CONTRIBUTIONS.md`](./aether-os/CONTRIBUTIONS.md).

Site form: [nephelisindustries.com/#contribute](https://www.nephelisindustries.com/#contribute)

## First PR

1. Branch from `main` (do not push to `main`).
2. Keep the change small and factual. No invented partners, contracts, or science results.
3. After `site/content/data/` edits: `cd site && pnpm validate:content`.
4. Open a PR, link the claimed issue, and wait for review.

## Ways to contribute

### 1. Content & research (L1–L2)
- Update JSON in `site/content/data/` (`timeline`, `specs`, `tasks`, `risks`, `partners`, `mass-budget`, …)
- Add MDX updates in `site/content/updates/`
- Improve `research/` (see `research/README.md` + `INDEX.md`)
- Agents: follow root `AGENTS.md`

### 2. Visuals & design (L1–L2)
- Prompt source of truth: [`docs/visual-bible-cloudseeker.md`](./docs/visual-bible-cloudseeker.md)
- Practical floor: [`docs/practical-requirements-brief.md`](./docs/practical-requirements-brief.md)
- Public assets: `site/public/assets/visuals/` (live gallery `/visuals`, probe `/#bay`, relay `/#relay`)
- Internal review lab `/preview/visuals` is noindex — do not link it from the public nav
- Identity lock: one sphere, flush black bay, cyan ring `#00F0FF`, two cameras. No hanging gondola. No selfie stick. CubeSat is a separate orbiter.

### 3. Code & features (L2)
- Next.js 15 + TypeScript + Tailwind under `site/`
- Improve planner, forms, telemetry, pages
- After data edits: `cd site && pnpm validate:content`

### 4. Automation & AETHER OS loops (L2)
- Scripts: `automation/scripts/`
- Daily Mission: `npx tsx automation/scripts/evolve.ts daily`
- Improve prompts; fill research PRs from CI

### 5. Hardware / regulatory (L3)
- Only after acknowledgment from Founder Emeritus or a designated reviewer. Acknowledgment is asynchronous. L1–L2 work should proceed without waiting on it.
- Program gates: [`docs/program-gates.md`](./docs/program-gates.md) (KPIs, spend, make-vs-buy).
- Ground sequence: [`docs/ground-test-sequence.md`](./docs/ground-test-sequence.md) (film acid tests → helium balloon → sensor telemetry). Gate 0 RFQ: [`docs/gate0-film-rfq.md`](./docs/gate0-film-rfq.md). Gate 2 BOM: [`docs/gate2-he-float-bom.md`](./docs/gate2-he-float-bom.md).
- Log safety/export concerns in the issue
- Export-control awareness (ITAR/EAR): [`docs/governance/ONBOARDING.md`](./docs/governance/ONBOARDING.md) §7 and [`docs/regulatory-path.md`](./docs/regulatory-path.md). Classification is not complete; do not share unpublished hardware technical data without review.

## Development setup

```bash
cd site && pnpm install && pnpm dev
# http://localhost:3000
```

Membership certificate prototype (isolated from the site lockfile):

```bash
cd tools/membership-certificates && pnpm install && pnpm test
```

## Principles

- **Transparency over secrecy**
- **Verification over trust alone**
- **No invented partners, contracts, or science results**
- **Agents propose; humans merge** high-impact public claims
- Founder: Ehren Goossens — **Founder Emeritus / Strategic Oversight** (can pause any loop)

## Recognition

Verified contributions are logged in [`aether-os/CONTRIBUTIONS.md`](./aether-os/CONTRIBUTIONS.md). Numbered, ML-DSA-65 signed membership certificates are a prototype: [`docs/governance/MEMBERSHIP_CERTIFICATES.md`](./docs/governance/MEMBERSHIP_CERTIFICATES.md).

## Legal note

Entity structure is evolving toward a 501(c)(3). See `aether-os/LEGAL_STATUS.md` for working notes (non-binding). Volunteer agreement / IP terms: `[TBD]` in the onboarding draft.
