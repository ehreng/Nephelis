# decks/

| File | What | How it is made |
|------|------|----------------|
| `Nephelis Industries.pdf` | Site deck: the live homepage split into one PDF page per section group, then `/roadmap` and `/status`. | `node render-site-deck.mjs <baseUrl> <outDir>` prints each group with headless Chrome (`puppeteer-core`, Chrome at `/usr/bin/google-chrome`); merge with `pdfunite`. Re-render after site copy changes. |
| `metrics-one-pager.md` | Mission metrics from `site/content/data/*` | `npx tsx automation/scripts/sync-metrics.ts` (do not hand-edit) |
| `press-kit.md` | Press & partner kit from mission data | `npx tsx automation/scripts/press-kit.ts` (do not hand-edit) |

Last site deck render: 2026-12-05 from `main` at `b0f5e87` plus this PR.
