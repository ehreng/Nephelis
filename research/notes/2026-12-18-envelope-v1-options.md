# Envelope v1: corrective baseline options (A / B / C) for thermal swing, superpressure, film stress, helium permeation, and laminate mass

**Date:** 2026-12-18
**Author:** Grok (agent). Proposal only; the founder picks, and the founder merges.
**Builds on:** the envelope audit in PR #73 (research/notes/2026-12-18-envelope-thermal-superpressure-audit.md, branch grok/envelope-thermal-superpressure-audit, head 10e0c4b), using its VIRA states, FEP stress and permeation results, and heritage laminate areal densities.
**Scope:** decision options for the super-pressure envelope in site/content/data/specs.json (probe block), site/content/data/mass-budget.json (balloon + inflation 35–45 kg, Ø 6.6 m / 150 m³), site/content/data/risks.json (R-01), docs/requirements-baseline-v0.9.md (FLT-3, FLT-6, FLT-8, THM-1), docs/conops-v0.9.md §2, and docs/gate0-film-rfq.md. Coupling to D4 mass budget (PR #68/#69), D5 power budget (PR #71/#72), D7 entry, descent, and inflation (PR #74/#75), and the Gate 2 ground-float BOM (PR #65).
**Status:** Options note and independent architecture/baseline proposal only. **No baseline JSON or doc changed in this PR.** No film vendor, laminate supplier, or envelope manufacturer is selected; no flight heritage is claimed for AETHER; no NASA affiliation. The founder decides and merges. This file is deliberately the only change, so it cannot conflict with PR #73 or any other open PR.

Every number below was recomputed in Python from the baseline JSON on main, the VIRA table [E1], and the PR #73 source constants.

## 0. Executive summary

- PR #73 found that the specs.json environment labels do not match 55 km, that a monolayer FEP envelope at Ø 6.6 m yields at **184.7 Pa** (1 mil) or **369.5 Pa** (2 mil) of superpressure and loses **16.13%/day** or **8.06%/day** of its helium, that 1 K of gas heating is **175.8 Pa**, and that the heritage 173 g/m² laminate weighs **23.67 kg** on Ø 6.6 m and **30.57 kg** on Ø 7.5 m. None of the baseline documents assigns a structural layer, a barrier layer, a flight superpressure, or a numeric leak limit.
- **Option A, minimum-mass / short-duration compact baseline (keep Ø 6.6 m / 150.53 m³):** 173 g/m² heritage-class laminate, envelope **23.67 kg** + helium **12.74 kg** = **36.41 kg** floating envelope + gas. The 35–45 kg balloon + inflation line leaves **11.33–21.33 kg** for inflation hardware if helium is booked outside the line and **−1.41 to 8.59 kg** if helium is inside it, so inflation hardware must be booked separately (D7, #75). Pressure-relief valve (PRV) cap **1,500–2,500 Pa**, equal to **8.53–14.22 K** of gas heating from zero superpressure. Gondola + avionics remainder **102.18 kg** at neutral buoyancy and **70.20 kg** at ≥30% margin; the 65–90 kg gondola + avionics band gives a 55 km margin of **9.6–36.7%**. Aimed at **14–30 day** missions.
- **Option B, recommended balanced baseline (Ø 7.5 m / 220.89 m³, 173 g/m² laminate):** envelope **30.57 kg** + helium **18.69 kg** = **49.26 kg**. Gross displaced mass rises by **64.78 kg** versus Ø 6.6 m; after the heavier envelope and helium, the neutral-buoyancy remainder rises by **51.93 kg** (102.18 → **154.11 kg**) and the ≥30%-margin remainder by **36.98 kg** (70.20 → **107.18 kg**). Operating superpressure **2,500–3,000 Pa** (VEGA-class), proof at **3,500 Pa**, burst design load **9,000 Pa** at the heritage safety margin of 3. Gondola + avionics band gives **46.0–78.0%** margin at 55 km. Aimed at **30–60 day** missions. Pairs with the D7 Option B entry stack of **310.84–360.84 kg** CBE on Ø 7.5 m.
- **Option C, conservative long-duration / high-margin heavy-shell baseline (Ø 8.0 m / 268.08 m³, VEGA-like ~300 g/m²):** envelope **60.32 kg** + helium **22.69 kg** = **83.00 kg**. Operating superpressure **≤1,500 Pa** (≤ **8.53 K** from zero), proof **2,500 Pa**, burst design load **4,500 Pa** at margin 3. Gondola + avionics band gives **42.7–66.8%** margin at 55 km, close to B. The same ~300 g/m² shell on Ø 7.5 m gives only **25.8–48.8%**. Entry stack with a contingency-scaled inflation system **396.21–446.21 kg**, leaving **−46.21 to 3.79 kg** inside 400 kg, so C needs the rideshare / launcher-delivered arrival or higher wet-mass cap discussed in D7 Option C (#75). Aimed at **60–90 day** missions.
- **Helium retention is the open item for every option.** No cited source gives a measured helium permeation for a multilayer Venus laminate. The only flown bound, VEGA's <0.5% over ~46.5 h (<0.259%/day), would consume a 1,500 Pa night margin in **10.8 days**, a 2,500 Pa margin in **17.8 days**, and a 3,000 Pa margin in **21.2 days**. Holding the night margin for 30 / 60 / 90 days needs leakage ≤ **0.0927 / 0.0464 / 0.0309%/day** at 1,500 Pa, ≤ **0.1531 / 0.0766 / 0.0511%/day** at 2,500 Pa, and ≤ **0.1829 / 0.0915 / 0.0610%/day** at 3,000 Pa. A laminate permeation / leak test is therefore a gate item for A, B, and C.
- **Gate 2 (#65):** monolayer FEP with the ≤500 Pa superpressure cap stays valid **only** for the cheap Gate 2 Earth ground-float bench / tether test. It is not a Venus flight envelope in any option.

## 1. Sources (same ten primary sources as PR #73; all returned HTTP 200 again on 2026-12-18)

| Ref | Source | Date | What was taken |
|-----|--------|------|----------------|
| [E1] | Seiff et al., The Venus International Reference Atmosphere (VIRA), low-latitude table (0–30°), mirror: https://dennou-k.gfd-dennou.org/library/dcrtm/related-data/Venus/VIRA1.txt | 1985/86 | Temperature, pressure, density at 50–60 km |
| [E2] | NASA NSSDC, Venus Fact Sheet. https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html | Accessed 2026-12-18 | Solar irradiance 2601.3 W/m²; Bond albedo 0.77 |
| [E3] | Chemours, Teflon FEP Fluoropolymer Film Properties Bulletin (C-10597, 4/25). https://www.teflon.com/en/-/media/files/teflon/teflon-fep-film-properties-bulletin.pdf | April 2025 | Density 2150 kg/m³; yield 12 MPa; break 21 MPa; solar transmission 96%; continuous service −240 to 205 °C |
| [E4] | Scholes & Ghosh, Review of Membranes for Helium Separation and Purification, Membranes 7(1):9. https://www.mdpi.com/2077-0375/7/1/9 | 2017 | Teflon FEP helium permeability 62 Barrer |
| [E5] | Sagdeev et al., An Overview of the Soviet Vega Balloon Experiment and Studies of the Atmosphere of Venus, NASA TM-88516. https://ntrs.nasa.gov/api/citations/19870009888/downloads/19870009888.pdf | May 1986 | Teflon-fiber shell coated with Teflon film; ~28–30 mbar excess pressure; each balloon lost <0.5% of its helium over its ~46.5 h flight |
| [E6] | Sagdeev, Russian Venus Missions (VEXAG Comparative Climatology presentation). https://www.lpi.usra.edu/vexag/meetings/ComparativeClimatology/presentations/05_Roald_Sagdeev_Russian_Venus_Missions.pdf | 2013 | VEGA deployed mass 21.5 kg = 12.5 kg balloon + tether, 6.9 kg gondola, 2.1 kg helium |
| [E7] | NASA Tech Briefs, Balloon for Long-Duration, High-Altitude Flight at Venus (NPO-43852). https://ntrs.nasa.gov/api/citations/20090041268/downloads/20090041268.pdf | April 2007 | Multilayer shell: outer PTFE (acid), aluminum (reflect sunlight), aluminized PET (resists helium permeation), aromatic polyester fabric (strength) |
| [E8] | Venus Science and Technology Definition Team, Venus Flagship Mission Study Report (draft), §4.5.4. https://www.lpi.usra.edu/vexag/documents/reports/Venus-STDT-Report-0409.pdf | Draft 2009-04-03 | Laminate: 25 µm Teflon outer, 30 nm aluminum, 25 µm metalized Mylar for helium retention, Vectran fabric, urethane coat; **173 g/m²**; "structural safety margin of 3"; helium inflation system 98.1 kg CBE (127.1 kg with contingency) for 12.9 kg helium |
| [E9] | Dorrington, Venus Aerial Platform Options Reconsidered (IPPW). https://websites.isae-supaero.fr/IMG/pdf/69-ippw9-venus_dorrington.pdf | ~2012 | Helium temperature response to midday solar heating not yet accurately modeled |
| [E10] | Hall, Venus Balloons For High Altitude (VEXAG STIM). https://www.lpi.usra.edu/vexag/meetings/STIM/presentations/Hall_Venus%20balloons%20for%20high%20altitude%2024January2013%20final.pdf | 2013-01-24 | VEGA material ~300 g/m²; superpressure balloon is constant volume and changes pressure when heated |

Internal references: PR #73 envelope audit (10e0c4b); PR #65 Gate 2 ground-float BOM (≤500 Pa first-run cap on Ø 1.2 m monolayer film); PR #68/#69 mass-budget audit and options (D4; floating hardware 100–135 kg = balloon 35–45 + gondola 40–55 + avionics 25–35 kg; ≥30% margin at 55 km; ~Ø 7.5 m); PR #71/#72 power-budget audit and options (D5; 550–600 Wh battery, +0.79 to +1.33 kg cells); PR #74/#75 entry, descent, and inflation audit and options (D7).

No new URL is cited. Constants as in PR #73: 1 atm = 101,325 Pa; 1 mil = 25.4 µm; R = 8.314462618 J/(mol·K); M(He) = 4.0026 g/mol; STP molar volume 22.414 L/mol; 1 Barrer = 10⁻¹⁰ cm³(STP)·cm/(cm²·s·cmHg).

## 2. Anchored inputs (PR #73 at 10e0c4b)

**VIRA states [E1].**

| Altitude | VIRA T | VIRA P | VIRA ρ |
|---------:|-------:|-------:|-------:|
| 50 km | 77.35 °C (350.5 K) | 1.0660 bar | 1.5940 kg/m³ |
| 55 km | **29.15 °C (302.3 K)** | **0.5314 bar** | 0.9207 kg/m³ |
| 60 km | −10.35 °C (262.8 K) | 0.2357 bar | 0.4694 kg/m³ |

**Geometry, displacement, helium, and envelope mass at 55 km** (helium at zero superpressure):

| Envelope | Volume | Area | Displaced mass | Helium | 173 g/m² envelope [E8] | ~300 g/m² envelope [E10] |
|---|---|---|---|---|---|---|
| Ø 6.6 m | 150.53 m³ | 136.85 m² | 138.60 kg | 12.74 kg | 23.67 kg | 41.05 kg |
| Ø 7.5 m | 220.89 m³ | 176.71 m² | 203.38 kg | 18.69 kg | 30.57 kg | 53.01 kg |
| Ø 8.0 m | 268.08 m³ | 201.06 m² | 246.82 kg | 22.69 kg | 34.78 kg | 60.32 kg |

Helium mass at the same volume and zero superpressure ranges from 22.04 / 32.34 / 39.25 kg at 50 km to 6.50 / 9.54 / 11.57 kg at 60 km (Ø 6.6 / 7.5 / 8.0 m). Filling to superpressure adds little: +0.36 kg (Ø 6.6 m) or +0.53 kg (Ø 7.5 m) at 1,500 Pa, and +0.60 kg or +0.88 kg at 2,500 Pa. Areas exclude gore overlaps, seams, tapes, and end fittings, as in PR #73.

**Monolayer FEP limits at Ø 6.6 m (PR #73):** 1 mil yields at 184.7 Pa and breaks at 323.3 Pa; 2 mil yields at 369.5 Pa and breaks at 646.5 Pa. At a VEGA-class 3,000 Pa the stress is 194.88 MPa (1 mil) or 97.44 MPa (2 mil), 9.28× or 4.64× the 21 MPa break stress.

**Thermal.** At constant volume and gas amount, 1 K of gas-temperature change is **175.8 Pa** at 55 km (304.1 Pa/K at 50 km, 89.7 Pa/K at 60 km). The day-night gas-temperature swing at 55 km is not established [E9].

**Monolayer FEP helium loss** (62 Barrer [E4], diffusion only, continuous exponential decay):

| Case | Loss rate | 14 d | 30 d | 60 d | 90 d |
|---|---|---|---|---|---|
| Ø 6.6 m, 1 mil | **16.13%/day** | 89.54% | 99.21% | 99.99% | ~100.00% |
| Ø 6.6 m, 2 mil | **8.06%/day** | 67.66% | 91.10% | 99.21% | 99.93% |
| Ø 7.5 m, 1 mil | 14.19%/day | 86.29% | 98.58% | 99.98% | ~100.00% |
| Ø 7.5 m, 2 mil | 7.10%/day | 62.97% | 88.10% | 98.58% | 99.83% |
| Ø 8.0 m, 1 mil | 13.30%/day | 84.47% | 98.15% | 99.97% | ~100.00% |
| Ø 8.0 m, 2 mil | 6.65%/day | 60.60% | 86.41% | 98.15% | 99.75% |
| VEGA flown shell, upper bound [E5] | <0.259%/day | <3.56% | <7.47% | <14.38% | <20.77% |

**Retention rule used below.** A super-pressure balloon stops being super-pressured at night once helium loss reaches the night superpressure margin, SP / (P₅₅ + SP) of the fill. Loss of that margin, not total helium, sets the FLT-8 limit (PR #73 decision 3).

| Night superpressure | Share of fill | Gas heating from zero | VEGA-bound time to consume margin | Max leak to hold margin 14 d | 30 d | 60 d | 90 d |
|---|---|---|---|---|---|---|---|
| 500 Pa (Gate 2 cap) | 0.932% | 2.84 K | 3.6 d | 0.0669%/day | 0.0312%/day | 0.0156%/day | 0.0104%/day |
| 1,500 Pa | 2.745% | 8.53 K | 10.8 d | 0.1986%/day | 0.0927%/day | 0.0464%/day | 0.0309%/day |
| 2,500 Pa | 4.493% | 14.22 K | 17.8 d | 0.3278%/day | 0.1531%/day | 0.0766%/day | 0.0511%/day |
| 3,000 Pa | 5.344% | 17.07 K | 21.2 d | 0.3915%/day | 0.1829%/day | 0.0915%/day | 0.0610%/day |
| 3,500 Pa | 6.179% | 19.91 K | 24.7 d | 0.4546%/day | 0.2124%/day | 0.1063%/day | 0.0708%/day |

For comparison, monolayer FEP at Ø 6.6 m would consume a 3,000 Pa margin in 8.17 h (1 mil) or 16.35 h (2 mil), if it could hold that pressure at all.

**Buoyancy bookkeeping.** Margin at 55 km = displaced / total floating − 1, with helium counted in the floating mass, as in PR #68/#69. The #69 floating-hardware band of 100–135 kg is balloon 35–45 + gondola 40–55 + avionics 25–35 kg, so the non-envelope floating hardware (gondola + avionics) is **65–90 kg**. The inflation system is jettisoned after inflation in the Flagship design [E8] and is not part of the floating mass.

## 3. Option A: minimum-mass / short-duration compact Ø 6.6 m heritage-laminate baseline

**Envelope.** Keep Ø 6.6 m / 150.53 m³. Replace monolayer FEP with a heritage-class laminate that separates the functions: fluoropolymer outer layer for acid, aluminum reflective layer, metalized film helium barrier, and structural fabric [E7, E8], at the Flagship areal density of 173 g/m² [E8]. Envelope **23.67 kg**; helium **12.74 kg**; floating envelope + gas **36.41 kg**.

**MASS-4 reconciliation.** The 35–45 kg balloon + inflation line against this envelope:

| Bookkeeping | Left for inflation hardware |
|---|---|
| Helium booked outside the 35–45 kg line | **11.33–21.33 kg** |
| Helium booked inside the 35–45 kg line | **−1.41 to 8.59 kg** |

Both match D7 #75 Option A. The Flagship-scaled inflation system for Ø 6.6 m is 96.87 kg CBE (125.51 kg with contingency), so even the best case, 21.33 kg, is 22.0% of 96.87 kg. Option A therefore requires inflation hardware to be booked as its own line, and it closes inside the 150–200 kg entry stack only with a compact inflation system (D7 #75 Option A).

**Superpressure and thermal.** PRV relief cap **1,500–2,500 Pa**. From zero night superpressure, the cap corresponds to **8.53–14.22 K** of gas heating; with a 500 Pa night floor, the band to a 2,500 Pa cap is 2,000 Pa = **11.38 K**. Membrane load N = ΔP·r / 2:

| Superpressure | N, Ø 6.6 m | Equivalent stress if 1 mil FEP carried it | If 2 mil FEP carried it |
|---|---|---|---|
| 1,500 Pa | 2,475 N/m | 97.44 MPa (4.64× break) | 48.72 MPa (2.32× break) |
| 2,500 Pa | 4,125 N/m | 162.40 MPa (7.73× break) | 81.20 MPa (3.87× break) |

The load must be carried by the structural fabric ply. No fabric strength or stiffness data are cited in PR #73 or here, so no laminate safety factor is computed; the structural ply, seams, and fittings must be proof-tested to the chosen cap.

**Helium retention (14–30 d).** At a 1,500 Pa night margin the VEGA-bound leak consumes the margin in 10.8 d, short of 14 d; at 2,500 Pa it lasts 17.8 d. Holding the margin needs ≤ **0.1986%/day** (1,500 Pa) or ≤ **0.3278%/day** (2,500 Pa) for 14 d, and ≤ **0.0927%/day** or ≤ **0.1531%/day** for 30 d. A 14-day mission at a 2,500 Pa night margin is the only A case that the VEGA upper bound itself satisfies.

**Buoyancy.** Displaced 138.60 kg. Remainder for gondola + avionics + misc: **102.18 kg** at neutral buoyancy, **70.20 kg** at ≥30% margin. With 65–90 kg gondola + avionics, total floating mass is 101.41–126.41 kg, margin **36.7% to 9.6%**, equilibrium altitude 57.50–55.78 km. The top of the band misses the ≥30% early-margin target of D4.

**Best for:** the lowest envelope mass and a short (14–30 day) mission, if a compact inflation system and a measured laminate leak rate are both demonstrated.

## 4. Option B: recommended balanced Ø 7.5 m heritage-laminate superpressure baseline

**Envelope.** Ø 7.5 m / 220.89 m³, the D4 #69 Options A/B diameter, same 173 g/m² heritage-class laminate [E8]. Envelope **30.57 kg**; helium **18.69 kg**; floating envelope + gas **49.26 kg**. The 35–45 kg line cannot hold this: envelope + helium exceeds 45 kg by 4.26 kg, and with helium booked outside the line only 4.43–14.43 kg is left for inflation hardware. MASS-4 must be split into envelope, helium, and inflation-system lines.

**Lift gained versus Option A.**

| Quantity at 55 km | Ø 6.6 m (A) | Ø 7.5 m (B) | Gain |
|---|---|---|---|
| Gross displaced mass | 138.60 kg | 203.38 kg | **+64.78 kg** |
| Envelope + helium (173 g/m²) | 36.41 kg | 49.26 kg | +12.85 kg |
| Remainder at neutral buoyancy | 102.18 kg | 154.11 kg | **+51.93 kg** |
| Remainder at ≥30% margin | 70.20 kg | 107.18 kg | **+36.98 kg** |

The +51.93 kg neutral-buoyancy gain is far larger than the D5 battery growth (#72: +0.79 to +1.33 kg of cells for 550–600 Wh) and leaves room for D4/D6 structural, seam, and margin growth.

**Superpressure and thermal.** Operating superpressure **2,500–3,000 Pa**, the VEGA-class range of ~28–30 mbar [E5]; proof pressure **3,500 Pa**; burst design load **9,000 Pa**, i.e. 3,000 Pa × the structural safety margin of 3 cited by the Flagship study [E8]. From zero night superpressure, 2,500–3,000 Pa corresponds to **14.22–17.07 K** of gas heating; with a 500 Pa night floor, the band to 3,000 Pa is **14.22 K**.

| Superpressure | N, Ø 7.5 m | Equivalent stress if 1 mil FEP carried it | If 2 mil FEP carried it |
|---|---|---|---|
| 2,500 Pa | 4,687.5 N/m | 184.55 MPa (8.79× break) | 92.27 MPa (4.39× break) |
| 3,000 Pa | 5,625 N/m | 221.46 MPa (10.55× break) | 110.73 MPa (5.27× break) |
| 3,500 Pa (proof) | 6,562.5 N/m | 258.37 MPa | 129.18 MPa |
| 9,000 Pa (burst design load) | 16,875 N/m | 664.37 MPa | 332.19 MPa |

As in A, the structural fabric (Vectran-class in the heritage laminate [E8]) carries the load, and no fabric strength is cited, so the proof and burst values are test requirements, not computed margins.

**Helium retention (30–60 d).** At a 3,000 Pa night margin the VEGA-bound leak consumes the margin in 21.2 d. Holding it for 30 / 60 days needs ≤ **0.1829 / 0.0915%/day**, 88× / 176× below the Ø 6.6 m 1 mil FEP rate. The heritage laminates include a dedicated barrier ("metalized Mylar film for helium gas retention" [E8]), but no measured rate is published in the cited sources.

**Buoyancy.** Displaced 203.38 kg. With 65–90 kg gondola + avionics, total floating mass is 114.26–139.26 kg, margin **78.0% to 46.0%**, equilibrium altitude 59.35–57.98 km, inside the 50–60 km band. Holding exactly 55 km would need ~154.11 kg of gondola + avionics + ballast at neutral buoyancy.

**D7 coupling.** On Ø 7.5 m, D7 #75 Option B books a jettisonable inflation system of 142.15 kg CBE and an entry stack of **310.84–360.84 kg** including helium; D7 Option C books 184.17 kg with contingency and **352.87–402.87 kg**.

**Best for:** the baseline 30–60 day mission with D5 battery upgrades and D4 margin, at the cost of a larger envelope and the D4 departure question that comes with the heavier D7 entry stack.

## 5. Option C: conservative long-duration / high-margin heavy-shell superpressure baseline

**Envelope.** VEGA-like ~300 g/m² shell [E10] (VEGA shell plus junctions, 12.5 kg over 36.32 m², is ~344 g/m² [E5]), on **Ø 8.0 m** / 268.08 m³. Envelope **60.32 kg**; helium **22.69 kg**; floating envelope + gas **83.00 kg**. The same shell on Ø 7.5 m is 53.01 kg + 18.69 kg = 71.71 kg and is carried as the C sensitivity below. The 35–45 kg line is exceeded by the envelope alone: by 8.01–18.01 kg on Ø 7.5 m and 15.32–25.32 kg on Ø 8.0 m.

**Superpressure and thermal.** Low-superpressure relief architecture: operating superpressure **≤1,500 Pa**, proof **2,500 Pa**, burst design load **4,500 Pa** (1,500 Pa × margin 3 [E8]). The lower operating pressure cuts membrane load and leaves a high structural margin on the heavier shell, and the reflective and acid layers of the heritage stack [E7, E8] limit solar heating and acid attack. The trade is retention: 1,500 Pa is only **8.53 K** of gas heating from zero night superpressure, and its helium margin is 2.745% of fill.

| Superpressure | N, Ø 8.0 m | N, Ø 7.5 m |
|---|---|---|
| 1,500 Pa | 3,000 N/m | 2,812.5 N/m |
| 2,500 Pa (proof) | 5,000 N/m | 4,687.5 N/m |
| 4,500 Pa (burst design load) | 9,000 N/m | 8,437.5 N/m |

**Helium retention (60–90 d).** The VEGA-bound leak consumes a 1,500 Pa night margin in 10.8 d. Holding it for 60 / 90 days needs ≤ **0.0464 / 0.0309%/day**, about 5.6× / 8.4× below the VEGA upper bound. A heavier shell does not by itself prove lower permeation; the barrier layer must be measured.

**Buoyancy.**

| Case | Envelope + He | Remainder at neutral | Remainder at ≥30% margin | 65–90 kg gondola + avionics: total floating | Margin at 55 km | Equilibrium altitude |
|---|---|---|---|---|---|---|
| C, Ø 8.0 m, ~300 g/m² | 83.00 kg | 163.82 kg | 106.86 kg | 148.00–173.00 kg | 66.8% to 42.7% | 58.91–57.81 km |
| C sensitivity, Ø 7.5 m, ~300 g/m² | 71.71 kg | 131.67 kg | 84.74 kg | 136.71–161.71 kg | 48.8% to 25.8% | 58.11–56.88 km |
| B, Ø 7.5 m, 173 g/m² | 49.26 kg | 154.11 kg | 107.18 kg | 114.26–139.26 kg | 78.0% to 46.0% | 59.35–57.98 km |

Ø 8.0 m recovers the ≥30%-margin remainder that the heavy shell loses on Ø 7.5 m (106.86 kg vs 107.18 kg for B).

**Entry, inflation, and rideshare ceiling.** Scaling the Flagship inflation system by helium mass as in D7 #75 (7.60× CBE, 9.85× with contingency):

| Envelope | Helium | Inflation system CBE | With contingency | Entry stack CBE | Entry stack with contingency | Left inside 400 kg, contingency |
|---|---|---|---|---|---|---|
| Ø 7.5 m | 18.69 kg | 142.15 kg | 184.17 kg | 310.84–360.84 kg | 352.87–402.87 kg | −2.87 to 47.13 kg |
| Ø 8.0 m | 22.69 kg | 172.52 kg | 223.52 kg | 345.21–395.21 kg | 396.21–446.21 kg | −46.21 to 3.79 kg |

C on Ø 8.0 m exceeds the 400 kg wet cap at the top of its band before any kick stage, so it needs a rideshare that delivers the stack to Venus arrival or a higher wet-mass cap, the same D4 #69 Option A/B paths that D7 #75 Option C requires.

**Best for:** 60–90 day missions that value structural and acid-coat margin over mass, if the barrier leak rate is measured well below the VEGA bound and the arrival mass is delivered by the launcher.

## 6. Gate 2 separation (#65)

The Gate 2 ground-float BOM (#65) caps the first-run superpressure of the Ø 1.2 m Earth demonstrator at **≤500 Pa**, about half of the 1 mil FEP yield at that size. That cap remains valid **only** for the cheap Gate 2 Earth ground-float bench / tether test of monolayer FEP handling, seams, and inflation. It is **not** a Venus flight value: at Ø 6.6 m, 1 mil FEP yields at 184.7 Pa and 2 mil at 369.5 Pa, 500 Pa is only 2.84 K of gas heating, and monolayer FEP loses 8.06–16.13%/day of its helium. All three flight options use a laminate envelope with a structural ply and a helium barrier, and a flight superpressure set by analysis and laminate proof test (PR #73 decision 2). Gate 2 can still host the laminate permeation / leak measurement that every option needs.

## 7. Comparison

| | Baseline | **A: compact Ø 6.6 m, 173 g/m²** | **B: Ø 7.5 m, 173 g/m²** | **C: Ø 8.0 m, ~300 g/m²** |
|---|---|---|---|---|
| Envelope architecture (FLT-6) | "fluoropolymer multilayer class" | heritage-class laminate | heritage-class laminate | VEGA-like heavy shell with laminate layers |
| Volume | 150 m³ (Ø 6.6 m) | 150.53 m³ | 220.89 m³ | 268.08 m³ |
| Envelope mass | inside 35–45 kg balloon + inflation | 23.67 kg | 30.57 kg | 60.32 kg |
| Helium at 55 km | not a separate line | 12.74 kg | 18.69 kg | 22.69 kg |
| Envelope + helium | — | 36.41 kg | 49.26 kg | 83.00 kg |
| Inflation hardware left in 35–45 kg line (helium outside / inside) | — | 11.33–21.33 kg / −1.41 to 8.59 kg | 4.43–14.43 kg / −14.26 to −4.26 kg | −25.32 to −15.32 kg / −48.00 to −38.00 kg |
| Operating superpressure | not stated | PRV cap 1,500–2,500 Pa | 2,500–3,000 Pa | ≤1,500 Pa |
| Proof / burst design load | — | proof to cap, TBR | 3,500 Pa / 9,000 Pa | 2,500 Pa / 4,500 Pa |
| Gas heating from zero to cap | 1 mil FEP yield at 1.05 K | 8.53–14.22 K | 14.22–17.07 K | ≤8.53 K |
| Membrane load at operating top | — | 4,125 N/m | 5,625 N/m | 3,000 N/m |
| Max leak to hold night margin, 30 d / 60 d | FLT-8 TBR | 0.0927–0.1531 / 0.0464–0.0766%/day | 0.1531–0.1829 / 0.0766–0.0915%/day | 0.0464 / 0.0309%/day (60 / 90 d) |
| Target duration | ≥30 d (TBR) | 14–30 d | 30–60 d | 60–90 d |
| Remainder at ≥30% margin, gondola + avionics + misc | — | 70.20 kg | 107.18 kg | 106.86 kg |
| 55 km margin, 65–90 kg gondola + avionics | +22.9% to −6.2% (100–135 kg hardware) | 36.7% to 9.6% | 78.0% to 46.0% | 66.8% to 42.7% |
| D7 entry stack | 150–200 kg | 150–200 kg only with compact inflation (#75 A) | 310.84–360.84 kg CBE (#75 B) | 396.21–446.21 kg with contingency |
| Main dependency | — | compact inflation system; laminate leak test | D4 departure for heavier entry stack; laminate leak test | launcher-delivered arrival; barrier leak well below VEGA bound |

## 8. Cross-coupling: D6 to D4, D5, D7, and Gate 2

| D6 option | D4 mass budget (#68/#69) | D5 power budget (#71/#72) | D7 entry / inflation (#74/#75) | Gate 2 (#65) |
|---|---|---|---|---|
| **A** | Keeps Ø 6.6 m; 55 km margin 36.7% to 9.6% for 65–90 kg gondola + avionics, so the top of the band misses ≥30%; keeps the compact entry stack only if D7 A closes | Battery growth +0.79 to +1.33 kg fits, but eats into the 9.6% top-of-band margin | Needs D7 A compact inflation system ≤ 21.33 kg (helium outside line); otherwise entry stack moves to 259.61–309.61 kg CBE | Laminate leak test can run on the Gate 2 rig; ≤500 Pa monolayer cap not carried to flight |
| **B** | Matches #69 A/B ~Ø 7.5 m; margin 78.0% to 46.0%; floating envelope + gas 49.26 kg replaces the 35–45 kg line | +0.79 to +1.33 kg (550–600 Wh) and up to +2.09 to +5.03 kg (#72 C) fit inside the +36.98 kg ≥30%-margin gain | Pairs with D7 B entry stack 310.84–360.84 kg CBE on Ø 7.5 m; jettisoned inflation system does not change floating mass | Same as A |
| **C** | Ø 8.0 m; margin 66.8% to 42.7%; envelope + gas 83.00 kg; entry stack 396.21–446.21 kg with contingency needs #69 A (launcher delivery) or B (higher cap) | Same battery growth fits | D7 C contingency inflation system scaled to 223.52 kg on Ø 8.0 m | Same as A |

Comms (PR #66/#67): no option here changes the comms loads; the relay remains a separate vehicle.

## 9. Proposed baseline deltas (reference only; JSON and docs untouched)

| # | Field | Baseline | Option A | Option B | Option C |
|---|---|---|---|---|---|
| 1 | balloon_diameter_m / balloon_volume_m3 | 6.6 m / 150 | 6.6 m / 150.53 | 7.5 m / 220.89 | 8.0 m / 268.08 |
| 2 | FLT-6 envelope materials | fluoropolymer multilayer class | laminate: structural fabric, metalized helium barrier, reflective aluminum, fluoropolymer acid layer, 173 g/m² heritage reference | same as A | VEGA-like ~300 g/m² heavy shell with the same layer functions |
| 3 | New: flight superpressure | — | PRV cap 1,500–2,500 Pa | operating 2,500–3,000 Pa, proof 3,500 Pa, burst design load 9,000 Pa | operating ≤1,500 Pa, proof 2,500 Pa, burst design load 4,500 Pa |
| 4 | FLT-8 leak rate | ≥30 d, TBR | ≤0.0927–0.1531%/day for 30 d | ≤0.1531–0.1829%/day for 30 d, ≤0.0766–0.0915%/day for 60 d | ≤0.0464%/day for 60 d, ≤0.0309%/day for 90 d |
| 5 | MASS-4 balloon + inflation | 35–45 kg | envelope 23.67 kg + helium 12.74 kg + inflation system separate | envelope 30.57 kg + helium 18.69 kg + inflation system separate | envelope 60.32 kg + helium 22.69 kg + inflation system separate |
| 6 | New: laminate helium permeation test | — | Gate 1 or Gate 2 | Gate 1 or Gate 2 | Gate 1 or Gate 2 |
| 7 | specs.json pressure_atm / temperature_range_c | 1 / [0, 60] | 0.5314 bar, 29.15 °C at 55 km; 50–60 km range as in PR #73 | same as A | same as A |
| 8 | Gate 2 superpressure cap | ≤500 Pa monolayer FEP (#65) | unchanged for Gate 2 only | unchanged for Gate 2 only | unchanged for Gate 2 only |

## 10. Recommendation (agent view, not a decision)

Option B resolves the PR #73 findings with the D4 ~Ø 7.5 m diameter and the heritage 173 g/m² laminate, gives the largest 55 km margin for the 65–90 kg gondola + avionics band, and leaves room for the D5 battery upgrade. Option A is the lightest envelope but keeps Ø 6.6 m, where the top of the gondola + avionics band reaches only 9.6% margin, and it depends on a compact inflation system and a short mission. Option C buys structural margin with a heavy shell and low operating superpressure, but its lower superpressure tightens the leak requirement, and its entry stack needs launcher-delivered arrival. Every option depends on a measured laminate helium leak rate, which no cited source provides.

## 11. Self-audit checklist

- [x] §1 lists **10** primary sources [E1]–[E10], the same ten as PR #73; all 10 URLs re-checked: HTTP 200 on 2026-12-18.
- [x] VIRA states, geometry, helium masses, 173 g/m² and ~300 g/m² envelope masses, monolayer FEP limits, and FEP loss rates reproduce PR #73.
- [x] MASS-4 remainders for Ø 6.6 m and Ø 7.5 m reproduce D7 #75; D7 entry stacks 310.84–360.84 kg and 352.87–402.87 kg reproduce #75.
- [x] Margin = displaced / total floating − 1 with helium included; gondola + avionics band 65–90 kg = #69 floating hardware 100–135 kg − balloon line 35–45 kg.
- [x] Membrane load N = ΔP·r / 2; equivalent FEP stress = N / t; retention limit = 1 − (1 − SP / (P₅₅ + SP))^(1/days).
- [x] No fabric strength is cited, so proof and burst values are stated as test requirements.
- [x] Range endpoints ordered low → high consistently.

## 12. Verification

- All arithmetic above was recomputed in Python from mass-budget.json, the VIRA table [E1], and the PR #73 (10e0c4b) source constants.
- cd site && pnpm run ci (validate:content, check:mass, check:power, typecheck, lint, build): see PR.
- Files changed: research/notes/2026-12-18-envelope-v1-options.md only. No site/content/data/*.json, docs/, or protected path is touched.
