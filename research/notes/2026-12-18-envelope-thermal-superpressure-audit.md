# Envelope audit: thermal environment, superpressure, film stress, and helium permeation

**Date:** 2026-12-18
**Reviewer:** Grok (agent). Independent review, proposal only; the founder decides and merges.
**Scope:** the super-pressure envelope of the AETHER / Cloudseeker balloon as described by site/content/data/specs.json (probe block), site/content/data/mass-budget.json (balloon line, Ø 6.6 m / 150 m³), site/content/data/risks.json (R-01), docs/requirements-baseline-v0.9.md (FLT-1…FLT-10, THM-1, ENV-4), docs/conops-v0.9.md §2, and docs/gate0-film-rfq.md (0.5–2 mil FEP / PFA candidates). Coupling to the mass-budget audit (#68) and mass-budget options (#69, ~Ø 7.5 m balloon in Options A/B).
**Status:** Audit note. **No baseline JSON or doc changed in this PR.** This file is deliberately the only change, so it cannot conflict with any other open PR. Architecture estimates only; no film, laminate, or vendor is selected or claimed, and no flight heritage is claimed for any candidate. No NASA affiliation.

Every number below was recomputed in Python from the baseline JSON on main and from the published tables and datasheets cited in §1.

**Why this subsystem:** sensor-suite (PR #63/#64), the Gate 2 ground-float BOM (#65), comms-link (#66/#67), mass-budget (#68/#69), site UI (#70), and power-budget (#71/#72) already have review notes. The envelope is the remaining subsystem that the program gates call decisive: docs/program-gates.md says the 30–90 day value "lives or dies on the envelope", and R-01 is the mission-killing materials risk. The Gate 2 note (#65) checked film stress only for the Ø 1.2 m Earth demonstrator. No note has checked the flight-scale Ø 6.6 m envelope for stress, superpressure, thermal swings, or helium loss.

## 0. Executive summary

- **Environment labels:** specs.json gives pressure_atm = 1 and a 0–60 °C band. On the VIRA low-latitude profile, 1 atm (1.01325 bar) is at **~50.4 km**, the 55 km design point is **0.5314 bar / 29.15 °C**, and 0–60 °C spans **~58.3 km down to ~52.0 km**, not the 50–60 km ops band (50 km is **77.35 °C**, 60 km is **−10.35 °C**).
- **Film-only envelope cannot carry a VEGA-class superpressure at flight scale.** Hoop stress σ = ΔP·r/(2·t). For Ø 6.6 m, 1 mil FEP reaches its 12 MPa yield at **184.7 Pa** and its 21 MPa break at **323.3 Pa**; 2 mil yields at **369.5 Pa** and breaks at **646.5 Pa**. VEGA flew at ~28–30 mbar (2,800–3,000 Pa). At 3,000 Pa the Ø 6.6 m film stress is **194.88 MPa** (1 mil) or **97.44 MPa** (2 mil), 9.3× or 4.6× the break stress.
- **Thermal swings:** at constant volume, a gas-temperature change of ΔT changes pressure by about P·ΔT/T. At 55 km, **1 K ≈ 175.8 Pa**. From zero superpressure, 1 mil FEP reaches yield after **+1.05 K** of gas heating and break after **+1.84 K**; 2 mil reaches yield after **+2.10 K** and break after **+3.68 K**. VEGA's 3,000 Pa corresponds to **17.07 K**.
- **Helium permeation:** with the published Teflon FEP helium permeability of 62 Barrer, a plain FEP envelope at Ø 6.6 m loses **~16.13%/day** (1 mil) or **~8.06%/day** (2 mil) of its helium at the 55 km internal pressure, **99.21%** or **91.10%** over 30 days. The small superpressure that 1 mil film can hold (184.7 Pa, 0.346% of fill) is lost in **~0.52 h**. VEGA, with a heavier Teflon-coated fabric shell, lost **<0.5%** over its ~46.5 h flight.
- **Heritage answer:** the JPL / ILC Dover / NASA Wallops Venus balloon laminate separates the functions: outer Teflon film for acid, an aluminum layer to reflect sunlight, a metalized Mylar layer "for helium gas retention", and Vectran fabric for strength; areal density **173 g/m²**. FLT-6 already says "fluoropolymer multilayer class", but no baseline document states a structural layer, a gas-barrier layer, a superpressure set point, or a numeric leak limit (FLT-8 is TBR).
- **Mass coupling:** at 173 g/m² the laminate weighs **23.67 kg** on Ø 6.6 m (within the 35–45 kg balloon + inflation line) but **30.57 kg** on the ~Ø 7.5 m balloon of #69 Options A/B. At VEGA-like ~300 g/m² it is **41.05 kg** (Ø 6.6 m) or **53.01 kg** (Ø 7.5 m), at or above the 45 kg top of the balloon line before inflation hardware and helium.

## 1. Sources (all returned HTTP 200 on 2026-12-18; quoted figures checked against the fetched text)

| Ref | Source | Date | What was taken |
|-----|--------|------|----------------|
| [E1] | Seiff et al., The Venus International Reference Atmosphere (VIRA), low-latitude table (0–30°), mirror: https://dennou-k.gfd-dennou.org/library/dcrtm/related-data/Venus/VIRA1.txt | 1985/86 | Temperature, pressure, density at 50–60 km |
| [E2] | NASA NSSDC, Venus Fact Sheet. https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html | Accessed 2026-12-18 | Solar irradiance 2601.3 W/m²; Bond albedo 0.77; radius 6051.8 km |
| [E3] | Chemours, Teflon FEP Fluoropolymer Film Properties Bulletin (C-10597, 4/25). https://www.teflon.com/en/-/media/files/teflon/teflon-fep-film-properties-bulletin.pdf | April 2025 | Density 2150 kg/m³; tensile at break 21 MPa; yield point 12 MPa; elastic modulus 480 MPa; gas permeability for 0.025 mm film at 25 °C (CO₂ 25.9 × 10³, H₂ 34.1 × 10³, N₂ 5.0 × 10³, O₂ 11.6 × 10³ cm³/m²·24 h·atm; helium not listed); solar transmission 96%; continuous service −240 to 205 °C |
| [E4] | Scholes & Ghosh, Review of Membranes for Helium Separation and Purification, Membranes 7(1):9. https://www.mdpi.com/2077-0375/7/1/9 | 2017 | Table 2: Teflon FEP He permeability **62 Barrer**, He/N₂ 25, He/CH₄ 44 |
| [E5] | Sagdeev et al., An Overview of the Soviet Vega Balloon Experiment and Studies of the Atmosphere of Venus, NASA TM-88516. https://ntrs.nasa.gov/api/citations/19870009888/downloads/19870009888.pdf | May 1986 | Shell "made of teflon fiber and coated with a teflon film"; Ø 3.4 m at nominal excess pressure 30 mbar; shell 12.5 kg with junctions; helium 2.0–2.1 kg; ~28 mbar excess at ceiling; ceiling pressure drifted from 535 to 620 mbar; each balloon lost **<0.5%** of its helium in flight; mean altitude drop ~500 m toward end of operation from helium diffusion |
| [E6] | Sagdeev, Russian Venus Missions (VEXAG Comparative Climatology presentation). https://www.lpi.usra.edu/vexag/meetings/ComparativeClimatology/presentations/05_Roald_Sagdeev_Russian_Venus_Missions.pdf | 2013 | VEGA deployed mass 21.5 kg = 12.5 kg balloon + tether, 6.9 kg gondola, 2.1 kg helium |
| [E7] | NASA Tech Briefs, Balloon for Long-Duration, High-Altitude Flight at Venus (NPO-43852; Hall, Kerzhanovich, Yavrouian et al.). https://ntrs.nasa.gov/api/citations/20090041268/downloads/20090041268.pdf | April 2007 | 5.5 m helium super-pressure balloon, 44 kg payload, ≥6 days at ~55 km; multilayer shell: outer PTFE (acid), aluminum (reflect sunlight), aluminized PET ("resists permeation by helium"), aromatic polyester fabric (strength) |
| [E8] | Venus Science and Technology Definition Team, Venus Flagship Mission Study Report (draft), §4.5.4. https://www.lpi.usra.edu/vexag/documents/reports/Venus-STDT-Report-0409.pdf | Draft 2009-04-03 | 55.5 km "moderate temperature environment (30°C)"; laminate: 25 µm Teflon outer, 30 nm aluminum, 25 µm metalized Mylar "for helium gas retention", Vectran fabric, urethane coat; areal density **173 g/m²**; 7.1 m vs 5.5 m prototype raises stress 30%, "structural safety margin of 3"; no thermal control needed for envelope or payload during float |
| [E9] | Dorrington, Venus Aerial Platform Options Reconsidered (IPPW). https://websites.isae-supaero.fr/IMG/pdf/69-ippw9-venus_dorrington.pdf | ~2012 | VEGA envelopes PTFE; VEGA nominal float 53.6 km (~53.5 kPa, 305 K); a 10 K step rise at VEGA 2 conditions gives ~3% volumetric expansion; helium temperature response to midday solar heating not yet accurately modeled |
| [E10] | Hall, Venus Balloons For High Altitude (VEXAG STIM). https://www.lpi.usra.edu/vexag/meetings/STIM/presentations/Hall_Venus%20balloons%20for%20high%20altitude%2024January2013%20final.pdf | 2013-01-24 | VEGA "Teflon-like coated fabric material", ambient ~30 °C; VEGA material ~300 g/m²; superpressure balloon is constant volume and "changes pressure when heated" |

Internal references: PR #65 Gate 2 note (Ø 1.2 m stress check), PR #68 mass-budget audit (55 km buoyancy), PR #69 mass-budget options (~Ø 7.5 m).

Constants: 1 atm = 101,325 Pa; 1 mil = 25.4 µm; R = 8.314462618 J/(mol·K); M(He) = 4.0026 g/mol; STP molar volume 22.414 L/mol; 1 Barrer = 10⁻¹⁰ cm³(STP)·cm/(cm²·s·cmHg); 1 atm = 76 cmHg.

## 2. What checks out

| Check | Result |
|-------|--------|
| Geometry | Ø 6.6 m sphere: V = **150.53 m³**, A = **136.85 m²**, V/A = R/3 = **1.100 m**. Consistent with mass-budget.json. |
| 55 km state | VIRA [E1]: 302.3 K = **29.15 °C**, 0.5314 bar, 0.9207 kg/m³. Matches the Flagship "moderate temperature environment (30°C)" at 55.5 km [E8] and VEGA ambient ~30 °C [E10]. specs.json temperature_range_c [0, 60] brackets it. |
| Helium fill | Ideal-gas helium in 150.53 m³ at 0.5314 bar, 302.3 K: **12.74 kg** at zero superpressure, reproducing the ~12.7 kg in PR #68. |
| VEGA helium | VEGA gives 19.6 m³ at zero excess pressure and 2.0–2.1 kg helium [E5, E6]. Ideal gas at 535 mbar + 28 mbar and 305 K gives **1.74 kg** for 19.6 m³, ~13–17% below the published mass. The published helium mass is therefore not used as an input; AETHER helium is computed from its own geometry and the VIRA 55 km state. |
| Film areal density | 1 mil FEP = 2150 kg/m³ × 25.4 µm = **54.61 g/m²**; 2 mil = **109.22 g/m²** [E3]. |
| Service temperature | FEP continuous service −240 to 205 °C [E3] covers the whole 50–60 km VIRA range (−10.35 to 77.35 °C). |

## 3. Finding 1: the specs.json pressure and temperature labels do not match 55 km

| Altitude | VIRA T | VIRA P | VIRA ρ |
|---------:|-------:|-------:|-------:|
| 50 km | 77.35 °C | 1.0660 bar | 1.5940 kg/m³ |
| 52 km | 60.15 °C | 0.8167 bar | 1.2840 kg/m³ |
| 55 km | **29.15 °C** | **0.5314 bar** | 0.9207 kg/m³ |
| 58 km | 2.05 °C | 0.3306 bar | 0.6289 kg/m³ |
| 60 km | −10.35 °C | 0.2357 bar | 0.4694 kg/m³ |

- specs.json pressure_atm = 1 equals 1.01325 bar, which VIRA places at **~50.4 km**, the bottom edge of the ops band, not the 55 km target (0.5314 bar, **0.52 atm**).
- specs.json temperature_range_c [0, 60] corresponds to **~58.3 km (0 °C)** to **~52.0 km (60 °C)**. Over 50–60 km the VIRA range is **−10.35 °C to 77.35 °C**. FLT-3 repeats "0–60 °C band at ops altitude".
- Effect: an envelope or gondola qualification range copied from these labels would miss the hot end near 50 km and the cold end near 60 km. Gas temperature matters directly for superpressure (§5).

## 4. Finding 2: a film-only FEP envelope at Ø 6.6 m yields at a few hundred pascals of superpressure

Sphere hoop stress σ = ΔP·r / (2·t). Chemours lists FEP yield at **12 MPa** and break at **21 MPa** [E3]; seams are usually weaker than parent film, so these are upper bounds, as in the PR #65 Gate 2 check.

| Envelope | t | σ at 500 Pa | σ at 1,000 Pa | σ at 3,000 Pa (VEGA-class) | ΔP at yield (12 MPa) | ΔP at break (21 MPa) | ΔP at break / 3 |
|----------|--:|-----------:|-------------:|--------------------------:|--------------------:|--------------------:|---------------:|
| Ø 6.6 m, 0.5 mil | 12.7 µm | 64.96 MPa | 129.92 MPa | 389.76 MPa | 92.4 Pa | 161.6 Pa | 53.9 Pa |
| Ø 6.6 m, 1 mil | 25.4 µm | 32.48 MPa | 64.96 MPa | **194.88 MPa** | **184.7 Pa** | **323.3 Pa** | 107.8 Pa |
| Ø 6.6 m, 2 mil | 50.8 µm | 16.24 MPa | 32.48 MPa | **97.44 MPa** | **369.5 Pa** | **646.5 Pa** | 215.5 Pa |
| Ø 7.5 m (#69 A/B), 1 mil | 25.4 µm | 36.91 MPa | 73.82 MPa | 221.46 MPa | 162.6 Pa | 284.5 Pa | 94.8 Pa |
| Ø 7.5 m (#69 A/B), 2 mil | 50.8 µm | 18.45 MPa | 36.91 MPa | 110.73 MPa | 325.1 Pa | 569.0 Pa | 189.7 Pa |

"Break / 3" is shown only as a reference for a safety factor of 3, the margin the Flagship study cites for its 5.5 m prototype [E8]; it is not a proposed allowable.

- VEGA held ~28–30 mbar = 2,800–3,000 Pa [E5] because its shell was Teflon fiber fabric coated with Teflon film [E5], not plain film. Its shell plus junctions, 12.5 kg over 36.32 m², is ~344 g/m²; Hall gives ~300 g/m² [E10].
- The Gate 0 film RFQ lists 0.5–2 mil FEP / PFA as candidate films. Those gauges are fine as the acid-resistant outer layer of a laminate, but at Ø 6.6 m they cannot be the pressure-carrying layer for any superpressure above a few hundred pascals.
- Larger balloons are worse: stress scales with radius, so the ~Ø 7.5 m balloon in #69 Options A/B lowers every ΔP limit by 6.6/7.5 = 12%. The Flagship study notes the same scaling: 7.1 m vs its 5.5 m prototype is a 30% stress increase [E8].

## 5. Finding 3: gas-temperature swings of 1–4 K use up the film's superpressure range

For a closed, constant-volume balloon with constant gas amount, P_gas/T_gas is constant. If the night-side gas is at ambient temperature with zero superpressure, heating the gas by ΔT raises superpressure by ΔP = P_a·ΔT/T_a. At 55 km (P_a = 53,140 Pa, T_a = 302.3 K), **1 K ≈ 175.8 Pa**.

| Gas heating above ambient | ΔP | σ, Ø 6.6 m, 1 mil | σ, Ø 6.6 m, 2 mil |
|--------------------------:|---------:|------------------:|------------------:|
| 1 K | 175.8 Pa | 11.42 MPa (95% of yield) | 5.71 MPa |
| 2 K | 351.6 Pa | 22.84 MPa (above 21 MPa break) | 11.42 MPa |
| 5 K | 878.9 Pa | 57.10 MPa | 28.55 MPa |
| 10 K | 1,757.9 Pa | 114.19 MPa | 57.10 MPa |
| 17.07 K | 3,000.0 Pa | 194.88 MPa | 97.44 MPa |

| Limit, Ø 6.6 m | ΔP | Gas heating from zero SP to reach it |
|----------------|---------:|-----------------:|
| 1 mil, break / 3 | 107.8 Pa | 0.61 K |
| 1 mil, yield | 184.7 Pa | **1.05 K** |
| 1 mil, break | 323.3 Pa | **1.84 K** |
| 2 mil, yield | 369.5 Pa | **2.10 K** |
| 2 mil, break | 646.5 Pa | **3.68 K** |
| VEGA-class 3,000 Pa | 3,000 Pa | 17.07 K |

The same table read in reverse applies at night: a balloon that ends the day at its yield superpressure loses all superpressure after cooling of about the same ΔT, and a slack super-pressure balloon loses altitude stability in downdrafts [E9].

Context:
- Dorrington notes that a 10 K step at VEGA 2 conditions gives ~3% volumetric expansion (10/305 K = 3.28%), and that no sufficiently accurate model of helium temperature under midday Venus solar heating had been published [E9]. So the day-night gas-temperature swing at 55 km is **not established here**; the table shows how little swing a film-only envelope tolerates.
- Clear FEP transmits **96%** of solar radiation [E3], so it absorbs little sunlight directly, but sunlight passing into the balloon and infrared from the planet and clouds still heat the gas. The Venus balloon laminate adds a 30 nm aluminum layer specifically "to provide a highly reflective surface for visible light, thereby minimizing the solar heating at Venus" [E8]; the JPL Tech Briefs shell likewise uses aluminum "that reflects sunlight to minimize heating" [E7].
- A structural fabric layer changes the picture: it raises the allowable ΔP and also stretches under load, which partly relieves pressure. No fabric stiffness or strength data are cited here, so no laminate stress margin is computed.

## 6. Finding 4: plain FEP does not retain helium for 30–90 days at flight scale

Chemours lists FEP gas permeability for CO₂, H₂, N₂, and O₂ but not helium [E3]. The membranes review gives Teflon FEP helium permeability **62 Barrer** [E4]. Converted for 1 mil (25.4 µm) at 1 atm differential, that is **160,282 cm³(STP)/(m²·day·atm)**; 2 mil is half, **80,141**. For comparison, Chemours' 1 mil values correspond to 13.19 Barrer (H₂), 10.02 Barrer (CO₂), 4.49 Barrer (O₂), and 1.93 Barrer (N₂).

Model: pure helium inside at the 55 km ambient pressure (0.5314 bar = 0.5245 atm; superpressure of a few hundred Pa changes this by <1%), no helium outside, 25 °C permeability applied at 29 °C, permeation proportional to the internal partial pressure so the inventory decays exponentially. Real seams, folds, and pinholes would add loss, so treat this as the diffusion-only case.

| Case | Loss rate | Loss in 30 d | Loss in 90 d | Time to lose the film's own yield-level SP margin |
|------|----------:|-------------:|-------------:|-----------------:|
| Ø 6.6 m, 1 mil FEP | **16.13%/day** (513.2 mol/day) | **99.21%** | ~100.00% | 184.7 Pa (0.346%): **0.52 h** |
| Ø 6.6 m, 2 mil FEP | **8.06%/day** (256.6 mol/day) | **91.10%** | 99.93% | 369.5 Pa (0.690%): **2.06 h** |
| Ø 7.5 m, 1 mil FEP | 14.19%/day | 98.58% | ~100.00% | 162.6 Pa: 0.52 h |
| Ø 7.5 m, 2 mil FEP | 7.10%/day | 88.10% | 99.83% | 325.1 Pa: 2.06 h |
| VEGA flown shell [E5] | <0.5% over ~46.5 h, i.e. <0.258%/day | <7.74% (linear upper bound) | <23.23% (linear upper bound) | — |

- Even if a film-only balloon were allowed a VEGA-class 3,000 Pa superpressure (which §4 shows it cannot hold), Ø 6.6 m 1 mil would lose that margin (5.344% of fill) in **8.17 h**, and 2 mil in **16.35 h**.
- VEGA lost <0.5% of its helium over its flight and its ceiling pressure drifted from 535 to 620 mbar [E5]. On VIRA that pressure change is **~1.00 km** (54.96 → 53.96 km) with a density increase of **12.07%**; the TM separately reports a mean altitude drop of ~500 m toward the end of operation from helium diffusion [E5]. The VEGA flight was ~46.5 h, only **6.46%** of a 30-day mission.
- The heritage laminates include a dedicated gas barrier: "an aluminized polyethylene terephthalate layer that resists permeation by helium" [E7], and "a 25 µm thick metalized Mylar film for helium gas retention" [E8].
- Limits of this estimate: the 62 Barrer value comes from a secondary compilation (its cited source is a handbook), temperature dependence is not applied, and no measured helium permeation for a candidate multilayer exists in the repo. A Gate 1 / Gate 2 helium-leak measurement on the chosen laminate is the way to replace it.

## 7. Finding 5: envelope mass depends on the laminate, and the balloon line may not cover a heavier one

| Envelope material | Areal density | Ø 6.6 m (136.85 m²) | Ø 7.5 m (176.71 m²) |
|-------------------|--------------:|--------------------:|--------------------:|
| 1 mil FEP film only | 54.61 g/m² | 7.47 kg | 9.65 kg |
| 2 mil FEP film only | 109.22 g/m² | 14.95 kg | 19.30 kg |
| Flagship laminate [E8] | 173 g/m² | **23.67 kg** | **30.57 kg** |
| VEGA-like material [E10] | ~300 g/m² | **41.05 kg** | **53.01 kg** |

- mass-budget.json books "Fluoropolymer balloon + inflation" at **35–45 kg**. Film-only and 173 g/m² laminate envelopes fit on Ø 6.6 m; the 173 g/m² laminate on Ø 7.5 m (30.57 kg) leaves only 4.43–14.43 kg for seams, tapes, fittings, and inflation hardware.
- A VEGA-like ~300 g/m² envelope is 41.05 kg on Ø 6.6 m (leaving ≤3.95 kg within 45 kg) and 53.01 kg on Ø 7.5 m, **8.01 kg above** the 45 kg top of the line before hardware.
- Areas exclude gore overlaps, seams, tapes, and end fittings. Helium is **12.74 kg** on Ø 6.6 m and **18.69 kg** on Ø 7.5 m at zero superpressure, and is part of the floating mass (PR #68).
- materials-acid-resistance.md already says to adjust the balloon mass line only with measured areal density; the laminate choice from Gate 0/1 therefore feeds D4.

## 8. Gondola thermal (THM-1)

THM-1 says "Instruments within cal range during float" with no numeric temperature limits, and the ICD lists T-01/T-02 as TBD. The Flagship study states that float conditions are "fairly constant and uniform and at benign temperatures" and that no thermal control was required for its envelope or payload during float [E8]. No gondola thermal finding is quantified here because the baseline has no gondola size, coating, or allowable range to check against. Suggested follow-up: state numeric THM-1 limits and a gondola surface finish before the Gate 4 thermal model.

## 9. Risks

1. **Envelope architecture undefined:** FLT-6 names a "fluoropolymer multilayer class", but no document assigns strength, gas barrier, solar reflection, and acid protection to layers. A film-only interpretation fails §4 and §6.
2. **No superpressure set point:** no baseline value exists for flight superpressure; VEGA-class values are far beyond film limits at Ø 6.6 m.
3. **No numeric leak limit:** FLT-8 is "Compatible with ≥30 d super-pressure ops" (TBR). For a super-pressure balloon the relevant limit is loss of the superpressure margin, not total helium.
4. **Environment labels:** specs.json 1 atm and 0–60 °C do not describe 55 km or the 50–60 km band (§3).
5. **Thermal swing unknown:** day-night gas heating at 55 km is not modeled [E9]; film-only envelopes tolerate only ~1–4 K (§5).
6. **Mass coupling:** laminate areal density can push the balloon + inflation line and the floating mass (D4).

## 10. Founder decisions (D6, proposal only)

1. **Envelope architecture:** confirm FLT-6 as a laminate with separate structural (fabric), helium-barrier (metalized film), reflective, and acid-protection (fluoropolymer) layers, as in the JPL / ILC Dover / NASA Wallops heritage [E7, E8]; or record why a film-only envelope is acceptable.
2. **Flight superpressure:** set a design superpressure range and a safety factor, then size the structural layer to it. Do not carry the Gate 2 ground-test cap (≤500 Pa, D2) over as the flight value without analysis.
3. **Leak limit (FLT-8):** define the limit as the helium loss that consumes the minimum superpressure over 30 d (goal 90 d), and add a helium permeation / leak measurement on the chosen laminate to Gate 1 or Gate 2.
4. **Environment labels:** correct specs.json / FLT-3 to the VIRA 55 km state (0.5314 bar, 29.15 °C) and state the 50–60 km range (−10.35 °C to 77.35 °C, 1.0660 to 0.2357 bar), or mark the current labels as approximate.
5. **Thermal swing:** commission or approximate a day/night gas-temperature estimate for 55 km before fixing superpressure margins.
6. **Mass:** once a laminate areal density is measured, update the balloon line and recheck D4 (#69), especially for the ~Ø 7.5 m balloon.

## 11. Proposed baseline delta (reference only; not applied)

| # | Field | Baseline | Proposed | Why |
|---|-------|----------|----------|-----|
| 1 | specs.json pressure_atm | 1 | 0.52 atm (0.5314 bar) at 55 km, with 50–60 km range 1.0660–0.2357 bar | Finding 1 |
| 2 | specs.json temperature_range_c | [0, 60] | [−10, 77] for 50–60 km, or state 29 °C at 55 km | Finding 1 |
| 3 | FLT-6 envelope materials | Fluoropolymer multilayer class | Laminate with named structural, helium-barrier, reflective, and acid layers | Findings 2, 4 |
| 4 | New: flight superpressure | — | Design range + safety factor, set with the structural layer | Findings 2, 3 |
| 5 | FLT-8 leak rate | ≥30 d, TBR | Numeric helium-loss limit tied to minimum superpressure, 30 d / 90 d | Finding 4 |
| 6 | MASS-4 balloon + inflation | 35–45 kg | Recheck against measured laminate areal density (173 g/m² heritage → 23.67 kg on Ø 6.6 m, 30.57 kg on Ø 7.5 m) | Finding 5 |
| 7 | THM-1 gondola thermal | Qual range, no numbers | Numeric limits + surface finish | §8 |

## 12. Verification

- All arithmetic above was recomputed in Python from specs.json, mass-budget.json, the VIRA table [E1], and the cited datasheets.
- All 10 source URLs in §1 returned HTTP 200 on 2026-12-18.
- Files changed: this note only. No site/content/data/*.json, docs/, or protected path is touched.
