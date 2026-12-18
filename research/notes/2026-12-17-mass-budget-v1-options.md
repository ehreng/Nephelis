# Mass-budget v1: corrective baseline options (A / B / C)

**Date:** 2026-12-17
**Author:** Grok (agent). Proposal only; the founder picks, and the founder merges.
**Builds on:** the mass-budget audit in PR #68 (`research/notes/2026-12-17-mass-budget-audit.md`, branch `grok/mass-budget-audit`).
**Scope:** decision options for `site/content/data/mass-budget.json` (2026-11-16), MASS-1 / MASS-2 / MASS-7 and TRAJ-3 in `docs/requirements-baseline-v0.9.md`, and the "≥30% margins early" mass line in `docs/practical-requirements-brief.md`.
**Status:** Options note. **No baseline JSON or doc changed in this PR.** This file is deliberately the only change, so it cannot conflict with PR #68 or any other open PR. Architecture estimates only; no launch vehicle, stage, rideshare, or vendor is selected or claimed. No NASA affiliation.

Every number below was recomputed in Python from `mass-budget.json` on `main` and the sources cited in §1 (scripts kept on the agent box under `/workspace/massbudget-v1/`).

## 1. Sources (accessed 2026-12-17; same set as PR #68)

| Ref | Source | What was taken |
|-----|--------|----------------|
| [M1] | Seiff et al., *Venus International Reference Atmosphere* (VIRA), Adv. Space Res. 5(11), low-latitude table, mirror: https://dennou-k.gfd-dennou.org/library/dcrtm/related-data/Venus/VIRA1.txt | 55 km: 302.3 K, 0.5314 bar, **ρ = 0.9207 kg/m³**; 50–60 km densities for equilibrium altitudes |
| [M2] | NASA NSSDC, *Venus Fact Sheet*. https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html | Venus orbit 108.21 × 10⁶ km, Earth 149.598 × 10⁶ km (Hohmann departure v∞) |
| [M3] | Sagdeev, *Russian Venus Missions* (VEXAG). https://www.lpi.usra.edu/vexag/meetings/ComparativeClimatology/presentations/05_Roald_Sagdeev_Russian_Venus_Missions.pdf | VEGA: Ø 3.4 m; 21.5 kg deployed = 12.5 kg balloon + tether, 6.9 kg gondola, 2.1 kg helium |
| [M5] | Venus STDT, *Venus Flagship Mission Study Report* (draft, 2009-04-03). https://www.lpi.usra.edu/vexag/documents/reports/Venus-STDT-Report-0409.pdf | Table 4.44: Ø 7.1 m floats 162.5 kg at 55.5 km (149.6 kg dry incl. 43% contingency + 12.9 kg He); Table 4.41: helium inflation system 98.1 kg CBE, jettisoned after inflation |
| [S] | Sensor-suite review, PR #63/#64, `research/notes/2026-12-16-sensor-suite-review.md` on `main` / PR branch | Science mass cases: baseline 7.6 kg; published AFN + ORIGIN 14.7 kg; + mini TLS 18.1 kg; MEMS-A instead of LDMS 3.44 kg; ORIGIN 11.6 kg vs baseline `ms` 3.5 kg |
| [C] | Comms-link options, PR #67, `research/notes/2026-12-17-comms-link-v1-options.md` | 3U relay 4–6 kg vs MarCO-class 6U ~14 kg (relay is a separate vehicle, not in the 400 kg) |

Constants: g₀ = 9.80665 m/s²; μ_Sun = 1.32712440018 × 10¹¹ km³/s²; μ_Earth = 398600.4418 km³/s²; R_Earth = 6378.137 km; M(He) = 4.0026 g/mol; R = 8.314462618 J/(mol·K).

## 2. Method

**Rocket equation.** Mass ratio R = exp(Δv / (Isp · g₀)). For a stage of wet mass m_s carrying payload m_p (the entry stack), with stage inert fraction ε = stage dry / stage wet:

- stage needed: m_s = m_p (R − 1) / (1 − ε R)  (requires ε R < 1, otherwise no single stage closes)
- total stack: m_s + m_p
- largest payload under a total cap M: m_p = M (1 − ε R) / (R (1 − ε))

ε is varied over 0.10–0.30. The JSON's own stage ("dry ~80–100 kg + propellant ~250–280 kg") implies ε = 80/380 to 100/330 = **0.21–0.30**. Isp = 290 s (JSON, storable hypergolic); 315 s is shown as a bipropellant sensitivity.

**Departure Δv** (Hohmann, coplanar, from [M2] orbits): v∞ = **2.495 km/s** (C3 = 6.23 km²/s²), matching the JSON's `delta_v_m_s` = 2500.

| Departure orbit | Burn to v∞ = 2.495 km/s |
|---|---:|
| 200–300 km circular LEO | **3.48–3.50 km/s** |
| GTO (perigee 200–300 km, apogee 35,786 km), perigee burn | **1.05–1.06 km/s** |
| Earth escape (C3 ≈ 0), onboard | **~0.28 km/s** (0.28–0.50 km/s used below to include trim / TCM / margin) |

**Note on PR #68 Finding 2.** The first version of PR #68 (`d5549c5`) had Tsiolkovsky arithmetic errors in §4(a), §4(b), and §4(d), flagged in Builder's review and corrected on the PR #68 branch. Recomputed from scratch with ε = stage dry / stage wet: table 4(a) is **278 / 331 / 408 / 531 kg** stage (428 / 481 / 558 / 681 kg stack) for 150 kg and **371 / 441 / 544 / 708 kg** stage (571 / 641 / 744 / 908 kg stack) for 200 kg at ε = 0.10–0.25; table 4(b) is **178 / 150 / 121 / 93 kg** (330 kg stage) and **205 / 172 / 140 / 107 kg** (380 kg stage); a 0.28–0.5 km/s stage for 150–200 kg is **~19–60 kg** (ε 0.15–0.30). This note uses only these corrected values. PR #68 §4(c) (Δv of the JSON stage, 1.62–2.37 km/s), §4(d) departure Δv, and all buoyancy numbers reproduce. The conclusion is unchanged: a 2.5 km/s onboard burn with a 150–200 kg entry stack does not fit under 400 kg (lightest corrected case 428 kg).

**Buoyancy.** Displaced mass = V × ρ_atm [M1]; a superpressure balloon holds its design altitude only if total floating mass **including helium** ≤ displaced mass. Helium at the VIRA 55 km state, ideal gas: ρ_He = **0.0846 kg/m³**, so He scales with balloon volume. Margin = displaced / total floating − 1. Method check: VEGA Ø 3.4 m, 21.5 kg → ρ 1.045 kg/m³ → ~53.9 km [M3]; Flagship Ø 7.1 m, 162.5 kg → ρ 0.867 kg/m³ → ~55.5 km [M5]. Both reproduce.

Baseline Ø 6.6 m: V = 150.53 m³, displaced **138.6 kg** at 55 km, He **12.74 kg**. Floating hardware (balloon + gondola + avionics) 100–135 kg + He = 112.7–147.7 kg → margin **+22.9% to −6.2%** (top of band floats ~54.4 km). For ≥30% margin, total floating ≤ 138.6 / 1.3 = **106.6 kg**, i.e. floating hardware ≤ **93.9 kg**.

## 3. What has to close

| Gap (PR #68) | Baseline | Target |
|---|---|---|
| MASS-1 stack | kick 330–380 + entry 150–200 = **480–580 kg** | ≤ 400 kg, or a restated cap |
| Kick-stage Δv | 2.5 km/s booked, but it is v∞, not the burn | Δv tied to the departure orbit |
| 55 km buoyancy | margin +22.9% to −6.2% on Ø 6.6 m | ≥30% early margin (brief) |

## 4. Option A: launcher delivers to C3 ≥ 0; keep the 150–200 kg entry stack; grow the balloon

The launcher (direct escape or a rideshare drop-off at C3 ≥ 0) supplies the ~3.2 km/s from LEO to escape. The onboard stage only adds ~0.28 km/s to reach v∞ ≈ 2.5 km/s, plus trim / TCM (0.5 km/s upper case).

**Cruise / TCM stage and total wet mass** (entry stack as payload):

| Onboard Δv | Isp | ε | Stage for 150 kg | **Total** | Stage for 200 kg | **Total** |
|---:|---:|---:|---:|---:|---:|---:|
| 280 m/s | 290 | 0.10 | 17.4 | **167.4** | 23.3 | **223.3** |
| 280 m/s | 290 | 0.21 | 20.2 | **170.2** | 26.9 | **226.9** |
| 280 m/s | 290 | 0.30 | 23.2 | **173.2** | 30.9 | **230.9** |
| 500 m/s | 290 | 0.10 | 32.7 | **182.7** | 43.6 | **243.6** |
| 500 m/s | 290 | 0.21 | 38.5 | **188.5** | 51.3 | **251.3** |
| 500 m/s | 290 | 0.30 | 44.9 | **194.9** | 59.8 | **259.8** |
| 500 m/s | 315 | 0.30 | 40.7 | **190.7** | 54.3 | **254.3** |

- Total wet mass is **167–260 kg**, leaving **140–233 kg** of headroom under 400 kg (35–58%). MASS-1 closes without changing the entry stack.
- Largest entry stack that still fits ≤400 kg with a 0.5 km/s onboard burn: **308–334 kg** (Isp 290–315 s, ε 0.10–0.30), so the 150–200 kg band has large growth room.
- The 330–380 kg kick stage (MASS-7) is no longer needed; it becomes a small cruise / TCM stage of **~17–60 kg**.
- **Cost of the option:** it moves the departure burn to the launcher. Escape-class or direct-injection rideshare slots are scarcer than LEO slots, and the $500k all-in funding path in the brief assumes rideshare-class flight. Whether such a slot is available or affordable is not assessed here.

**Buoyancy for Option A** (keep 100–135 kg floating hardware):

| Floating hardware | Ø for ≥30% at 55 km, no envelope growth | He | + envelope growth (area scaling) |
|---:|---:|---:|---|
| 100 kg | **6.74 m** | 13.6 kg | 6.76–6.80 m |
| 135 kg | **7.45 m** | 18.3 kg | 7.55–7.75 m |

Envelope growth assumes the extra film scales with surface area, from half to all of the 35–45 kg "balloon + inflation" line floating (the inflation tanks are jettisoned in the Flagship design [M5]). PR #68's ~7.4 m held helium fixed at 12.7 kg; letting helium scale with volume gives **7.45 m**. At Ø 7.4 m the top-of-band margin is 27.7%; at **Ø 7.5 m it is 32.3%** (135 kg hardware + 18.7 kg He). Recommended sizing: **Ø 7.5 m** for the top of the band, Ø 6.8 m if floating hardware is held at 100 kg. A larger sphere moves further from the ~4–6 m visual lock in the brief.

## 5. Option B: keep an onboard departure stage; raise the wet-mass cap

Entry stack 150–200 kg kept. Stage sized for the burn from the departure orbit:

| Departure | Burn Δv | Isp | Total stack, 150 kg entry (ε 0.10 → 0.30) | Total stack, 200 kg entry (ε 0.10 → 0.30) | ≤400 kg? |
|---|---:|---:|---|---|---|
| GTO, physical burn | 1.05 km/s | 290 | 228 → 268 kg | 304 → 358 kg | **Yes** |
| GTO, physical burn | 1.05 km/s | 315 | 221 → 255 kg | 294 → 340 kg | **Yes** |
| JSON Δv read as burn (task's "2.5 km/s from GTO/HEO") | 2.50 km/s | 290 | 428 → 912 kg | 571 → 1,216 kg | No |
| JSON Δv read as burn | 2.50 km/s | 315 | 391 → 723 kg | 522 → 964 kg | Only 150 kg, ε 0.10 (391 kg) |
| LEO | 3.50 km/s | 290 | 703 → 2,673 kg (ε 0.10 → 0.25; ε 0.30 infeasible) | 937 → 3,564 kg (ε 0.10 → 0.25; ε 0.30 infeasible) | No |
| LEO | 3.50 km/s | 315 | 608 → 4,760 kg | 811 → 6,346 kg | No |

- If the stack departs from **GTO**, the physical perigee burn is ~1.05 km/s, not 2.5 km/s, and the total is **221–358 kg**, inside 400 kg. Raising the cap is then unnecessary; the launcher must deliver to GTO instead of LEO.
- If the onboard stage must supply **2.5 km/s**, the cap must rise to at least **428 kg** (best case) and realistically **~560–910 kg** at the JSON's ε 0.21–0.30.
- If the stack departs from **LEO** (~3.5 km/s), the cap must rise to at least **608–703 kg**, and **~1,300 kg or more** at ε ≥ 0.20. At ε = 0.30 and Isp 290 s a single stage cannot reach 3.5 km/s at all.
- Buoyancy: same as Option A, **Ø ~7.5 m** for ≥30% at the top of the band.
- Raising MASS-1 above 400 kg changes the rideshare class and conflicts with the brief's rideshare-class, $500k all-in framing; launch cost is not estimated here.

## 6. Option C: keep Ø 6.6 m and ≤400 kg; downsize the floating hardware

**Buoyancy limit.** Keep Ø 6.6 m and meet ≥30% at 55 km: floating hardware ≤ **93.9 kg** (total ≤ 106.6 kg incl. 12.7 kg He). That is a cut of **6.1 kg** from the bottom of the band (100 kg) and **41.1 kg** from the top (135 kg).

| Floating hardware on Ø 6.6 m | + He | Total | Margin at 55 km |
|---:|---:|---:|---:|
| 70 kg | 12.7 | 82.7 | +67.5% |
| 80 kg | 12.7 | 92.7 | +49.4% |
| 90 kg | 12.7 | 102.7 | +34.9% |
| **93.9 kg** | 12.7 | **106.6** | **+30.0%** |

**Entry-stack limit.** The entry stack is floating hardware plus hardware jettisoned before float (heatshield 50–60 kg, parachute, inflation tanks). The baseline bands do not say how much of the entry stack is jettisoned, so two bounds:

- Heatshield kept at 50–60 kg: entry stack ≤ 93.9 + 50–60 = **144–154 kg**.
- All jettisoned mass scales down with the stack (heatshield 26–40% of the detailed lines): entry stack ≤ **125–156 kg**.

So buoyancy alone does **not** force the entry stack down to 100–120 kg. Whether it must shrink further depends on the departure burn:

| Departure | Burn Δv | Largest entry stack for ≤400 kg total, Isp 290 (ε 0.10 → 0.30) | Isp 315 (ε 0.10 → 0.30) |
|---|---:|---|---|
| C3 ≈ 0 (as Option A) | 0.28–0.50 km/s | 358 → 346 kg (0.28); 328 → 308 kg (0.50) | 362 → 351 kg; 334 → 315 kg |
| GTO | 1.05 km/s | 263 → 224 kg | 272 → 235 kg |
| 2.5 km/s burn | 2.50 km/s | 140 → 66 kg | 153 → 83 kg |
| LEO | 3.50 km/s | 85 → 22 kg (ε 0.10 → 0.25; ε 0.30 infeasible) | 99 → 13 kg |

- With C3 ≈ 0 or GTO delivery, the buoyancy limit (entry ≤ ~144–156 kg) is the binding one, and the entry stack stays inside or just under the 150–200 kg MASS-2 band.
- With a **2.5 km/s** onboard burn, the entry stack must be ≤ **66–153 kg**; a **100 kg** entry fits only for ε ≤ ~0.21 (290 s) or ε ≤ ~0.25 (315 s).
- With a **LEO** departure, the entry stack must be ≤ **~99 kg** even in the best case, and ≤ ~57 kg at ε 0.21, falling to infeasible / ~13 kg at ε 0.30. A 100–120 kg entry stack does **not** close ≤400 kg from LEO.

**Science / relay trades for Option C.** Cutting floating hardware by 6–41 kg means, for example: descope the gondola structure/thermal/harness; keep the relay at 3U (the relay is a separate vehicle and not part of the floating mass, so a 6U MarCO-class relay from PR #67 affects the rideshare, not buoyancy); and choose science instruments by mass. The sensor-suite review found published science masses of 14.7–18.1 kg if ORIGIN-class LDMS (11.6 kg) is flown, against the 7.6 kg baseline; the MEMS-A aerosol case is 3.44 kg but is a different measurement (elemental ions, not organic mass spectra) [S]. Option C therefore pushes toward the MEMS-A descope or a smaller instrument set if the published ORIGIN mass holds. Battery and ≥30-day lifetime trades are not assessed here.

## 7. Comparison

| | Baseline | **A: C3 ≥ 0 delivery** | **B: onboard departure stage** | **C: downsize, keep Ø 6.6 m** |
|---|---|---|---|---|
| Total wet mass | 480–580 kg | **167–260 kg** | GTO 221–358 kg; 2.5 km/s burn 391–1,216 kg; LEO 608–6,346 kg | ≤400 kg only if entry ≤ limit in §6 |
| Kick-stage Δv assumption | 2.5 km/s (v∞) | 0.28–0.50 km/s onboard | 1.05 (GTO) / 2.5 / 3.5 km/s (LEO) | depends on departure orbit |
| Launcher requirement | LEO (CONOPS) | Escape / C3 ≥ 0 or direct injection | GTO, or LEO with a large stage | Escape or GTO preferred |
| Entry stack | 150–200 kg | 150–200 kg | 150–200 kg | ≤ ~144–156 kg (buoyancy); less if burn ≥ 2.5 km/s |
| Floating hardware | 100–135 kg | 100–135 kg | 100–135 kg | **≤ 93.9 kg** |
| Balloon Ø | 6.6 m | **~7.5 m** (6.8 m at 100 kg) | **~7.5 m** | 6.6 m |
| 55 km buoyancy margin | +22.9% to −6.2% | ≥30% | ≥30% | ≥30% |
| Science / comms impact | — | none from mass; rideshare slot type changes | none from mass; larger launch class | science descope likely (MEMS-A vs ORIGIN); 3U relay kept |
| MASS-1 ≤400 kg | fails | **closes** | closes only from GTO | closes only with escape/GTO or a small entry stack |

## 8. Proposed `mass-budget.json` deltas (for founder approval only; not applied)

| # | Field | Baseline | Option A | Option B | Option C |
|---|---|---|---|---|---|
| 1 | `wet_mass_kg` | 400 | 400 (computed 167–260) | GTO: 400; 2.5 km/s burn: ≥ ~560; LEO: ≥ ~1,300 | 400 |
| 2 | `kick_stage` mass | 330–380 kg | rename to cruise / TCM stage, **17–60 kg** | resized per §5 table | resized per §6 table |
| 3 | `delta_v_m_s` | 2500 | label "departure v∞ ≈ 2.5 km/s"; onboard burn 280–500 | onboard burn 1,050 (GTO) / 2,500 / 3,500 (LEO) | as chosen departure |
| 4 | `entry_probe` | 150–200 kg | unchanged | unchanged | ≤ ~144–156 kg |
| 5 | floating hardware (balloon + gondola + avionics) | 100–135 kg | unchanged | unchanged | **≤ 93.9 kg** |
| 6 | `balloon_diameter_m` / `balloon_volume_m3` | 6.6 m / 150 | **7.5 m / ~221** (6.8 m / ~165 at 100 kg) | same as A | 6.6 m / 150 |
| 7 | new line `helium` | — | ~18.7 kg at Ø 7.5 m | ~18.7 kg | ~12.7 kg |
| 8 | `contingency` text | "Positive headroom vs 400 kg wet …" | state that 400 kg = entry + cruise/TCM stage, launcher provides departure | state new cap and departure orbit | state floating-hardware cap for ≥30% margin |
| 9 | departure orbit (new note) | LEO → stage | C3 ≥ 0 / direct injection | GTO / LEO | state chosen orbit |

## 9. Recommendation (agent view, not a decision)

Option A closes both gaps with the least change to the probe itself, but it depends on an escape-class launch. If only LEO or GTO rideshare is realistic, Option B from **GTO** also closes ≤400 kg (221–358 kg) because the physical GTO burn is ~1.05 km/s; a LEO departure does not close without a much larger stack or a much smaller probe (Option C from LEO needs an entry stack ≤ ~99 kg). All options that keep 100–135 kg floating hardware need Ø ~7.5 m for ≥30% margin at 55 km.

## 10. Verification

- Rocket equation, departure Δv, and VIRA buoyancy recomputed in Python; PR #68 §4(c), §4(d), §5 buoyancy, and heritage checks reproduce; PR #68 Finding 2 values are the corrected ones (§2).
- `cd site && pnpm run ci`: see PR.
- Files changed: `research/notes/2026-12-17-mass-budget-v1-options.md` only. No `site/content/data/*.json`, `docs/`, or protected path is touched.
