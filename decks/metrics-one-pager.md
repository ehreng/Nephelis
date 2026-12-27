# Nephelis Industries — Metrics One-Pager

_Auto-generated from `site/content/data/*` · 2026-12-27T09:28:17.627Z_  
**Do not hand-edit** — run `npx tsx automation/scripts/sync-metrics.ts` after data changes.

## Mission snapshot

| Metric | Value |
|--------|-------|
| Program | Project AETHER / Cloudseeker |
| MCC phase | PRE-HARDWARE · target ambitious 2029 window class |
| Probe | Super-pressure balloon |
| Target altitude | 50–55 km (float ~55 km) |
| Wet mass | ~400 kg · balloon ~6.6 m |
| Float duration (baseline) | 30+ days (ops goal 30–90) |
| Launch target | ambitious 2029 window class |
| Vehicles | Rideshare, Dedicated small launcher |
| Transfer | Direct to Venus |
| Funding goal | $500,000 |
| Systems status | PRE-HARDWARE (EARLY — CONCEPT + DOCS) |
| Open risks | 7 (see risks.json) |

## Science goals

- Characterize habitable cloud layer environment
- Search for biosignatures
- Validate floating platform technology
- De-risk future human missions

## Instruments (concept)

- AFN-class autofluorescence nephelometer
- Compact TLS / MEMS gas
- Aerosol / organics MS (LDMS-class)
- Meteorology T / P / wind
- 4K envelope + deck cameras

## Funding tiers (site)

| Tier | Price | Capacity | Baseline allocated |
|------|------:|---------:|-------------------:|
| Balloon Engraving | $100 | 500 | 0 |
| DNA Capsule | $500 | 100 | 0 |

_Paid counts come from Stripe at runtime; baseline is static marketing/pre-sales offset._

## Timeline

- **2025** (complete): Concept, brand, public site, early research notes for Project AETHER
- **2026-H1** (complete): Vision site, CONOPS/requirements drafts, AETHER OS contribution framework
- **2026-H2** (current): Public GitHub as SSOT, program gates 0–8 with KPIs/spend, Gate 0 film RFQ written (ship-to still open)
- **2027** (target): Gates 0–3: balloon film + acid tests, 1.2 m helium balloon, sensor-bay data packet
- **2028** (target): Avionics + UHF, 3U path, entry/inflate freeze — flight stack in build
- **2029** (target): Ambitious Venus transfer window class — rideshare-class 400 kg stack
- **2030–31** (aspirational): Backup transfer window
- **Long-term vision** (vision): Cloud-layer science → habitation tech path (long-horizon vision)
- **1985 / 2022+** (background): Heritage: VEGA balloons; NASA/ESA aerobot studies (context only)

## Open tasks (P0/P1)

- [P1] Meta-loop first review (day 7–14 of Daily Mission operation) — _planned_ (2026-Q3)
- [P0] Execute 30-day war board (docs/30-day-war-board.md) — _in_progress_ (2026-Q3)
- [P0] Flip Stripe to live keys + live webhook; real $100 smoke test — _planned_ (2026-Q3)
- [P0] Execute P0 partner outreach: sensor lab + fluoropolymer supplier — _planned_ (2026-Q3)
- [P1] Confirm 2–3 technical advisors (structures, entry, Venus science) with written scope — _planned_ (2026-Q3)
- [P0] CONOPS v1: launch → cruise → entry → inflate → float → end-of-life (v0.9 drafted in docs/) — _in_progress_ (2026-Q3)
- [P0] System architecture + ICD draft (skeleton in docs/system-icd-skeleton.md) — _in_progress_ (2026-Q3)
- [P0] Mission requirements baseline (v0.9 drafted in docs/requirements-baseline-v0.9.md) — _in_progress_ (2026-Q3)
- [P1] Refine transfer Δv / TOF with published ephemeris (beyond Hohmann demo) — _planned_ (2026-Q3)
- [P0] Entry corridor & peak heat-rate study for ~10.7 km/s Venus entry class — _planned_ (2026-Q3)
- [P1] Science traceability matrix: goals → instruments → data products — _planned_ (2026-Q3)
- [P1] Planetary protection / DNA-tier legal-regulatory screening memo — _planned_ (2026-Q3)
- [P1] Fill first research brief with cited Venus aerobot / materials sources — _planned_ (2026-Q3)
- [P1] Recruit core volunteer leads: structures, avionics, software, science — _planned_ (2026-Q3)
- [P0] Preliminary design review (lite): freeze interfaces, mass/power books — _planned_ (2028-H1)
- [P0] Name ground operator and US ship-to for film samples and lab — _blocked_ (2027-Q1)
- [P0] Request lab quotes for sulfuric-acid tests on balloon film — _planned_ (2027-Q1)
- [P0] Run acid tests on balloon film — _in_progress_ (2027-H1)
- [P0] Build subscale super-pressure balloon prototype #1 (Earth ambient, Ø 1.2 m) — _planned_ (2027-H2)
- [P0] Envelope leak / pressure-hold ground test protocol + first run — _in_progress_ (2027-H2)
- [P0] Heatshield geometry/material trade (blunt body mass vs peak load) — _planned_ (2026-Q4)
- [P0] Balloon inflation system concept (gas budget, valves, sequence) — _planned_ (2026-Q4)
- [P0] MOU or in-kind LOI with at least one sensor / lab partner — _planned_ (2026-Q4)
- [P0] Receive materials samples + vendor datasheets for envelope film — _planned_ (2027-Q1)
- [P1] Select flight computer / rad-tolerant strategy (COTS + shielding trade) — _planned_ (2028-H1)
- [P0] Comms architecture review: direct-to-Earth vs 3U relay vs hybrid — _in_progress_ (2026-Q4)
- [P1] CubeSat bus/radio partner shortlist (flight heritage preferred) — _planned_ (2026-Q4)
- [P1] Flight software skeleton: modes, fault protection, telemetry schema — _in_progress_ (2026-Q4)
- [P0] Secure lab/fab access (clean workbench, pressure test, electronics) — _blocked_ (2027-Q1)
- [P1] Export control / ITAR-EAR self-screen for parts & partners — _planned_ (2026-Q4)
- [P0] Hit 25% of $500k funding goal (cash + committed in-kind valued) — _planned_ (2026-Q4)
- [P0] Critical design review (lite): drawings, BOMs, test plans signed — _planned_ (2029-Q1)
- [P0] Fabricate flight-intent balloon envelope + inflation hardware — _planned_ (2029-Q1)
- [P0] Fabricate gondola structure + instrument mounts — _planned_ (2029-Q1)
- [P0] Fabricate/procure heatshield + attachment hardware — _planned_ (2029-Q1)
- [P0] Integrate sensor suite into gondola (electrical + mechanical) — _planned_ (2029-Q1)
- [P0] Flight avionics board bring-up + sensor drivers — _planned_ (2029-Q1)
- [P1] Solar + battery power demo at expected float illumination — _planned_ (2029-Q1)
- [P0] Comms breadboard: packet radio / store-and-forward demo — _planned_ (2029-Q1)
- [P0] Baseline CubeSat relay (buy vs partner vs descoped direct link) — _in_progress_ (2029-Q1)
- [P0] Kick/transfer stage: make vs buy vs rideshare-provided Δv — _planned_ (2029-Q1)
- [P0] Hit 50% of $500k goal (cash + binding in-kind) — _planned_ (2029-Q1)
- [P1] Close first corporate / logo sponsorship above individual tiers — _planned_ (2029-Q1)
- [P1] Instrument calibration plan + ground truth datasets — _planned_ (2029-Q1)
- [P0] Environmental qualification plan signed (TVAC, vibe, shock, thermal) — _planned_ (2029-Q2)
- [P0] Vibration / shock test of integrated stack (or mass model path) — _planned_ (2029-Q2)
- [P0] Thermal-vacuum test of gondola/avionics (or chamber access partner) — _planned_ (2029-Q2)
- [P1] Cold / altitude-chamber or high-altitude balloon analog for envelope — _planned_ (2029-Q2)
- [P0] End-to-end system integration test: power → sensors → store → radio — _planned_ (2029-Q2)
- [P0] Full inflation sequence dry run on Earth (timed, instrumented) — _planned_ (2029-Q2)
- [P0] Flight software fault protection + safe modes verified on hardware — _planned_ (2029-Q2)
- [P0] Launch path LOI / rideshare reservation for 2030s Venus window class — _planned_ (2029-Q2)
- [P0] Sign launch broker or secondary payload agreement (or dedicated option) — _planned_ (2029-Q2)
- [P1] Range safety / payload ICD inputs for launch provider — _planned_ (2029-Q2)
- [P0] Hit 75% of funding goal before integration freeze — _planned_ (2029-Q2)
- [P1] Ground station / data downlink operations plan (partners or commercial) — _planned_ (2029-Q2)
- [P0] Flight software freeze + config management for flight load — _planned_ (2030-Q3)
- [P0] Ops playbook v1: entry through float daily comms windows — _planned_ (2030-Q3)
- [P0] Mission ops rehearsal (tabletop + sim): anomalies and contingencies — _planned_ (2030-Q3)
- [P0] Ship/flight prep: packing, hazardous materials, logistics to launch site — _planned_ (2030-Q3)
- [P1] Freeze Tier-1 engraving list + DNA capsule packing procedure — _planned_ (2030-Q3)
- [P1] Launch press kit + media list + embargo plan — _planned_ (2030-Q3)
- [P0] Close remaining funding / contingency reserve for launch ops — _planned_ (2030-Q3)
- [P0] Final acceptance test of flight stack before ship — _planned_ (2030-Q3)
- [P1] Independent red-team risk review (entry, inflate, comms, power) — _planned_ (2030-Q3)
- [P0] Launch campaign: integration with vehicle, checkouts, go/no-go — _planned_ (2030-Q4)
- [P0] Launch in 2030s Venus transfer window class — _planned_ (2030-Q4)
- [P0] Cruise operations: health checks, TCMs if any, instrument keep-alive — _planned_ (2030-Q4)
- [P0] Venus approach & entry ops: real-time decision tree execution — _planned_ (2031-Q1)
- [P0] Float operations day 1–30: science collection + daily downlink — _planned_ (2031-Q1)
- [P1] Extended float to 90 days if health allows — _planned_ (2031-Q2)
- [P0] Public data release #1 + mission report — _planned_ (2031-Q2)
- [P1] Lessons learned → Phase II larger aerostat / habitat tech roadmap — _planned_ (2031-Q2)

## Top risks

- **R-01** (high): Acid degradation of balloon envelope
- **R-02** (critical): Entry / inflation sequence failure
- **R-03** (high): Comms blackout / insufficient downlink
- **R-04** (high): Launch path still open; schedule risk is structural
- **R-05** (high): Cost blowout vs $500k all-in target
- **R-07** (high): Published-class sensor watts and mass threaten float-day closure

## Pitch talking points

1. Venus cloud layer is the most Earth-like environment off-Earth (pressure/temp/gravity).
2. $500k all-in: a ~400 kg COTS-heavy, rideshare-class stack, from first film tests through a Venus float.
3. The open measurement is time on station: a 30–90 day float at 50–55 km vs VLF ~5 min, DAVINCI ~1 h, VEGA ~46 h.
4. Program gates 0–8 with KPIs and spend; hardware starts at Gates 0–3 (film acid tests, 1.2 m helium balloon, sensor-bay packet).
5. Public GitHub roadmap + open collaboration (L1–L3 contributors, humans + AI agents).

---

Site: https://nephelisindustries.com · Repo: https://github.com/ehreng/Nephelis
