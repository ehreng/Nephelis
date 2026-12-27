# Entry, descent, and mid-air balloon deployment / inflation audit

**Date:** 2026-12-18
**Reviewer:** Grok (agent). Independent review, proposal only; the founder decides and merges.
**Scope:** the entry, descent, deployment, and inflation sequence of the AETHER / Cloudseeker balloon as described by site/content/data/mass-budget.json (entry_probe 150–200 kg, heatshield 50–60 kg, balloon + inflation 35–45 kg, Ø 6.6 m / 150 m³), docs/requirements-baseline-v0.9.md (TRAJ-8, EDI-1…EDI-7, MASS-2…MASS-4), docs/conops-v0.9.md §2 and Phases 4–5, docs/practical-requirements-brief.md (inflation hardware), site/content/data/power-budget modes (entry + inflate 10.5 W), site/content/data/risks.json (R-02), and the site copy "Flat base + parachute decelerates to balloon deployment at ~55 km".
**Status:** Audit note. **No baseline JSON or doc changed in this PR.** This file is deliberately the only change, so it cannot conflict with any other open PR. Architecture estimates only; no aeroshell, parachute, inflation system, or vendor is selected, and no flight heritage is claimed for AETHER. No NASA affiliation.

Every number below was recomputed in Python from the baseline JSON on main and from the published tables cited in §1.

**Why this subsystem:** sensor-suite (PR #63/#64), the Gate 2 ground-float BOM (#65), comms-link (#66/#67), mass-budget (#68/#69), site UI (#70), power-budget (#71/#72), and the envelope (#73) already have review notes. Entry, descent, and inflation is the remaining mission-critical sequence: R-02 "Entry / inflation sequence failure" is the only risk rated impact **critical**, MS-1 makes surviving entry and completing inflation the minimum mission, and docs/program-gates.md calls inflation after entry "the other mission-killer (R-02)". EDI-2 (peak load / heating, margin TBD) and EDI-7 (decelerator, architecture TBD) are still open, and the planned entry-corridor-study task has not started. The mass-budget notes (#68/#69) compared inflation-system mass only as heritage context; no note has checked entry loads, descent speed, inflation time, or the inflation altitude window.

## 0. Executive summary

- **Entry speed is consistent, entry angle and aeroshell size are not stated.** TRAJ-8 / conops ~10.7 km/s sits inside the published Venus hyperbolic range of 10.5–12.5 km/s [E5]. No document gives an entry flight-path angle (EFPA) or a heatshield diameter, so the ballistic coefficient β = m/(Cd·A) and the peak load are undefined.
- **Peak deceleration is set mainly by EFPA.** A planar ballistic integration on the VIRA density profile (validated against Pioneer Venus Large Probe: 287.5 g computed vs 288 g published [E4]) gives, at 10.7 km/s and for β = 45.5–168.4 kg/m² (Ø 1.2–2.0 m, 150–200 kg, Cd 1.05): **61.3–67.5 g** at −8.5°, **96.0–104.8 g** at −12°, **122.3–133.9 g** at −15°, **147.1–161.6 g** at −18° (VEGA angle), **235.3–260.8 g** at −30°, and **298.6–331.5 g** at −40°. Peak deceleration occurs at 77–89 km. NASA Ames states that for entry angles between skip-out ~−8° and −12°, peak deceleration is less than 100 g [E5].
- **A parachute is required for a heritage-length inflation.** Without a parachute, the entry body near 55–60 km falls at about **29–79 m/s**. Starting at 56 km, a 300 s (5 min) heritage inflation [E4] on the bare body loses **7.53–12.57 km**, ending at **43.43–48.47 km**, below the 50–60 km band (EDI-3). Holding 5 m/s (Flagship balloon flight train [E4]) loses **1.44 km** in 300 s, ending near 54.6 km.
- **Descent speed sets the inflation window.** For a 300 s inflation starting at 56 km: 5 m/s ends at 54.56 km, 10 m/s at 53.23 km, 15 m/s at 51.99 km, 20 m/s at 50.83 km, and 30 m/s at 48.70 km (below 50 km). The descent mass after heatshield drop is **90–150 kg**. At 56 km, a 5 m/s descent needs Cd·A = **76.6–127.7 m²** (Ø 11.41–14.73 m at Cd 0.75; Ø 13.97–18.03 m at Cd 0.5); 15 m/s needs Cd·A = **8.5–14.2 m²**.
- **Heritage undershoot:** VEGA balloons were pulled out at ~55 km and fell to ~50 km while being inflated, then rose to 53–54 km [E3]. The Flagship design releases the balloon at ~56 km, inflates in 5 min, and is ~1 km below its 55.5 km equilibrium altitude when full [E4].
- **Inflation-system mass is not booked.** Ø 6.6 m holds **12.74 kg** of helium at the 55 km state. Scaled by helium mass from the Venus Flagship helium inflation system (98.1 kg CBE for 12.9 kg He), an AETHER inflation system is **~96.87 kg CBE (~125.51 kg with 30% contingency)**. That is **51.87–61.87 kg more** than the whole 35–45 kg balloon + inflation line. VEGA's deployment package (120 kg including the 21.5 kg balloon station) was **5.58×** the deployed mass [E3].
- **Heatshield fraction:** 50–60 kg is **25.0–40.0%** of the 150–200 kg entry stack. The Flagship TPS mass (323 kg) is **16.4%** of its 1,969 kg entry system [E4].
- **Entry + inflate energy is small:** 10.5 W for 5 / 15 / 25 min is 0.875 / 2.625 / 4.375 Wh, or 0.22% / 0.66% / 1.09% of a 400 Wh battery.

## 1. Sources (all returned HTTP 200 on 2026-12-18; quoted figures checked against the fetched text)

| Ref | Source | Date | What was taken |
|-----|--------|------|----------------|
| [E1] | Seiff et al., The Venus International Reference Atmosphere (VIRA), low-latitude table (0–30°), mirror: https://dennou-k.gfd-dennou.org/library/dcrtm/related-data/Venus/VIRA1.txt | 1985/86 | Temperature, pressure, density, gravity at 50–60 km and density up to 100 km (exponential extension above 100 km) |
| [E2] | NASA NSSDC, Venus Fact Sheet. https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html | Accessed 2026-12-18 | Venus mass 4.8673 × 10²⁴ kg; radius 6051.8 km; escape velocity 10.36 km/s |
| [E3] | Sagdeev et al., An Overview of the Soviet Vega Balloon Experiment and Studies of the Atmosphere of Venus, NASA TM-88516. https://ntrs.nasa.gov/api/citations/19870009888/downloads/19870009888.pdf | May 1986 | Sequence: entry (H = 125 km, v < 11 km/s), removal parachute (t = 38 s, 64 km), balloon parachute (t = 200 s, 55 km), unfolding and filling (t = 300 s, 54 km), ballast separation (50 km), drift height (t = 15–25 min, 53–54 km); Table 1 parachute unfolding 63 ± 0.5 km at 5 h 6 min 25 s / 19 s and separation 46 ± 0.5 km at 5 h 15 min 20 s / 14 s; deployment equipment plus balloon station 120 kg |
| [E4] | Venus Science and Technology Definition Team, Venus Flagship Mission Study Report (draft). https://www.lpi.usra.edu/vexag/documents/reports/Venus-STDT-Report-0409.pdf | Draft 2009-04-03 | Balloon released from container at ~56 km, fully inflated in 5 min, ~1 km below 55.5 km equilibrium; balloon flight train descends at 5 m/s; parachutes fiberglass, acid resistant; Table 4.41 helium inflation system 98.1 kg CBE (127.1 kg with contingency), thermal line 426.4 kg; TPS mass 323 kg; entry system 1,969 kg wet; Table 4.43 PVLP 316.5 kg, β 186 kg/m², −31.8°, 11.6 km/s, peak 288 g; DRM 2,020 kg, β 349 kg/m², −13.8°, 11.1 km/s, peak 97 g; peak 123 g at −15° and 92 g at −12°; drogue after 56 s at Mach < 0.6; Table 4.44 helium 12.9 kg |
| [E5] | Venkatapathy, Ellerby, Wercinski, Gage, Venus Entry Challenges and Solutions for Aerial Platform Deployment (NASA Ames, Venus Aerial Platform Workshop #2). https://ntrs.nasa.gov/api/citations/20180000811/downloads/20180000811.pdf | 2017-12-06 | Hyperbolic entry velocity at Venus 10.5–12.5 km/s; for entry angles between skip-out ~−8° and −12°, peak deceleration less than 100 g; Venera 9 – Vega 2 entry angle −18° to −23°; Pioneer Venus Large Probe 317 kg, β 188 kg/m², 1.42 m, −32.4° |
| [E6] | NASA NSSDC Master Catalog, Pioneer Venus Large Probe. https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1978-078D | Accessed 2026-12-18 | Parachute deployed ~49 s after entry (18:45:32 to 18:46:21 UT); heat shield jettisoned at 67 km; parachute jettisoned at roughly 45 km |

Internal references: PR #68 mass-budget audit (inflation-system heritage mass, 55 km helium ~12.7 kg), PR #69 mass-budget options (~Ø 7.5 m balloon), PR #73 envelope audit.

Constants: R = 8.314462618 J/(mol·K); M(He) = 4.0026 g/mol; standard gravity 9.80665 m/s²; G = 6.674 × 10⁻¹¹ m³/(kg·s²); Venus atmosphere mean molar mass 43.45 g/mol and γ = 1.29 for the speed-of-sound estimate; entry drag coefficient Cd = 1.05 (Pioneer Venus Large Probe implies ~1.07 and the Flagship DRM ~1.05 from their published mass, β, and diameter).

## 2. What checks out

- **Entry speed:** ~10.7 km/s is above Venus escape velocity (10.36 km/s [E2]) and inside the 10.5–12.5 km/s hyperbolic range [E5]. Pioneer Venus entered at 11.6 km/s and the Flagship DRM at 11.1 km/s [E4].
- **Mass bands:** detailed entry lines heatshield + balloon + gondola + avionics = 150–195 kg, inside the 150–200 kg entry_probe aggregate (as in #68).
- **Deployment altitude:** "balloon deployment at ~55 km" (site) and EDI-3 "inflate near 50–60 km" match VEGA (balloon parachute at 55 km, filling at 54 km [E3]) and the Flagship (~56 km release [E4]).
- **Entry + inflate power:** 10.5 W over the heritage 5–25 min sequence is under 4.4 Wh (§8).

## 3. Finding 1: entry angle and aeroshell size are not baselined, and they set the peak load

No baseline document states the EFPA, the heatshield diameter, or a peak-g limit (EDI-2 margin is "TBD %"). Heritage angles span −12° to −15° (Flagship), −18° to −23° (Venera 9 – Vega 2), and −31.8° to −32.4° (Pioneer Venus Large Probe) [E4, E5].

**Method.** Planar point-mass ballistic entry (no lift, inverse-square gravity from [E2], VIRA density [E1], exponential extension above 100 km), RK4 at 2 ms, started at 140 km. Load is aerodynamic deceleration divided by 9.80665 m/s². **Validation:** Pioneer Venus Large Probe gives **287.5 g** vs **288 g** published; the Flagship DRM at −13.8° gives **100.7 g** vs **97 g**; at −15° and −12° the model gives 114.4 g and 82.1 g vs 123 g and 92 g reported for the two Flagship entry systems [E4]. Treat absolute values as ±10–15%.

**Ballistic coefficient assumed** (β = m/(Cd·A), Cd 1.05):

| Heatshield diameter | β, 150 kg | β, 200 kg |
|---|---|---|
| Ø 1.2 m | 126.3 kg/m² | 168.4 kg/m² |
| Ø 1.42 m (Pioneer Venus Large Probe size) | 90.2 kg/m² | 120.3 kg/m² |
| Ø 1.5 m | 80.8 kg/m² | 107.8 kg/m² |
| Ø 2.0 m | 45.5 kg/m² | 60.6 kg/m² |

**Peak deceleration at 10.7 km/s:**

| EFPA | Peak g, lowest β case (Ø 2.0 m, 150 kg) | Peak g, highest β case (Ø 1.2 m, 200 kg) | Range over all 8 cases | Altitude of peak g |
|---|---|---|---|---|
| −8.5° | 67.5 | 61.3 | 61.3–67.5 | 84.4–89.4 km |
| −12° | 104.8 | 96.0 | 96.0–104.8 | 82.4–87.6 km |
| −15° | 133.9 | 122.3 | 122.3–133.9 | 81.4–86.6 km |
| −18° | 161.6 | 147.1 | 147.1–161.6 | 80.5–85.9 km |
| −20° | 179.0 | 163.2 | 163.2–179.0 | 80.0–85.4 km |
| −30° | 260.8 | 235.3 | 235.3–260.8 | 78.2–83.9 km |
| −40° | 331.5 | 298.6 | 298.6–331.5 | 77.1–82.7 km |

Peak deceleration depends only weakly on β and strongly on EFPA, as in the Allen–Eggers result. For the 200 kg, Ø 1.42 m case, raising entry speed from 10.7 to 11.5 km/s raises peak g from 98.5 to 112.1 at −12° and from 167.5 to 192.4 at −20°; at 12.5 km/s it is 130.4 and 226.1.

Peak dynamic pressure (stagnation) is 30.1–101.2 kPa at −8.5° and 147.8–493.2 kPa at −40° across the same cases.

Entry heating is not quantified here: stagnation heat flux needs the nose radius and a validated Venus heating correlation, and neither the aeroshell shape nor EDI-2 limits are defined. It belongs in the entry-corridor-study.

## 4. Finding 2: without a parachute the probe falls through the 50–60 km band during a heritage inflation

EDI-7 leaves the decelerator open ("Parachute or aero-only — architecture TBD"); the site copy says a parachute is used. The Flagship inflates in 5 min [E4], and VEGA lists drift placement 15–25 min after entry [E3].

Terminal speed of the bare entry body, v = sqrt(2·β·g/ρ), with g = 8.71 m/s²:

| Heatshield | Mass | v at 60 km | v at 55 km | v at 50 km |
|---|---|---|---|---|
| Ø 1.2 m | 150 kg | 68.5 m/s | 48.9 m/s | 37.2 m/s |
| Ø 1.2 m | 200 kg | 79.1 m/s | 56.4 m/s | 42.9 m/s |
| Ø 1.42 m | 150 kg | 57.9 m/s | 41.3 m/s | 31.4 m/s |
| Ø 1.42 m | 200 kg | 66.8 m/s | 47.7 m/s | 36.3 m/s |
| Ø 1.5 m | 150 kg | 54.8 m/s | 39.1 m/s | 29.7 m/s |
| Ø 1.5 m | 200 kg | 63.2 m/s | 45.2 m/s | 34.3 m/s |
| Ø 2.0 m | 150 kg | 41.1 m/s | 29.3 m/s | 22.3 m/s |
| Ø 2.0 m | 200 kg | 47.4 m/s | 33.9 m/s | 25.7 m/s |

Integrated trajectory (EFPA −15°, full entry mass kept, no parachute), altitude 300 s after passing 56 km:

| Heatshield | Mass | Speed at 56 km | Altitude 300 s later | Drop |
|---|---|---|---|---|
| Ø 1.2 m | 150 kg | 52.4 m/s | 44.72 km | 11.28 km |
| Ø 1.2 m | 200 kg | 60.7 m/s | 43.43 km | 12.57 km |
| Ø 1.42 m | 150 kg | 44.1 m/s | 46.09 km | 9.91 km |
| Ø 1.42 m | 200 kg | 51.1 m/s | 44.92 km | 11.08 km |
| Ø 1.5 m | 150 kg | 41.7 m/s | 46.51 km | 9.49 km |
| Ø 1.5 m | 200 kg | 48.3 m/s | 45.38 km | 10.62 km |
| Ø 2.0 m | 150 kg | 31.2 m/s | 48.47 km | 7.53 km |
| Ø 2.0 m | 200 kg | 36.1 m/s | 47.54 km | 8.46 km |

In every case the probe is below 50 km before a 5 min inflation could finish, and passes below the ~55 km float altitude 17.0–33.0 s after passing 56 km. An aero-only descent would need inflation in well under a minute, or deployment far above 60 km with a much faster fill. Heritage practice uses a parachute: VEGA deployed its removal parachute at 64 km and its balloon parachute at 55 km [E3]; Pioneer Venus Large Probe deployed its parachute ~49 s after entry and jettisoned the heat shield at 67 km [E6]; the Flagship deploys a mortar drogue after 56 s at Mach < 0.6 [E4].

In the integrated trajectories, Mach 0.8 is reached at 68.9–75.4 km and Mach 0.6 at 66.4–73.1 km (EFPA −15°, Ø 1.2–2.0 m, 150–200 kg), above the 50–60 km band, so there is time for a subsonic parachute deployment before balloon release.

## 5. Finding 3: descent speed during inflation sets how far the balloon undershoots

Vertical descent integrated from 56 km for 300 s, with the parachute sized so the starting descent speed is the value shown. The altitude lost depends on descent speed and density, not on mass.

| Starting descent speed at 56 km | Altitude lost in 300 s | Altitude after 300 s | Inside 50–60 km? |
|---|---|---|---|
| 5 m/s (Flagship balloon train) | 1.438 km | 54.56 km | Yes |
| 8 m/s | 2.247 km | 53.75 km | Yes |
| 10 m/s | 2.767 km | 53.23 km | Yes |
| 15 m/s | 4.006 km | 51.99 km | Yes |
| 20 m/s | 5.169 km | 50.83 km | Yes, ~0.8 km margin |
| 30 m/s | 7.301 km | 48.70 km | No |

A constant 5 m/s for 300 s would drop 1.5 km; the integrated value is 1.438 km because the descent slows as density rises. The Flagship reports the balloon ~1 km below its 55.5 km equilibrium when full [E4]. VEGA fell from ~55 km to ~50 km while inflating [E3], a ~5 km undershoot consistent with a faster descent or longer fill.

**Parachute drag area** needed at 56 km (descent mass = entry stack minus heatshield = 90–150 kg):

| Descent mass | Cd·A for 5 m/s | Ø at Cd 0.75 / Cd 0.5 | Cd·A for 15 m/s | Ø at Cd 0.75 / Cd 0.5 | Cd·A for 20 m/s | Ø at Cd 0.75 / Cd 0.5 |
|---|---|---|---|---|---|---|
| 90 kg | 76.6 m² | 11.41 / 13.97 m | 8.5 m² | 3.80 / 4.66 m | 4.8 m² | 2.85 / 3.49 m |
| 100 kg | 85.2 m² | 12.02 / 14.73 m | 9.5 m² | 4.01 / 4.91 m | 5.3 m² | 3.01 / 3.68 m |
| 140 kg | 119.2 m² | 14.23 / 17.42 m | 13.2 m² | 4.74 / 5.81 m | 7.5 m² | 3.56 / 4.36 m |
| 150 kg | 127.7 m² | 14.73 / 18.03 m | 14.2 m² | 4.91 / 6.01 m | 8.0 m² | 3.68 / 4.51 m |

Diameters are nominal parachute diameters for the assumed Cd; they are sizing indicators, not a design. A Flagship-like 5 m/s descent implies a parachute much larger than the heatshield, while a 15–20 m/s descent keeps the balloon inside 50–60 km with a parachute of a few meters, at the cost of higher dynamic pressure on the deploying envelope (92.1 Pa at 15 m/s vs 10.2 Pa at 5 m/s, at 56 km). Dynamic pressure on the deploying envelope is a known deployment risk; the Flagship main parachute "ensures that aerodynamic pressure on the balloon is within tolerable limits during the deployment and inflation process" [E4].

## 6. Finding 4: the inflation system mass is not represented in the mass budget

Helium to fill the Ø 6.6 m sphere (150.53 m³) to ambient pressure, ideal gas, VIRA state [E1]:

| Altitude | T | P | Helium mass |
|---|---|---|---|
| 50 km | 350.5 K | 1.0660 bar | 22.04 kg |
| 54 km | 312.8 K | 0.6160 bar | 14.27 kg |
| 55 km | 302.3 K | 0.5314 bar | 12.74 kg |
| 56 km | 291.8 K | 0.4559 bar | 11.32 kg |
| 60 km | 262.8 K | 0.2357 bar | 6.50 kg |

A 5 min fill at 55 km is an average **42.46 g/s** of helium (37.74 g/s at 56 km). Superpressure adds a few percent.

**Heritage inflation hardware:**

| Heritage | Figure | Ratio |
|---|---|---|
| Venus Flagship helium inflation system | 98.1 kg CBE, 127.1 kg with contingency, for 12.9 kg helium [E4] | 7.60× / 9.85× the helium mass |
| VEGA deployment package | 120 kg including parachute, helium tanks, ballast, and the 21.5 kg balloon station [E3] | 5.58× the deployed mass; 98.5 kg not floating |

Scaling the Flagship ratio to AETHER's 12.74 kg of helium gives **96.87 kg CBE (125.51 kg with contingency)**. The whole balloon + inflation line is 35–45 kg, and a 173 g/m² heritage laminate alone is 23.67 kg on Ø 6.6 m (#73), leaving 11.33–21.33 kg in the line, which the 12.74 kg of helium nearly uses up. If an AETHER inflation system were added on top of the detailed 150–195 kg entry lines, the entry stack would be ~247–292 kg (CBE) or ~276–321 kg (with contingency), above the 150–200 kg MASS-2 band.

Caveats: the Flagship inflation system served a 7.1 m balloon with a 162.5 kg floating system and carried its own structure; AETHER may use lighter tanks, a chemical gas generator (conops Phase 5 lists "gas release / chemical gas gen (TBD)"), or a smaller helium load if the balloon is smaller. practical-requirements-brief.md says inflation hardware "does not disappear after inflation", while VEGA and the Flagship jettisoned the filling system [E3, E4]. Whether the tanks are jettisoned changes the floating mass (#68/#69) and must be stated. No tank, regulator, or generator mass is claimed here; the point is that the baseline has no line for it.

## 7. Finding 5: heatshield mass fraction

| Case | Heatshield / entry mass |
|---|---|
| 50 kg / 200 kg | 25.0% |
| 60 kg / 200 kg | 30.0% |
| 50 kg / 150 kg | 33.3% |
| 60 kg / 150 kg | 40.0% |
| Flagship TPS 323 kg / 1,969 kg entry system | 16.4% |
| Flagship thermal line 426.4 kg / 1,969 kg | 21.7% |

The AETHER heatshield band is a larger share of entry mass than the Flagship TPS share. That is plausible for a smaller vehicle (TPS does not scale linearly with mass) and for steep entries, but the band has no sizing basis yet (EDI-2 TBD). Heatshield mass directly sets the descent mass in §5 and the jettisoned mass in #69.

## 8. Entry + inflate energy

| Duration | Energy at 10.5 W | Share of 400 Wh |
|---|---|---|
| 5 min | 0.875 Wh | 0.22% |
| 15 min | 2.625 Wh | 0.66% |
| 25 min | 4.375 Wh | 1.09% |

Energy is not a driver for entry and inflation; peak actuator and pyro loads, not average power, will size that mode.

## 9. Risks

1. **No entry corridor:** EFPA and aeroshell size are undefined, so peak g (61–332 g across the cases above) and heating cannot be checked against EDI-2.
2. **Decelerator undecided:** aero-only descent leaves the 50–60 km band during a heritage-length inflation (§4).
3. **Inflation window:** descent speed, release altitude, and inflation time must be chosen together; 30 m/s for 300 s from 56 km ends below 50 km (§5).
4. **Inflation-system mass:** ~97 kg scaled heritage vs no dedicated line; MASS-2 and MASS-4 may not close (§6).
5. **Jettison bookkeeping:** whether inflation tanks are dropped changes floating mass and buoyancy (#68/#69).
6. **Deployment loads:** dynamic pressure and snatch loads on the packed envelope during extraction and inflation are not specified.

## 10. Founder decisions (D7, proposal only)

1. **Entry corridor:** set a design EFPA range and a peak-g limit for EDI-2, and record the heatshield diameter (or β) so loads and heating can be computed.
2. **Decelerator (EDI-7):** baseline a parachute (site copy already says so) unless a faster-than-heritage inflation concept is adopted.
3. **Inflation window:** set balloon release altitude, descent speed during inflation, and inflation duration so the balloon stays inside 50–60 km with margin (for example release ~56 km, ≤20 m/s, ≤300 s).
4. **Inflation system mass:** add an inflation-system line (tanks/generator, valves, regulators, structure) and state whether it is jettisoned; recheck MASS-2 and D4.
5. **Heatshield:** record the TPS sizing basis for the 50–60 kg band once the entry corridor is set.
6. **Entry + inflate mode:** keep 10.5 W average but add peak actuator/pyro loads.

## 11. Proposed baseline delta (reference only; not applied)

| # | Field | Baseline | Proposed | Why |
|---|-------|----------|----------|-----|
| 1 | TRAJ-8 entry speed | ~10.7 km/s class hyperbolic | Keep; add EFPA design range | Finding 1 |
| 2 | EDI-2 peak load / heating | TBD % | Numeric peak-g and heat-flux limits tied to EFPA and β | Finding 1 |
| 3 | EDI-7 decelerator | Parachute or aero-only, TBD | Parachute, with descent speed during inflation stated | Findings 2, 3 |
| 4 | EDI-3 deploy altitude | Inflate near 50–60 km | Add release altitude, descent speed, and inflation time limits | Finding 3 |
| 5 | MASS-4 balloon + inflation | 35–45 kg | Separate envelope, helium, and inflation-system lines; state jettison | Finding 4 |
| 6 | MASS-2 entry dry stack | 150–200 kg | Recheck once inflation-system mass is booked | Finding 4 |
| 7 | MASS-3 heatshield | 50–60 kg, TBR | Record TPS sizing basis | Finding 5 |

## 12. Verification

- All arithmetic above was recomputed in Python from mass-budget.json, the VIRA table [E1], the Venus fact sheet [E2], and the cited reports.
- The entry integration reproduces the Pioneer Venus Large Probe peak load (287.5 g vs 288 g) and is within ~15% of the Flagship DRM values.
- All 6 source URLs in §1 returned HTTP 200 on 2026-12-18.
- Files changed: this note only. No site/content/data/*.json, docs/, or protected path is touched.
