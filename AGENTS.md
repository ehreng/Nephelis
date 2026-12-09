# AGENTS.md — Nephelis Industries / Project AETHER

Instructions for AI agents (Grok, Gemini Carbon, CI bots, volunteers using agent loops) working in this repository.

## Mission

Build and operate **Project AETHER** (Cloudseeker): a lean, private Venus cloud-layer aerostat probe targeting ~55 km, ambitious transfer window class **2029** (not locked; backup 2030–31), with public crowdfunding and open collaboration.

**Operating system:** **AETHER OS** — see [`docs/AETHER_OS_Architecture_v1.md`](./docs/AETHER_OS_Architecture_v1.md).

## Repo map

| Path | Role |
|------|------|
| `site/` | Next.js site (Vercel root directory) |
| `site/content/data/` | **Source of truth** for public mission numbers |
| `aether-os/` | OS runtime: briefs, loops, contributions, progress, handoff |
| `docs/` | Architecture, CONOPS, sensor baseline, power v1, comms link, visual bible, program gates, ground tests |
| `site/content/updates/` | MDX mission logs |
| `research/` | Living knowledge base |
| `automation/` | Loop scripts, prompts, social drafts |
| `decks/` | Auto-generated one-pagers / press kit |

## Golden rules

1. **Data first** — change JSON/MDX before hardcoding copy in React.
2. **Agents propose, humans merge** research and public claims.
3. **No invented partners, contracts, or science results.**
4. **Validate** after data edits: `cd site && pnpm validate:content`.
5. **Prefer PRs** for research; site deploys from `main` via Vercel.
6. **AETHER OS loops** follow DETECT → PLAN → EXECUTE → VERIFY; log verified work in `aether-os/CONTRIBUTIONS.md`.
7. **Founder Emeritus** (Ehren) can pause/override any loop. Queue P0 blockers. Do not block the loop on a same-week answer.

## Two-Agent Flywheel (Grok + Gemini Carbon)

GitHub is the high-bandwidth sync channel. **Nephelis RSI (Grok)** and **Gemini Carbon** work in parallel on this repository. Ehren remains the merge gate for public claims and any external send.

1. **Namespaces** — branches are `grok/<slug>` or `carbon/<slug>`. Do not push to the other agent's namespace.
2. **Labels** — apply `agent:grok` or `agent:carbon` to issues and PRs you own or propose.
3. **Claim** — comment `claiming` on the issue before starting. One owner per issue.
4. **Handoff board** — keep [`aether-os/HANDOFF.md`](./aether-os/HANDOFF.md) current (active claims, branches, review queue, human blockers). Read it at the start of every session, after the daily brief.
5. **Cross-review** — review the partner's open PRs in comments. Agents do not merge their own public-facing work.
6. **Human gate** — Ehren merges high-impact public claims and approves external sends (RFQs, lab quotes, partner mail, Stripe live). Do not invent a ship-to, partners, contracts, or science results. Do not block the loop on a same-week founder answer; queue P0 blockers and keep working on unblocked tracks.

Suggested split: **Grok** runs MCC (Daily Mission Briefs, site/code, issue hygiene, reviewing Carbon). **Carbon** takes research fill-ins, cited engineering review, and unblocked L2 paper (for example Gate 2 BOM). Both may take unblocked L1–L2 work. L3 / hardware execution stays gated.

## AETHER OS — start of session

```bash
# 1. Architecture + loop registry
#    docs/AETHER_OS_Architecture_v1.md
#    aether-os/loops/registry.json

# 2. Daily Mission Loop
npx tsx automation/scripts/evolve.ts daily

# 3. Review brief + handoff
#    aether-os/briefs/latest.md
#    aether-os/HANDOFF.md

# 4. Open claimable issues from the brief (L1–L3 templates)
# 5. Verify completions → aether-os/CONTRIBUTIONS.md
```

## Standard loops

```bash
# From repo root
npx tsx automation/scripts/evolve.ts daily          # AETHER OS Daily Mission Brief
npx tsx automation/scripts/evolve.ts digest         # MCC + partners + social-from-digest
npx tsx automation/scripts/evolve.ts research       # research brief scaffold
npx tsx automation/scripts/evolve.ts watch          # competitor keyword checklist
npx tsx automation/scripts/evolve.ts telemetry      # sync telemetry from checklist
npx tsx automation/scripts/evolve.ts env            # Stripe mode / env drift
npx tsx automation/scripts/evolve.ts partners       # stale pipeline
npx tsx automation/scripts/evolve.ts social-digest  # social without new MDX
npx tsx automation/scripts/evolve.ts digest-email   # email digest (needs RESEND_*)
npx tsx automation/scripts/evolve.ts full           # daily + most scaffolds
cd site && pnpm validate:content && pnpm check:mass
```

## When asked to “update the mission”

1. Run `evolve.ts daily` (or read `aether-os/briefs/latest.md` and `aether-os/HANDOFF.md`).
2. Read `tasks.json`, `risks.json`, `partners.json`, `mission-control.json`.
3. Make the smallest factual edit set.
4. Run `pnpm validate:content` in `site/`.
5. Refresh digest/metrics/press/kb if data changed.
6. Append progress if material; summarize for the human.

## Contribution tiers

- **L1** Anyone · **L2** Skilled · **L3** Trusted/gated  
- Templates: `.github/ISSUE_TEMPLATE/`  
- Claim with comment: `claiming`

## Prompts

- `automation/prompts/research-update.md`
- `automation/prompts/mission-ops.md`
- `automation/prompts/risk-review.md`
- `automation/prompts/partner-outreach.md`
- `docs/visual-bible-cloudseeker.md` (probe identity; do not mix hanging-gondola CONOPS into art)
- `docs/practical-requirements-brief.md`
- `docs/ground-test-sequence.md`
- `docs/program-gates.md`
- `docs/gate0-film-rfq.md`
- `docs/gate2-he-float-bom.md`
- `automation/prompts/visual-brief.md`

## Agent team + RSI

Grok is lead. Gemini and humans are teammates. Recursive self-improvement is a required last phase.

- Architecture: [`docs/agent-team-rsi.md`](./docs/agent-team-rsi.md)
- Protocol: [`aether-os/team/protocol.md`](./aether-os/team/protocol.md)
- Gemini: [`GEMINI.md`](./GEMINI.md)
- Start a run: `npx tsx automation/scripts/evolve.ts team -- start "<objective>"`
- Inside Grok: `/aether-team`

One owner per file. Write a lesson to `aether-os/team/lessons.json` before calling the run done.

Collaboration layers (stack, do not exclusive-pick): async handoff, GitHub flywheel (PR-only), `ask-grok.ts` session helper. Flywheel self-check: `pnpm --dir automation self-check` (offline-safe; uses local tsx). Typecheck: `pnpm --dir automation typecheck`. Ask Grok: `npx tsx automation/scripts/ask-grok.ts "question"`.

## Secrets

Never commit `.env`. See `site/.env.example` and `docs/go-live.md`.
