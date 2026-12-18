# Entry, descent, and mid-air balloon deployment / inflation v1: corrective baseline options (A / B / C)

**Date:** 2026-12-18
**Author:** Grok (agent). Proposal only; the founder picks, and the founder merges.
**Builds on:** the entry, descent, and inflation audit in PR #74 (`research/notes/2026-12-18-edl-inflation-audit.md`, branch `grok/edl-inflation-audit`, head `016a0da`), using its entry integration, descent integration, and inflation-system scaling.
**Scope:** decision options for the entry, descent, deployment, and inflation sequence in `docs/requirements-baseline-v0.9.md` (TRAJ-8, EDI-2, EDI-3, EDI-7, MASS-2, MASS-3, MASS-4), `docs/conops-v0.9.md` §2 and Phases 4–5, `site/content/data/mass-budget.json` (entry_probe 150–200 kg, heatshield 50–60 kg, balloon + inflation 35–45 kg, Ø 6.6 m), and the `entry_sequence` mode in `site/content/data/power-budget.json` (10.5 W average). Coupling to D4 mass budget (PR #68/#69), D5 power budget (PR #71/#72), and D6 envelope (PR #73).
**Status:** Options note and architecture/baseline proposal only. **No baseline JSON or doc changed in this PR.** No aeroshell, parachute, inflation system, or vendor is selected; no flight heritage is claimed for AETHER; no NASA affiliation. The founder decides and merges. This file is deliberately the only change, so it cannot conflict with PR #74 or any other open PR.

Every number below was recomputed in Python from the baseline JSON on `main`, the VIRA table [E1], and the PR #74 inputs and integration code.

## 0. Executive summary

- PR #74 found that no document states an entry flight-path angle (EFPA) or heatshield diameter, that an aero-only descent leaves the 50–60 km band during a heritage 300 s inflation, that descent speed during inflation sets the undershoot, and that a Flagship-scaled inflation system (~96.87 kg CBE, ~125.51 kg with contingency, for Ø 6.6 m) has no line in the mass budget.
- **Option A, minimum-change constrained corridor (keep the 150–200 kg entry stack):** EFPA −8.5° to −12°, peak **61.3–104.8 g**; parachute descent **15–20 m/s** at 56 km, ending a 300 s fill at **51.99–50.83 km** (1.99–0.83 km above the 50 km floor); small parachute (Cd·A **4.8–14.2 m²**). The stack stays 150–200 kg only if the inflation system fits in what the 35–45 kg balloon + inflation line leaves after the envelope: **11.33–21.33 kg** on Ø 6.6 m if helium is booked outside that line, and **−1.41 to 8.59 kg** if helium is inside it. That is at most **22.0%** of the Flagship-scaled 96.87 kg. **Mass-closure risk is high** if Flagship-ratio inflation hardware is used.
- **Option B, recommended balanced heritage-aligned baseline (reconciled entry stack + dedicated jettisonable inflation system):** EFPA −12° to −15°; peak **92.6–101.4 g** at −12° and **118.1–129.4 g** at −15° on the reconciled Ø 6.6 m stack; parachute descent **10–15 m/s** at 56 km, ending at **53.23–51.99 km** (3.23–1.99 km above 50 km). Adds a jettisonable inflation-system line of **96.87 kg CBE** (Ø 6.6 m) or **142.15 kg CBE** (Ø 7.5 m), giving entry stacks of **259.61–309.61 kg** and **310.84–360.84 kg**.
- **Option C, conservative low-g / slow-fill Flagship-like margin baseline:** EFPA −8.5° to −12°; peak **58.6–64.5 g** at −8.5° and **91.9–100.6 g** at −12° on the Ø 6.6 m stack; parachute descent **5–8 m/s** at 56 km, dropping **1.438–2.247 km** and ending at **54.56–53.75 km** (4.56–3.75 km above 50 km). Books the full Flagship-ratio inflation system with contingency, **125.51 kg** (Ø 6.6 m) or **184.17 kg** (Ø 7.5 m), giving entry stacks of **288.25–338.25 kg** and **352.87–402.87 kg**. Inside a 400 kg wet cap, only **61.75–111.75 kg** (Ø 6.6 m) or **−2.87 to 47.13 kg** (Ø 7.5 m) would remain for the kick stage and propellant.

## 1. Sources (same six primary sources as PR #74; all returned HTTP 200 again on 2026-12-18)

| Ref | Source | Date | What was taken |
|-----|--------|------|----------------|
| [E1] | Seiff et al., The Venus International Reference Atmosphere (VIRA), low-latitude table (0–30°), mirror: https://dennou-k.gfd-dennou.org/library/dcrtm/related-data/Venus/VIRA1.txt | 1985/86 | Temperature, pressure, density at 50–60 km and density up to 100 km (exponential extension above 100 km) |
| [E2] | NASA NSSDC, Venus Fact Sheet. https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html | Accessed 2026-12-18 | Venus mass 4.8673 × 10²⁴ kg; radius 6051.8 km |
| [E3] | Sagdeev et al., An Overview of the Soviet Vega Balloon Experiment and Studies of the Atmosphere of Venus, NASA TM-88516. https://ntrs.nasa.gov/api/citations/19870009888/downloads/19870009888.pdf | May 1986 | Balloon parachute at 55 km, unfolding and filling 300 s at 54 km, ballast separation at 50 km, drift at 53–54 km; deployment equipment plus balloon station 120 kg |
| [E4] | Venus Science and Technology Definition Team, Venus Flagship Mission Study Report (draft). https://www.lpi.usra.edu/vexag/documents/reports/Venus-STDT-Report-0409.pdf | Draft 2009-04-03 | Balloon released at ~56 km, inflated in 5 min, ~1 km below 55.5 km equilibrium; balloon flight train descends at 5 m/s; helium inflation system 98.1 kg CBE (127.1 kg with contingency) for 12.9 kg helium, jettisoned; TPS 323 kg of 1,969 kg entry system |
| [E5] | Venkatapathy, Ellerby, Wercinski, Gage, Venus Entry Challenges and Solutions for Aerial Platform Deployment (NASA Ames). https://ntrs.nasa.gov/api/citations/20180000811/downloads/20180000811.pdf | 2017-12-06 | Hyperbolic entry 10.5–12.5 km/s; for entry angles between skip-out ~−8° and −12°, peak deceleration less than 100 g; Venera 9 – Vega 2 entry angle −18° to −23° |
| [E6] | NASA NSSDC Master Catalog, Pioneer Venus Large Probe. https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1978-078D | Accessed 2026-12-18 | Parachute deployed ~49 s after entry; heat shield jettisoned at 67 km |

Internal references: PR #74 entry / descent / inflation audit (`016a0da`); PR #68/#69 mass-budget audit and options (D4; ~Ø 7.5 m balloon, ≤93.9 kg floating hardware on Ø 6.6 m); PR #71/#72 power-budget audit and options (D5); PR #73 envelope audit (D6; 173 g/m² Flagship laminate = 23.67 kg on Ø 6.6 m and 30.57 kg on Ø 7.5 m; helium 12.74 kg and 18.69 kg at 55 km); PR #66/#67 comms-link.

No new URL is cited. Constants as in PR #74: entry drag coefficient Cd 1.05; entry speed 10.7 km/s; standard gravity 9.80665 m/s²; R = 8.314462618 J/(mol·K); M(He) = 4.0026 g/mol; parachute nominal diameters at Cd 0.75 and Cd 0.5.

## 2. Anchored inputs (PR #74 at `016a0da`)

**Entry loads.** Planar ballistic integration on VIRA, validated in PR #74 against Pioneer Venus Large Probe (287.5 g computed vs 288 g published). Baseline stack 150–200 kg, heatshield Ø 1.2–2.0 m, β = 45.5–168.4 kg/m²:

| EFPA | Peak g | Altitude of peak g | Peak stagnation dynamic pressure | Peak Sutton–Graves heating index √ρ·V³ (SI) |
|---|---|---|---|---|
| −8.5° | 61.3–67.5 | 84.4–89.4 km | 30.1–101.2 kPa | 1.669e10–3.112e10 |
| −12° | 96.0–104.8 | 82.4–87.6 km | 46.7–158.5 kPa | 2.086e10–3.890e10 |
| −15° | 122.3–133.9 | 81.4–86.6 km | 59.7–202.1 kPa | 2.362e10–4.403e10 |

The heating index is a relative bound only: convective stagnation heat flux scales with √ρ·V³/√Rn, and the nose radius Rn is not defined. Relative to the lowest −8.5° case, the index reaches 1.87× at −8.5°, 2.33× at −12°, and 2.64× at −15°. Mach 0.8 is reached at 68.9–75.6 km and Mach 0.6 at 66.2–73.1 km, so a subsonic parachute can deploy before balloon release in every corridor below.

**Inflation window.** Vertical descent from 56 km for a 300 s fill; the altitude lost depends on speed and density, not on mass:

| Descent speed at 56 km | Altitude lost in 300 s | Altitude after 300 s | Margin above 50 km | Dynamic pressure at 56 km |
|---|---|---|---|---|
| 5 m/s | 1.438 km | 54.56 km | 4.56 km | 10.2 Pa |
| 8 m/s | 2.247 km | 53.75 km | 3.75 km | 26.2 Pa |
| 10 m/s | 2.767 km | 53.23 km | 3.23 km | 40.9 Pa |
| 15 m/s | 4.006 km | 51.99 km | 1.99 km | 92.1 Pa |
| 20 m/s | 5.169 km | 50.83 km | 0.83 km | 163.7 Pa |

**Helium and inflation-system scaling** (55 km state, zero superpressure; Flagship ratios 98.1/12.9 = 7.60× CBE and 127.1/12.9 = 9.85× with contingency [E4]):

| Envelope | Volume | Helium at 55 km | Inflation system CBE | With contingency | 173 g/m² laminate envelope (#73) |
|---|---|---|---|---|---|
| Ø 6.6 m | 150.53 m³ | 12.74 kg | 96.87 kg | 125.51 kg | 23.67 kg |
| Ø 7.5 m | 220.89 m³ | 18.69 kg | 142.15 kg | 184.17 kg | 30.57 kg |

Average helium flow for a 300 s fill at 55 km: 42.46 g/s (Ø 6.6 m) and 62.31 g/s (Ø 7.5 m).

**Bookkeeping used below.** Entry stack = baseline 150–200 kg entry_probe + helium fill + jettisonable inflation system. Helium is added explicitly because the 35–45 kg balloon + inflation line cannot hold the 173 g/m² envelope plus helium on either diameter (23.67 + 12.74 = 36.41 kg on Ø 6.6 m; 30.57 + 18.69 = 49.26 kg on Ø 7.5 m). Descent mass during inflation = entry stack − heatshield (50–60 kg), with the inflation system still attached until after the fill. Parachute mass is not separately estimated.

## 3. Option A: minimum-change constrained corridor (keep the 150–200 kg entry stack)

**Entry.** EFPA −8.5° to −12°, a tight corridor near the skip-out limit (~−8°) where NASA Ames gives peak deceleration below 100 g between ~−8° and −12° [E5]. On the 150–200 kg stack, peak **61.3–67.5 g** at −8.5° and **96.0–104.8 g** at −12°; peak stagnation dynamic pressure 30.1–158.5 kPa; heating index 1.669e10–3.890e10. Proposed EDI-2 bound: peak ≤ ~105 g. The narrow corridor needs tighter approach navigation than B, and −8.5° is only ~0.5° from the stated skip-out angle.

**Decelerator and window.** Parachute (EDI-7), descent **15–20 m/s** at 56 km release, 300 s fill. Descent mass 90–150 kg.

| Descent speed at 56 km | Cd·A | Ø at Cd 0.75 | Ø at Cd 0.5 | End of 300 s fill | Margin above 50 km |
|---|---|---|---|---|---|
| 15 m/s | 8.5–14.2 m² | 3.80–4.91 m | 4.66–6.01 m | 51.99 km | 1.99 km |
| 20 m/s | 4.8–8.0 m² | 2.85–3.68 m | 3.49–4.51 m | 50.83 km | 0.83 km |

The small parachute is the mass advantage, but the inflation-window margin is thin (0.83 km at 20 m/s), and dynamic pressure on the deploying envelope is 92.1–163.7 Pa, 9.0–16.0× the 10.2 Pa of a 5 m/s descent.

**Inflation system and mass.** Keep MASS-2 at 150–200 kg. What the 35–45 kg balloon + inflation line leaves for inflation hardware after the 173 g/m² envelope:

| Envelope | Helium booked outside the line | Helium booked inside the line |
|---|---|---|
| Ø 6.6 m | 11.33–21.33 kg | −1.41 to 8.59 kg |
| Ø 7.5 m | 4.43–14.43 kg | −14.26 to −4.26 kg |

So Option A needs a compact inflation architecture (for example high-pressure COPV storage, or a chemical gas generator as conops Phase 5 lists) whose mass is at most 21.33 kg, **22.0%** of the Flagship-scaled 96.87 kg CBE, and only on Ø 6.6 m with helium booked elsewhere. On Ø 7.5 m the line cannot hold envelope + helium at all. **Caveat:** if a Flagship-ratio system is required, the entry stack becomes ~259.61–309.61 kg (Ø 6.6 m, CBE, with helium), and Option A does not close. No compact inflation-system mass is claimed here.

**Heatshield.** 50–60 kg is 25.0–40.0% of 150–200 kg, above the Flagship TPS share of 16.4% [E4]; record the shallow-corridor basis (lower peak dynamic pressure) for MASS-3.

**Power.** Keep 10.5 W average (0.875 Wh for 300 s) and add a peak actuator/pyro allowance as TBR.

## 4. Option B: recommended balanced heritage-aligned baseline (reconciled entry stack + dedicated jettisonable inflation system)

**Entry.** EFPA −12° to −15°, between the Flagship range and the shallow end of heritage. Entry stack reconciled to **259.61–309.61 kg** (Ø 6.6 m) or **310.84–360.84 kg** (Ø 7.5 m), same heatshield Ø 1.2–2.0 m:

| Stack | β | Peak g at −12° | Peak g at −15° | Peak stagnation dynamic pressure, −12° to −15° | Heating index, −12° to −15° |
|---|---|---|---|---|---|
| Ø 6.6 m envelope, 259.61–309.61 kg | 78.7–256.5 kg/m² | 92.6–101.4 | 118.1–129.4 | 78.3–297.0 kPa | 2.716e10–5.402e10 |
| Ø 7.5 m envelope, 310.84–360.84 kg | 94.2–299.7 kg/m² | 91.5–100.1 | 116.3–127.9 | 92.5–341.6 kPa | 2.957e10–5.797e10 |

The heavier stack lowers peak g slightly versus the 150–200 kg stack (96.0–104.8 g at −12°, 122.3–133.9 g at −15°) but raises peak dynamic pressure. Proposed EDI-2 bound: peak ≤ ~130 g.

**Decelerator and window.** Subsonic parachute, descent **10–15 m/s** at 56 km release, 300 s fill, ending at **53.23–51.99 km**, **3.23–1.99 km** above the 50 km floor. Dynamic pressure on the deploying envelope 40.9–92.1 Pa.

| Stack | Descent mass | Cd·A at 10 m/s | Ø at Cd 0.75 / 0.5 | Cd·A at 15 m/s | Ø at Cd 0.75 / 0.5 |
|---|---|---|---|---|---|
| Ø 6.6 m envelope | 199.61–259.61 kg | 42.5–55.3 m² | 8.49–9.68 / 10.40–11.86 m | 18.9–24.6 m² | 5.66–6.46 / 6.93–7.91 m |
| Ø 7.5 m envelope | 250.84–310.84 kg | 53.4–66.2 m² | 9.52–10.60 / 11.66–12.98 m | 23.7–29.4 m² | 6.35–7.07 / 7.77–8.65 m |

**Inflation system and mass (MASS-4, MASS-2).** Add a dedicated jettisonable inflation-system line (tanks, manifold, valves, regulators, structure), jettisoned with the parachute after inflation as in the Flagship design [E4], and a helium line:

| Line | Ø 6.6 m | Ø 7.5 m |
|---|---|---|
| Baseline entry_probe + helium | 162.74–212.74 kg | 168.69–218.69 kg |
| Jettisonable inflation system, CBE | 96.87 kg | 142.15 kg |
| **Reconciled entry stack** | **259.61–309.61 kg** | **310.84–360.84 kg** |
| Same, with contingency on the inflation system | 288.25–338.25 kg | 352.87–402.87 kg |
| Within 400 kg wet: left for kick stage + propellant (CBE) | 90.39–140.39 kg | 39.16–89.16 kg |

Because the inflation system is jettisoned, it changes the entry and departure mass (D4) but not the floating mass, provided the jettison is reliable.

**Heatshield.** 50–60 kg is **16.1–23.1%** of the Ø 6.6 m stack and **13.9–19.3%** of the Ø 7.5 m stack, close to the Flagship TPS share of 16.4% [E4]. Record that as the MASS-3 basis, to be confirmed by the entry-corridor study.

**Power.** Keep 10.5 W average and add a peak pyro/valve actuation allowance on top of it (TBR; energy stays ≤ 4.375 Wh over 25 min, ≤ 1.09% of 400 Wh).

## 5. Option C: conservative low-g / slow-fill Flagship-like margin baseline

**Entry.** Shallowest safe corridor, EFPA −8.5° to −12°. Entry stack **288.25–338.25 kg** (Ø 6.6 m) or **352.87–402.87 kg** (Ø 7.5 m):

| Stack | β | Peak g at −8.5° | Peak g at −12° | Peak stagnation dynamic pressure, −8.5° to −12° | Heating index, −8.5° to −12° |
|---|---|---|---|---|---|
| Ø 6.6 m envelope, 288.25–338.25 kg | 87.4–280.6 kg/m² | 58.6–64.5 | 91.9–100.6 | 55.3–252.9 kPa | 2.286e10–4.975e10 |
| Ø 7.5 m envelope, 352.87–402.87 kg | 107.0–335.0 kg/m² | 57.6–63.7 | 90.4–99.3 | 66.8–297.0 kPa | 2.518e10–5.401e10 |

Proposed EDI-2 bound: peak ≤ ~105 g.

**Decelerator and window.** Flagship-like slow descent **5–8 m/s** at 56 km release [E4], 300 s fill, drop **1.438–2.247 km**, ending at **54.56–53.75 km**, **4.56–3.75 km** above 50 km. Dynamic pressure on the deploying envelope 10.2–26.2 Pa.

| Stack | Descent mass | Cd·A at 5 m/s | Ø at Cd 0.75 / 0.5 | Cd·A at 8 m/s | Ø at Cd 0.75 / 0.5 |
|---|---|---|---|---|---|
| Ø 6.6 m envelope | 228.25–288.25 kg | 194.3–245.4 m² | 18.16–20.41 / 22.24–25.00 m | 75.9–95.9 m² | 11.35–12.76 / 13.90–15.62 m |
| Ø 7.5 m envelope | 292.87–352.87 kg | 249.3–300.4 m² | 20.57–22.58 / 25.20–27.66 m | 97.4–117.3 m² | 12.86–14.11 / 15.75–17.29 m |

The 5 m/s parachute is much larger than the heatshield and must be packed, deployed, and jettisoned reliably.

**Inflation system and mass.** Full Flagship-ratio inflation system with contingency, jettisoned: **125.51 kg** (Ø 6.6 m) or **184.17 kg** (Ø 7.5 m).

| Line | Ø 6.6 m | Ø 7.5 m |
|---|---|---|
| Baseline entry_probe + helium | 162.74–212.74 kg | 168.69–218.69 kg |
| Jettisonable inflation system, with contingency | 125.51 kg | 184.17 kg |
| **Entry stack** | **288.25–338.25 kg** | **352.87–402.87 kg** |
| Within 400 kg wet: left for kick stage + propellant | 61.75–111.75 kg | −2.87 to 47.13 kg |

**Launch / rideshare trade-off.** The baseline kick / transfer stage is 330–380 kg wet, so none of B or C fits with it inside 400 kg; C on Ø 7.5 m leaves the least room: at the top of its band the entry stack alone is 402.87 kg, above the 400 kg wet cap before any kick stage. Closing C needs a rideshare that delivers the stack to Venus arrival (moving the departure burn to the launcher, as D4 #69 Option A discusses) or a higher wet-mass cap (#69 Option B). Slot availability and cost are not assessed here.

**Heatshield.** 50–60 kg is **14.8–20.8%** (Ø 6.6 m) and **12.4–17.0%** (Ø 7.5 m) of the entry stack; record the shallow-corridor basis for MASS-3.

**Power.** Keep 10.5 W average; add peak pyro/valve allowance (TBR).

## 6. Comparison

| | Baseline | **A: constrained corridor, keep 150–200 kg** | **B: reconciled stack + jettisonable inflation system** | **C: low-g / slow-fill Flagship-like** |
|---|---|---|---|---|
| EFPA (TRAJ-8) | not stated | −8.5° to −12° | −12° to −15° | −8.5° to −12° |
| Peak g (EDI-2) | TBD | 61.3–104.8 | 92.6–101.4 (−12°) to 118.1–129.4 (−15°), Ø 6.6 m | 58.6–64.5 (−8.5°) to 91.9–100.6 (−12°), Ø 6.6 m |
| Peak stagnation dynamic pressure | TBD | 30.1–158.5 kPa | 78.3–297.0 kPa (Ø 6.6 m) | 55.3–252.9 kPa (Ø 6.6 m) |
| Decelerator (EDI-7) | parachute or aero-only, TBD | parachute, 15–20 m/s at 56 km; Cd·A 4.8–14.2 m² | parachute, 10–15 m/s; Cd·A 18.9–55.3 m² (Ø 6.6 m) | parachute, 5–8 m/s; Cd·A 75.9–245.4 m² (Ø 6.6 m) |
| End of 300 s fill from 56 km (EDI-3) | inflate near 50–60 km | 51.99–50.83 km | 53.23–51.99 km | 54.56–53.75 km |
| Margin above 50 km | — | 1.99–0.83 km | 3.23–1.99 km | 4.56–3.75 km |
| Inflation system (MASS-4) | inside 35–45 kg balloon + inflation | compact, ≤ 21.33 kg available (Ø 6.6 m, helium outside line) | 96.87 kg CBE (Ø 6.6 m) / 142.15 kg CBE (Ø 7.5 m), jettisoned | 125.51 kg (Ø 6.6 m) / 184.17 kg (Ø 7.5 m), jettisoned |
| Entry stack (MASS-2) | 150–200 kg | 150–200 kg | 259.61–309.61 kg / 310.84–360.84 kg | 288.25–338.25 kg / 352.87–402.87 kg |
| Heatshield share (MASS-3) | 25.0–40.0% | 25.0–40.0% | 16.1–23.1% / 13.9–19.3% | 14.8–20.8% / 12.4–17.0% |
| Left for kick stage within 400 kg | 200–250 kg | 200–250 kg | 90.39–140.39 kg / 39.16–89.16 kg | 61.75–111.75 kg / −2.87 to 47.13 kg |
| Entry + inflate power | 10.5 W average | 10.5 W + peak allowance TBR | 10.5 W + peak allowance TBR | 10.5 W + peak allowance TBR |
| Main dependency | — | compact inflation system exists; tight corridor; thin window margin | reconciled stack and departure mass accepted by D4 | launcher-delivered arrival or higher wet-mass cap; large parachute |

## 7. Cross-coupling: D7 to D4, D5, and D6

| D7 option | D4 mass budget (#68/#69) | D5 power budget (#71/#72) | D6 envelope (#73) |
|---|---|---|---|
| **A** | Keeps entry_probe 150–200 kg, so #69 departure-burn results stand only if the compact inflation system fits; otherwise A collapses toward B | No change to float energy; entry + inflate stays ≤ 4.375 Wh | Needs the light end of the envelope mass; on Ø 7.5 m the 35–45 kg line cannot hold the 30.57 kg laminate + 18.69 kg helium |
| **B** | Entry stack 259.61–309.61 kg (Ø 6.6 m) or 310.84–360.84 kg (Ø 7.5 m) must be carried to arrival; jettisoned inflation system does not change floating mass if jettison succeeds. Pairs naturally with #69 ~Ø 7.5 m only if departure is launcher-delivered | Peak pyro/valve loads added to the 10.5 W entry + inflate mode; battery energy unaffected | Envelope choice sets helium (12.74 / 18.69 kg) and so the inflation-system mass |
| **C** | Entry stack 288.25–338.25 kg / 352.87–402.87 kg; conflicts with keeping the 330–380 kg kick stage inside 400 kg; needs #69 Option A (launcher delivery) or B (higher cap) | Same as B | Same as B; Ø 7.5 m raises the inflation system to 184.17 kg with contingency |

Comms (PR #66/#67): no option here changes the comms loads; the relay remains a separate vehicle.

## 8. Proposed baseline deltas (reference only; JSON and docs untouched)

| # | Field | Baseline | Option A | Option B | Option C |
|---|---|---|---|---|---|
| 1 | TRAJ-8 EFPA | ~10.7 km/s, no EFPA | −8.5° to −12° | −12° to −15° | −8.5° to −12° |
| 2 | EDI-2 peak load / heating | TBD % | peak ≤ ~105 g; record peak dynamic pressure and relative heating index | peak ≤ ~130 g; same records | peak ≤ ~105 g; same records |
| 3 | EDI-7 decelerator | parachute or aero-only, TBD | parachute, 15–20 m/s at 56 km | parachute, 10–15 m/s at 56 km | parachute, 5–8 m/s at 56 km |
| 4 | EDI-3 deploy altitude | inflate near 50–60 km | release ~56 km, 300 s fill, end ≥ 50.83 km | release ~56 km, 300 s fill, end ≥ 51.99 km | release ~56 km, 300 s fill, end ≥ 53.75 km |
| 5 | MASS-4 balloon + inflation | 35–45 kg | split envelope / helium / compact inflation system | split envelope / helium / jettisonable inflation system 96.87 kg CBE (Ø 6.6 m) or 142.15 kg CBE (Ø 7.5 m) | split envelope / helium / jettisonable inflation system 125.51 kg (Ø 6.6 m) or 184.17 kg (Ø 7.5 m) |
| 6 | MASS-2 entry dry stack | 150–200 kg | 150–200 kg, conditional on compact inflation | 259.61–309.61 kg (Ø 6.6 m); 310.84–360.84 kg (Ø 7.5 m) | 288.25–338.25 kg (Ø 6.6 m); 352.87–402.87 kg (Ø 7.5 m) |
| 7 | MASS-3 heatshield | 50–60 kg, TBR | 25.0–40.0% of stack; shallow-corridor basis | 16.1–23.1% / 13.9–19.3% of reconciled stack | 14.8–20.8% / 12.4–17.0% of stack |
| 8 | entry + inflate power | 10.5 W average | add peak actuator/pyro allowance, TBR | add peak pyro/valve allowance, TBR | add peak pyro/valve allowance, TBR |

## 9. Recommendation (agent view, not a decision)

Option B resolves every PR #74 open item with heritage-like descent speeds and margins, and books the inflation system explicitly, but it moves the entry stack to ~260–310 kg (Ø 6.6 m) and so forces D4 to settle how the stack reaches Venus. Option A keeps the 150–200 kg stack only if an inflation system several times lighter than the Flagship scaling exists, and it accepts a tight corridor and a thin inflation-window margin; it should be kept only if a compact inflation concept is demonstrated. Option C gives the largest margins on loads and inflation altitude, at the cost of the largest entry stack and the least room for a kick stage inside 400 kg. The choice depends on D4 (departure and wet-mass cap) and on whether a compact inflation system can be shown to fit.

## 10. Self-audit checklist

- [x] §1 lists **6** primary sources [E1]–[E6], the same six as PR #74; all 6 URLs re-checked: HTTP 200 on 2026-12-18.
- [x] Baseline peak g, altitudes, dynamic pressures, descent losses, helium masses, and Flagship scaling reproduce PR #74.
- [x] Entry stacks = 150–200 kg + helium at 55 km + inflation system; descent mass = entry stack − 50–60 kg heatshield.
- [x] End altitudes and margins are independent of mass; Cd·A = 2·m·g/(ρ·v²) at 56 km; diameters from Cd·A at Cd 0.75 and 0.5.
- [x] Heating index = √ρ·V³ at its peak along the trajectory; relative only, no absolute heat flux claimed.
- [x] Heatshield shares = 50 kg / top of stack to 60 kg / bottom of stack.
- [x] Range endpoints ordered low → high consistently.

## 11. Verification

- All arithmetic above was recomputed in Python from `mass-budget.json`, the VIRA table [E1], and the PR #74 (`016a0da`) inputs and integration code.
- `cd site && pnpm run ci` (validate:content, check:mass, check:power, typecheck, lint, build): see PR.
- Files changed: `research/notes/2026-12-18-edl-inflation-v1-options.md` only. No `site/content/data/*.json`, `docs/`, or protected path is touched.
