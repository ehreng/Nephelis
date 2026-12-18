# Mass-budget baseline audit: stack closure vs 400 kg, kick-stage Δv, and float buoyancy at 55 km

**Date:** 2026-12-17
**Reviewer:** Grok (agent). Independent review, proposal only; the founder merges.
**Scope:** `site/content/data/mass-budget.json` (2026-11-16), with `docs/conops-v0.9.md` §2, `docs/requirements-baseline-v0.9.md` MASS-1…MASS-8 and TRAJ-3, and `docs/practical-requirements-brief.md` (mass: "≥30% margins early"). Coupling to `sensor-suite.json` (science ~8 kg inside the gondola line) is noted only where it changes the floating mass.
**Status:** Audit note. **No baseline numbers changed** in this PR, matching PR #63, #65, and #66. Architecture estimates only; no launch vehicle, stage, or vendor is selected or claimed. No NASA affiliation.

Every number below was recomputed in Python from the baseline JSON and the published tables cited in §1.

**Why this subsystem:** `sensor-suite.json` (PR #63/#64), `comms-link.json` (PR #66/#67), and the Gate 2 BOM (PR #65) already have review notes. `mass-budget.json` and `power-budget.json` do not. The mass budget was chosen because it has the least overlap with PR #63 (which touched mass only to note that science-mass cases fit the 40–55 kg gondola line). This PR adds one new file, so it cannot conflict with open PRs #52, #53, #64, #65, #66, or #67.

## 1. Sources (accessed 2026-12-17)

| Ref | Source | Date | What was taken |
|-----|--------|------|----------------|
| [M1] | Seiff et al., *The Venus International Reference Atmosphere* (VIRA), Adv. Space Res. 5(11), 1985/86. Low-latitude table (0–30°), mirror: https://dennou-k.gfd-dennou.org/library/dcrtm/related-data/Venus/VIRA1.txt (ReadMe: https://dennou-k.gfd-dennou.org/library/dcrtm/related-data/Venus/ReadMe) | 1985/86 (mirror posted 2016-07-07) | Altitude, pressure, temperature, density at 50–60 km |
| [M2] | NASA NSSDC, *Venus Fact Sheet*. https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html | Last updated 2024-01-11 | Semi-major axes of Venus 108.21 × 10⁶ km and Earth 149.598 × 10⁶ km; Venus atmosphere 96.5% CO₂, 3.5% N₂; mean molecular weight 43.45 |
| [M3] | Sagdeev, *Russian Venus Missions* (VEXAG Comparative Climatology presentation). https://www.lpi.usra.edu/vexag/meetings/ComparativeClimatology/presentations/05_Roald_Sagdeev_Russian_Venus_Missions.pdf | PDF created 2013-05-09 | VEGA balloon probe: 3.4 m diameter; deployed mass 21.5 kg = 12.5 kg balloon + tether, 6.9 kg gondola, 2.1 kg helium; 120 kg deployment package |
| [M4] | NASA PDS Atmospheres Node, *Venus Atmospheric Balloon Data – 11 and 15 June 1985* (Vega summary). https://atmos.nmsu.edu/data_and_services/atmospheres_data/VENUS/vega.html | PDS archive 2020; page accessed 2026-12-17 | Gondola 6.9 kg; ~1 kg / 250 Wh lithium primary batteries |
| [M5] | Venus Science and Technology Definition Team, *Venus Flagship Mission Study Report* (draft). https://www.lpi.usra.edu/vexag/documents/reports/Venus-STDT-Report-0409.pdf | Draft 2009-04-03 | §4.5.3 Table 4.41 entry-vehicle mass; §4.5.4 Table 4.44 balloon mass; 7.1 m balloon floats 162.5 kg at 55.5 km; helium inflation system 98.1 kg CBE |
| [M6] | Polidan, Lee et al., *Venus Atmospheric Maneuverable Platform (VAMP): A Concept for a Long-lived UAV at Venus* (VEXAG STIM). https://www.lpi.usra.edu/vexag/meetings/STIM/presentations/Polidan_VAMP%20for%20STIM%20Meeting%20Jan%202013%20-%20Final%20Approved.pdf | January 2013 | VAMP sizing mass 443–475 kg; no-aeroshell inflatable entry |
| [M7] | NASA NSSDC, *Pioneer Venus Project Information*. https://nssdc.gsfc.nasa.gov/planetary/pioneer_venus.html | Accessed 2026-12-17 | Pioneer Venus large probe 315 kg, small probes 90 kg each |

Constants used: g₀ = 9.80665 m/s²; μ_Sun = 1.32712440018 × 10¹¹ km³/s²; μ_Earth = 398600.4418 km³/s²; R_Earth = 6378.137 km; M(He) = 4.0026 g/mol; M(CO₂) = 44.01 g/mol.

## 2. What checks out

| Check | Result |
|-------|--------|
| Balloon geometry | Sphere of Ø 6.6 m has V = **150.53 m³**; 150 m³ corresponds to Ø **6.59 m**. The JSON's 150 m³ / 6.6 m pair is consistent (0.35%). |
| Detailed entry lines vs aggregate | heatshield + balloon + gondola + avionics = **150–195 kg**, inside the 150–200 kg `entry_probe` aggregate. `pnpm check:mass` passes. |
| Kick stage split | Note "dry ~80–100 kg + propellant ~250–280 kg" sums to 330–380 kg. Consistent. Implied stage inert fraction (dry / wet) is **21–30%**. |
| 3U relay | 4–6 kg is booked as a separate vehicle, not part of the 400 kg. Consistent with `comms-link.json`. |
| Transfer time of flight | CONOPS "~140–150 d". Hohmann Earth→Venus TOF = **146.1 d**. Consistent. |

## 3. Finding 1: the 400 kg wet target cannot hold the kick stage plus the entry stack

MASS-1 sets total wet mass **≤400 kg**. The JSON lines give:

| Stack | Min | Max |
|-------|----:|----:|
| Kick / transfer stage (wet) | 330 | 380 |
| Entry probe + balloon + gondola (dry stack) | 150 | 200 |
| **Kick + entry** | **480** | **580** |
| MASS-1 limit | 400 | 400 |
| **Overrun** | **+80 (+20%)** | **+180 (+45%)** |

If the entry stack is 150–200 kg, the room left under 400 kg for a kick stage is only **200–250 kg**, not 330–380 kg. The JSON `contingency` field says "Positive headroom vs 400 kg wet". That is true only if the kick stage is **not** counted in the 400 kg. `check:mass` prints "notional kick+entry … may exceed wet — propellant trades" but does not fail, so CI does not catch this.

## 4. Finding 2: the 330–380 kg kick stage and the 2.5 km/s Δv do not match either

Rocket equation with the JSON's Isp = 290 s and Δv = 2500 m/s: mass ratio = exp(2500 / (290 × 9.80665)) = **2.409**, so propellant is **58.5%** of the initial stack mass.

With stage inert fraction ε = stage dry / stage wet, payload m_p, and mass ratio R: stage wet m_s = m_p (R − 1) / (1 − ε R), and payload capacity m_p = m_s (1 − ε R) / (R − 1). Tables (a) and (b) and the escape-case stage range in (d) were corrected to these forms after review.

**(a) Stage needed to push the 150–200 kg entry stack through 2.5 km/s** (stage inert fraction ε = dry/wet):

| ε | Stage for 150 kg payload | Stack total | Stage for 200 kg payload | Stack total |
|---:|---:|---:|---:|---:|
| 0.10 | 278 kg | 428 kg | 371 kg | 571 kg |
| 0.15 | 331 kg | 481 kg | 441 kg | 641 kg |
| 0.20 | 408 kg | 558 kg | 544 kg | 744 kg |
| 0.25 | 531 kg | 681 kg | 708 kg | 908 kg |

Even the lightest case (428 kg) is above 400 kg, and the JSON's own inert fraction (21–30%) makes it worse.

**(b) Payload a 330–380 kg stage can push through 2.5 km/s:**

| Stage wet | ε = 0.10 | ε = 0.15 | ε = 0.20 | ε = 0.25 |
|---:|---:|---:|---:|---:|
| 330 kg | 178 kg | 150 kg | 121 kg | 93 kg |
| 380 kg | 205 kg | 172 kg | 140 kg | 107 kg |

At low inert fraction a 380 kg stage can push up to ~205 kg, which covers the bottom of the 150–200 kg entry stack. At the JSON's own dry masses of 80–100 kg (ε ≈ 0.21–0.30), however, the payload is **63–133 kg** (330/80: 97.5; 330/100: 63.3; 380/80: 133.0; 380/100: 98.8 kg), all below 150 kg, consistent with table (c).

**(c) Δv the JSON stage can actually give the JSON entry stack** (using its dry 80–100 kg):

| Stage wet / dry | Payload 150 kg | Payload 200 kg |
|---|---:|---:|
| 330 / 80 | 2.09 km/s | 1.82 km/s |
| 330 / 100 | 1.86 km/s | 1.62 km/s |
| 380 / 80 | 2.37 km/s | 2.07 km/s |
| 380 / 100 | 2.14 km/s | 1.88 km/s |

Only the lightest stage dry mass with the lightest entry stack (2.37 km/s) comes close to 2.5 km/s.

**(d) Where 2.5 km/s comes from.** A Hohmann transfer from Earth to Venus needs departure v∞ = **2.50 km/s** (C3 = 6.23 km²/s²) [M2 orbits]. That matches the JSON's `delta_v_m_s` = 2500. But 2.5 km/s is the hyperbolic excess speed, not the burn Δv:
- From a 200–300 km circular LEO, the trans-Venus injection burn is **3.48–3.50 km/s**.
- If the launcher delivers the stack to Earth escape (C3 ≈ 0), the remaining burn to v∞ = 2.5 km/s is only **~0.28 km/s**.

So the kick-stage mass depends on who supplies the departure burn. That is the open "kick-stage-trade: make vs buy vs rideshare-provided Δv" item in the mission digest. For a ~0.28–0.5 km/s onboard burn, a stage sized for the 150–200 kg entry stack is roughly **19–60 kg** (ε 0.15–0.30), and the stack fits under 400 kg. For a LEO departure with its own stage, the stack is roughly 700 kg or more at best-case ε (150 kg entry, ε = 0.10: ~703 kg), above 400 kg.

## 5. Finding 3: buoyancy at 55 km leaves little or no margin at the top of the mass bands

A floating balloon is in equilibrium when the atmosphere it displaces equals the **total floating mass, including the helium** (the helium's weight is part of the load). Displaced mass = V × ρ_atm, with ρ_atm from VIRA [M1].

**Method check against flown/studied balloons:**

| Balloon | Volume | Floating mass | ρ needed | VIRA altitude for that ρ | Published altitude |
|---------|-------:|--------------:|---------:|-------------------------:|--------------------|
| VEGA [M3] | 20.58 m³ (Ø 3.4 m) | 21.5 kg incl. 2.1 kg He | 1.045 kg/m³ | ~53.9 km | Cloud-level float (PDS: near cloud tops) |
| Venus Flagship [M5] | 187.4 m³ (Ø 7.1 m) | 162.5 kg incl. 12.9 kg He | 0.867 kg/m³ | ~55.5 km | "sufficient to float the entire 162.5-kg floating mass at a 55.5-km altitude" |

Both reproduce, so the method is sound.

**AETHER capacity (Ø 6.6 m, V = 150.53 m³):**

| Altitude | VIRA ρ (kg/m³) | Displaced mass = max floating mass incl. He |
|---------:|---------------:|--------------------------------------------:|
| 50 km | 1.5940 | 239.9 kg |
| 52 km | 1.2840 | 193.3 kg |
| 54 km | 1.0320 | 155.3 kg |
| 55 km | 0.9207 | **138.6 kg** |
| 55.5 km | 0.8695 | 130.9 kg |
| 56 km | 0.8183 | 123.2 kg |
| 57 km | 0.7212 | 108.6 kg |
| 60 km | 0.4694 | 70.7 kg |

**AETHER floating mass.** The heatshield is dropped before or during inflation, so the floating hardware is balloon + gondola + avionics = **100–135 kg**. Helium in a 150.53 m³ sphere at the VIRA 55 km state (0.5314 bar, 302.3 K), treated as ideal gas, is **~12.7 kg** if filled to ambient pressure. Superpressure adds a little more. Total floating mass ≈ **112.7–147.7 kg**. Helium is not a separate line in the JSON.

| Floating hardware | + He | Total | Equilibrium altitude | Buoyancy margin at 55 km |
|---:|---:|---:|---:|---:|
| 100 kg | 12.7 | 112.7 kg | 56.7 km | +22.9% |
| 110 kg | 12.7 | 122.7 kg | 56.0 km | +12.9% |
| 117.5 kg | 12.7 | 130.2 kg | 55.5 km | +6.4% |
| 125 kg | 12.7 | 137.7 kg | 55.1 km | +0.6% |
| 135 kg | 12.7 | 147.7 kg | **54.4 km** | **−6.2% (cannot hold 55 km)** |

A super-pressure balloon floats where it is fully inflated, so extra buoyancy shows up as envelope pressure, not altitude. The practical limit is therefore total floating mass ≤ displaced mass at the design altitude (less any superpressure allowance). At the top of the mass bands, the 6.6 m balloon floats near **54.4 km**, below the 55 km target and inside the 50–55 km `specs.json` band.

Against the brief's "≥30% margins early": at 55 km, 30% margin allows a floating mass of at most **106.6 kg** including helium (~94 kg hardware). Holding the 147.7 kg top-of-band mass with 30% margin at 55 km needs **~209 m³, Ø ~7.4 m**.

Sensor-suite coupling: PR #63 found published science masses of 14.7–18.1 kg against the baseline 7.6 kg. If the gondola line does not absorb that +7–10.5 kg, the floating mass rises by the same amount and the margin shrinks further.

## 6. Published reference comparisons

| Item | AETHER baseline | Published reference | Note |
|------|-----------------|---------------------|------|
| Floating balloon system | 100–135 kg hardware + ~12.7 kg He, Ø 6.6 m | Flagship: 149.6 kg dry with 43% contingency + 12.9 kg He = 162.5 kg, Ø 7.1 m, 55.5 km [M5] | Flagship carries 43% contingency on a 104.6 kg CBE; AETHER has no explicit contingency line |
| VEGA heritage | — | 21.5 kg deployed, Ø 3.4 m; 120 kg deployment package incl. parachute, ballast, helium tanks [M3] | Deployment hardware is several times the floating mass |
| Helium inflation system | Inside "balloon + inflation" 35–45 kg | Flagship helium inflation system **98.1 kg CBE (127.1 kg with contingency)**, carried on the entry vehicle, jettisoned after inflation [M5 Table 4.41] | If AETHER's inflation tanks are jettisoned they do not count toward floating mass, but they do count toward entry mass |
| Entry vehicle | Entry stack 150–200 kg incl. 50–60 kg heatshield | Flagship entry vehicle 1969 kg (carries lander + balloon); Pioneer Venus large probe 315 kg, small probes 90 kg [M5, M7] | Heatshield is 26–40% of the detailed AETHER entry lines |
| Aerial platform class | 400 kg wet target | VAMP sizing mass 443–475 kg, inflatable, no aeroshell [M6] | Different architecture; scale context only |

## 7. Risks

1. **Mass closure:** kick + entry is 480–580 kg against ≤400 kg (MASS-1). Either the 400 kg excludes the kick stage, or one of the bands must change.
2. **Δv definition:** 2500 m/s equals the Hohmann departure v∞, not the LEO departure burn (~3.5 km/s). The stage mass is undefined until the launch injection (LEO, escape, or direct Venus injection) is chosen.
3. **Float margin:** at the top of the floating-mass bands the balloon settles near 54.4 km; even the bottom of the bands gives only ~23% buoyancy margin at 55 km, below the brief's ≥30%.
4. **Helium not booked:** ~12.7 kg of helium is part of the floating mass and is not a JSON line.
5. **Contingency not booked:** the Flagship balloon carried 43% contingency; the AETHER JSON has no contingency percentage on the mass lines.

## 8. Proposed JSON deltas (for founder decision only; not applied)

| # | Field | Baseline | Proposed | Why |
|---|-------|----------|----------|-----|
| 1 | `contingency` text | "Positive headroom vs 400 kg wet …" | State whether 400 kg includes the kick stage; if it does, record kick + entry = 480–580 kg | Finding 1 |
| 2 | `wet_mass_kg` / `kick_stage` | 400 kg; kick 330–380 kg | Option A: 400 kg = entry + cruise/TCM stage only, launcher provides departure (kick ≤ ~200–250 kg). Option B: keep kick 330–380 kg and raise wet target to ≥480 kg. Option C: launcher injects to Venus, no kick stage | Findings 1–2 |
| 3 | `delta_v_m_s` | 2500 | Label as "departure v∞ ≈ 2.5 km/s"; add the burn Δv for the chosen injection (~3.5 km/s from LEO, ~0.28 km/s from escape) | Finding 2(d) |
| 4 | New line `helium` | — | ~12.7 kg at 55 km (more with superpressure) | Finding 3 |
| 5 | `balloon_diameter_m` / floating mass | 6.6 m / 150 m³ | Either cap floating hardware + He at ≤ ~107 kg for 30% margin at 55 km, or grow to ~Ø 7.4 m for the 147.7 kg top of band, or accept ~54.4 km float | Finding 3 |
| 6 | Contingency | none | Add a stated contingency percentage per line (Flagship balloon used 43%) | Risk 5 |

## 9. Verification

- All arithmetic above was recomputed in Python from `mass-budget.json` and the VIRA table [M1].
- All seven source URLs returned HTTP 200 on 2026-12-17.
- `cd site && pnpm run ci` (validate:content, check:mass, check:power, typecheck, lint, build): see PR.
- Files changed: `research/notes/2026-12-17-mass-budget-audit.md` only. No `site/content/data/*.json`, `docs/`, or protected path is touched.
