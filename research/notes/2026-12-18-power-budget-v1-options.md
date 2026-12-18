# Power-budget v1: corrective baseline options (A / B / C)

**Date:** 2026-12-18
**Author:** Grok (agent). Proposal only; the founder picks, and the founder merges.
**Builds on:** the power-budget audit in PR #71 (\`research/notes/2026-12-18-power-budget-audit.md\`, branch \`grok/power-budget-audit\`, head \`ce1333f\`), using its corrected solar-relative night.
**Scope:** decision options for \`site/content/data/power-budget.json\` (v1.0, 2026-11-16) and \`docs/power-budget-v1.md\`, with PWR-1…PWR-5 in \`docs/requirements-baseline-v0.9.md\`. Coupling to D1 sensor suite (PR #63/#64) and D4 mass budget (PR #68/#69).
**Status:** Options note. **No baseline JSON or doc changed in this PR.** \`site/content/data/power-budget.json\` stays as it is until the founder picks A, B, or C and a later PR applies the choice. This file is deliberately the only change, so it cannot conflict with PR #71 or any other open PR. Architecture estimates only; no cell, battery, panel, or vendor is selected or claimed. No NASA affiliation.

Every number below was recomputed in Python from \`power-budget.json\` and \`sensor-suite.json\` on \`main\` and from the PR #71 inputs (scripts kept on the agent box under \`/workspace/powerbudget-v1/\`).

## 0. Executive summary

- PR #71 found three problems in the v1 power budget: the ~50–60 h night assumes ~89–107 m/s zonal wind, while VEGA-measured 66–69 m/s at 53–54 km gives a **73.20–76.35 h** equatorial night (solar-relative); the stored **28 W** peak on ~0.25 m² is **112 W/m²**, while the notes say ~200 W/m²; and at 28 W the D1 case "AFN 40 W at ≤8% day duty" misses dayside closure by **0.48 W**.
- **Option A:** reconcile the 0.25 m² patch to the documented ~200 W/m² (**50 W** peak, **25.0 W** dayside average) and upsize the battery to **550–600 Wh** at 50% DoD. All eight D1 dayside cases close at 3.6 W night draw (smallest margin **+1.48 W**). 600 Wh gives 25.2–36.5 Wh spare at 50% DoD; 550 Wh leaves only **0.16 Wh** at the 76.35 h end. Mass **+0.79 to +1.33 kg**. Does not cover the 5.4 W AFN-night sensitivity at 50% DoD.
- **Option B:** keep 112 W/m² (28 W peak, 14.0 W dayside average) and the 400 Wh battery, accepting **65.9–68.7% DoD**. Dayside closes for the baseline (+1.72 W) and AFN 40 W at 8% + MEMS-A (+0.08 W), but not for AFN 40 W at 8% (**−0.48 W**). Mitigations: cap AFN day duty at **≤6.81%**, or enlarge the patch to **≥0.2585 m²** (0.27–0.30 m² gives +0.64 to +2.32 W). Cycle count is low (~4.7–4.9 night cycles per 30 d). **Zero margin** if night draw rises above 3.6 W: the 5.4 W AFN-night case needs 395.3–412.3 Wh, 98.8–103.1% DoD.
- **Option C:** keep 112 W/m², enlarge the patch to **0.40–0.45 m²** (**44.8–50.4 W** peak, **22.4–25.2 W** dayside average), and size the battery at 50% DoD: **550–600 Wh** for 3.6 W night draw, or **825–850 Wh** if the 5.4 W AFN-night sensitivity must also hold 50% DoD. 0.45 m² closes every D1 dayside case at 3.6 W night draw; 0.40 m² misses AFN 40 W at 25% + ORIGIN by 1.12 W. Mass **+2.09 to +5.03 kg**.

## 1. Sources (same eight primary sources as PR #71; all returned HTTP 200 again on 2026-12-18)

| Ref | Source | What was taken |
|-----|--------|----------------|
| [P1] | Landis & Haag, *Analysis of Solar Cell Efficiency for Venus Atmosphere and Surface Missions*, NASA NTRS 20150016298. https://ntrs.nasa.gov/api/citations/20150016298/downloads/20150016298.pdf | 55 km array output **404.4 W/m²** (29% AMO array, Sun near zenith) |
| [P2] | JPL FY23 SRTD poster R22021, Dawson, MacFarland, Schwartz, *Solar Array Technology for Venus Cloud Environments*. https://www.jpl.nasa.gov/site/research/media/posters/2023/R22021p.pdf | First-batch average **35.7 mW/cm² = 357 W/m²** at 51.5 km spectrum; panel-level 41.0 W/kg (design), 39.8 W/kg (first-batch cells) |
| [P3] | Sagdeev et al., *An Overview of the Soviet Vega Balloon Experiment…*, NASA TM-88516. https://ntrs.nasa.gov/api/citations/19870009888/downloads/19870009888.pdf | Float 53–54 km; mean zonal velocity **69 m/s (Vega 1)**, **66 m/s (Vega 2)** |
| [P4] | NASA PDS Atmospheres Node, Vega balloon summary. https://atmos.nmsu.edu/data_and_services/atmospheres_data/VENUS/vega.html | Lithium primary batteries ~1 kg, 250 W-hr (heritage only) |
| [P5] | NASA NSSDC, *Venus Fact Sheet*. https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html | Radius 6051.8 km; solar day 2802.0 h |
| [P6] | VIRA low-latitude table (mirror). https://dennou-k.gfd-dennou.org/library/dcrtm/related-data/Venus/VIRA1.txt | 55 km: 302.3 K (~29 °C) |
| [P7] | NASA, *State-of-the-Art of Small Spacecraft Technology*, NASA/TP-20250000142, Table 3-4. https://ntrs.nasa.gov/api/citations/20250000142/downloads/SOA%202025_Final.pdf | Flown 18650 cells **191 Wh/kg** (LG B3, MarCO) |
| [P8] | EaglePicher LP33099 60 Ah aerospace cell datasheet. https://eaglepicher.com/sites/default/files/LP33099%2060Ah%20Space%20Cell%20%200325_0.pdf | **150 Wh/kg**, >2000 cycles at 100% DOD (20 °C) |
| [S] | Sensor-suite review, PR #63/#64, \`research/notes/2026-12-16-sensor-suite-review.md\` on \`main\` | AFN ~40 W operating; ORIGIN 36 W; MEMS-A 1 W; mini TLS 14 W average |
| [M] | Mass-budget options, PR #69, \`research/notes/2026-12-17-mass-budget-v1-options.md\` | Ø 6.6 m: ≥30% margin at 55 km needs floating hardware ≤ 93.9 kg vs 100–135 kg band; Ø ~7.5 m for the top of the band |

No new URL is cited. Constants: equatorial night = half the solar-relative circumnavigation; charge factor 0.85; DoD target 50%; dayside cosine 0.5, all as in the baseline and PR #71.

## 2. Anchored inputs (PR #71 at \`ce1333f\`)

**Night duration, solar-relative.** Circumference at 55 km = 2π × (6051.8 + 55) = **38,370.2 km** [P5]. The sub-solar point moves prograde relative to the surface at 2π × 6106.8 km / 2802.0 h = **3.80 m/s** [P5], opposite the retrograde superrotation, so the solar-relative speed is 66–69 + 3.80 m/s.

| VEGA case | Surface-relative [P3] | Solar-relative | Circuit | Equatorial night (half) |
|---|---:|---:|---:|---:|
| Vega 1 | 69 m/s | **72.80 m/s** | **146.40 h** (6.10 d) | **73.20 h** |
| Vega 2 | 66 m/s | **69.80 m/s** | **152.69 h** (6.36 d) | **76.35 h** |

**Night energy and storage.**

| Night draw | Night energy, 73.20 → 76.35 h | Nameplate for 50% DoD | DoD on 400 Wh |
|---|---:|---:|---:|
| 3.6 W (baseline \`float_night\`) | **263.5 → 274.8 Wh** | **527.0 → 549.7 Wh** | **65.9 → 68.7%** |
| 5.4 W (AFN keep-alive at 40 W × 0.05, sensitivity) | **395.3 → 412.3 Wh** | **790.6 → 824.5 Wh** | **98.8 → 103.1%** |

**Dayside.** Recharge power = night draw / 0.85 = **4.24 W** at 3.6 W and **6.35 W** at 5.4 W, independent of night length because the equatorial dayside equals the night. Dayside need = day load + recharge. Mode averages reproduce: float day **8.04 W**, float night **3.60 W**.

| Patch output reference | Output | 0.25 m² peak | Dayside avg (× 0.5) |
|---|---:|---:|---:|
| Baseline stored (28 W / 0.25 m²) | **112 W/m²** | 28.0 W | 14.0 W |
| Baseline notes / \`docs/power-budget-v1.md\` | **~200 W/m²** | 50.0 W | 25.0 W |
| JPL FY23, cell level [P2] | 357 W/m² | 89.3 W | 44.6 W |
| Landis & Haag, 55 km, array level [P1] | 404.4 W/m² | 101.1 W | 50.6 W |

**D1 science cases** (day load; ORIGIN and MEMS-A replace the baseline MS line 8.0 W × 0.08 = 0.64 W at the same 0.08 duty; mini TLS 14 W at the baseline TLS duty 0.20 replaces 0.70 W):

| Science case | Day load | Need (3.6 W night) | Need (5.4 W night) |
|---|---:|---:|---:|
| Baseline v1 | 8.04 W | 12.28 W | 14.39 W |
| AFN 40 W at 8% | 10.24 W | 14.48 W | 16.59 W |
| AFN 40 W at 8% + MEMS-A 1 W | 9.68 W | 13.92 W | 16.03 W |
| AFN 4 W at 25% + ORIGIN 36 W | 10.28 W | 14.52 W | 16.63 W |
| AFN 40 W at 8% + ORIGIN 36 W | 12.48 W | 16.72 W | 18.83 W |
| AFN 40 W at 8% + ORIGIN 36 W + mini TLS 14 W | 14.58 W | 18.82 W | 20.93 W |
| AFN 40 W at 25% | 17.04 W | 21.28 W | 23.39 W |
| AFN 40 W at 25% + ORIGIN 36 W | 19.28 W | 23.52 W | 25.63 W |

## 3. Option A: reconcile the 0.25 m² patch to the documented ~200 W/m² derate; 550–600 Wh battery at 50% DoD

**Generation.** 200 W/m² × 0.25 m² = **50.0 W** peak; × 0.5 = **25.0 W** dayside average. This changes the stored value to match the notes; it does not enlarge the patch. 200 W/m² is 56.0% of 357 W/m² [P2] and 49.5% of 404.4 W/m² [P1], so a documented derate chain is still needed.

| Science case | Need (3.6 W night) | Margin vs 25.0 W | Need (5.4 W night) | Margin vs 25.0 W |
|---|---:|---:|---:|---:|
| Baseline v1 | 12.28 W | **+12.72 W (+103.7%)** | 14.39 W | +10.61 W (+73.7%) |
| AFN 40 W at 8% | 14.48 W | **+10.52 W (+72.7%)** | 16.59 W | +8.41 W (+50.7%) |
| AFN 40 W at 8% + MEMS-A 1 W | 13.92 W | **+11.08 W (+79.7%)** | 16.03 W | +8.97 W (+55.9%) |
| AFN 4 W at 25% + ORIGIN 36 W | 14.52 W | **+10.48 W (+72.2%)** | 16.63 W | +8.37 W (+50.3%) |
| AFN 40 W at 8% + ORIGIN 36 W | 16.72 W | **+8.28 W (+49.6%)** | 18.83 W | +6.17 W (+32.7%) |
| AFN 40 W at 8% + ORIGIN 36 W + mini TLS 14 W | 18.82 W | **+6.18 W (+32.9%)** | 20.93 W | +4.07 W (+19.4%) |
| AFN 40 W at 25% | 21.28 W | **+3.72 W (+17.5%)** | 23.39 W | +1.61 W (+6.9%) |
| AFN 40 W at 25% + ORIGIN 36 W | 23.52 W | **+1.48 W (+6.3%)** | 25.63 W | **−0.63 W (−2.5%)** |

**Storage.**

| Battery | Usable at 50% | 3.6 W night: DoD, 73.20 → 76.35 h | Spare at 50%, 73.20 → 76.35 h | 5.4 W night: DoD, 73.20 → 76.35 h | Cell mass at 150 Wh/kg [P8] | at 191 Wh/kg [P7] |
|---|---:|---:|---:|---:|---:|---:|
| 400 Wh (baseline) | 200 Wh | 65.9 → 68.7% | −63.5 → −74.8 Wh | 98.8 → 103.1% | 2.67 kg | 2.09 kg |
| 550 Wh | 275 Wh | 47.9 → **50.0%** | +11.5 → **+0.16 Wh** | 71.9 → 75.0% | 3.67 kg (**+1.00 kg**) | 2.88 kg (**+0.79 kg**) |
| 600 Wh | 300 Wh | 43.9 → 45.8% | +36.5 → +25.2 Wh | 65.9 → 68.7% | 4.00 kg (**+1.33 kg**) | 3.14 kg (**+1.05 kg**) |

- **Dayside:** closes all eight D1 cases at 3.6 W night draw, including AFN 40 W at 8% (+10.52 W) and ORIGIN cases. If the 5.4 W AFN-night sensitivity applies, the worst case (AFN 40 W at 25% + ORIGIN) misses by 0.63 W.
- **Storage:** 550 Wh holds ≤50% DoD for the 3.6 W night, but with essentially no spare at 76.35 h (0.16 Wh, DoD 49.97%). **600 Wh** is the robust end (+25.2 Wh spare at 76.35 h). Neither holds 50% DoD for the 5.4 W AFN-night case, which needs 790.6–824.5 Wh.
- **Cost:** +0.79 to +1.33 kg of cells, and the option depends on the ~200 W/m² derate being real for a cloud-deck patch. Entry energy (25.2 Wh) is 9.2% of 275 Wh and 8.4% of 300 Wh usable.

## 4. Option B: keep 112 W/m² (28 W peak on 0.25 m²) and the 400 Wh battery; accept ~66–69% DoD

**Storage.** 3.6 W night: **65.9–68.7% DoD** on 400 Wh. Night cycles: circuit 146.40–152.69 h gives **4.72–4.92 cycles per 30 d** and **14.15–14.75 per 90 d**. [P8] quotes >2000 cycles at 100% DoD at 20 °C, and VIRA 55 km is ~29 °C [P6], so the deeper DoD is plausible if the chosen cell is qualified for it; life at ~66–69% DoD is not assessed here.

**Zero-margin warning.** 400 Wh runs out at a night draw of 400 / 76.35 h = **5.24 W** (long end) to 400 / 73.20 h = **5.46 W** (short end); 80% DoD is reached at **4.19–4.37 W**. The 5.4 W AFN-night sensitivity needs **395.3–412.3 Wh**, i.e. **98.8–103.1% DoD**, so Option B has no room for a higher night draw.

**Dayside at 14.0 W.**

| Science case | Need (3.6 W night) | Margin vs 14.0 W | Area needed at 112 W/m² | Need (5.4 W night) | Margin vs 14.0 W |
|---|---:|---:|---:|---:|---:|
| Baseline v1 | 12.28 W | **+1.72 W (+14.1%)** | 0.2192 m² | 14.39 W | −0.39 W (−2.7%) |
| AFN 40 W at 8% | 14.48 W | **−0.48 W (−3.3%)** | 0.2585 m² | 16.59 W | −2.59 W (−15.6%) |
| AFN 40 W at 8% + MEMS-A 1 W | 13.92 W | **+0.08 W (+0.6%)** | 0.2485 m² | 16.03 W | −2.03 W (−12.7%) |
| AFN 4 W at 25% + ORIGIN 36 W | 14.52 W | **−0.52 W (−3.6%)** | 0.2592 m² | 16.63 W | −2.63 W (−15.8%) |
| AFN 40 W at 8% + ORIGIN 36 W | 16.72 W | **−2.72 W (−16.2%)** | 0.2985 m² | 18.83 W | −4.83 W (−25.7%) |
| AFN 40 W at 8% + ORIGIN 36 W + mini TLS 14 W | 18.82 W | **−4.82 W (−25.6%)** | 0.3360 m² | 20.93 W | −6.93 W (−33.1%) |
| AFN 40 W at 25% | 21.28 W | **−7.28 W (−34.2%)** | 0.3799 m² | 23.39 W | −9.39 W (−40.2%) |
| AFN 40 W at 25% + ORIGIN 36 W | 23.52 W | **−9.52 W (−40.5%)** | 0.4199 m² | 25.63 W | −11.63 W (−45.4%) |

**Mitigations for the −0.48 W AFN 40 W at 8% deficit** (3.6 W night):

1. **Cap AFN day duty.** Non-AFN day loads are 8.04 − 1.00 = 7.04 W. Closure needs 7.04 + 40·d + 4.24 ≤ 14.0, so d ≤ **6.81%**.

| AFN day duty (AFN 40 W) | Day load | Need | Margin vs 14.0 W |
|---:|---:|---:|---:|
| 6.0% | 9.44 W | 13.68 W | +0.32 W |
| 6.5% | 9.64 W | 13.88 W | +0.12 W |
| 6.8% | 9.76 W | 14.00 W | +0.005 W |
| 7.0% | 9.84 W | 14.08 W | −0.08 W |
| 8.0% | 10.24 W | 14.48 W | −0.48 W |

   With ORIGIN 36 W, the AFN day duty cap falls to **≤1.21%**, so a duty cap does not rescue the ORIGIN cases.
2. **Enlarge the patch slightly** at the same 112 W/m²: AFN 40 W at 8% needs **≥0.2585 m²**.

| Patch | Peak | Dayside avg | Baseline v1 | AFN 40 W at 8% | AFN 40 W at 8% + MEMS-A | AFN 4 W + ORIGIN | AFN 40 W at 8% + ORIGIN |
|---|---:|---:|---:|---:|---:|---:|---:|
| 0.27 m² | 30.2 W | 15.12 W | +2.84 W | **+0.64 W** | +1.20 W | +0.60 W | −1.60 W |
| 0.30 m² | 33.6 W | 16.80 W | +4.52 W | **+2.32 W** | +2.88 W | +2.28 W | +0.08 W |

   Extra array mass, using the [P1]/[P2] panel areal density 357/41.0 to 404.4/39.8 = **8.71–10.16 kg/m²** (indicative; no panel design exists): 0.27 m² **+0.17 to +0.20 kg**, 0.30 m² **+0.44 to +0.51 kg**.

- **Cost:** no battery mass change, but it accepts ~66–69% DoD, cuts AFN day duty or adds 0.02–0.05 m² of patch for the D1 AFN case, leaves ORIGIN cases short unless the patch grows to ~0.30 m² (AFN 8% + ORIGIN) or more, and has no margin against a night draw above 3.6 W.

## 5. Option C: keep 112 W/m², enlarge the patch to 0.40–0.45 m², 550–850 Wh battery at 50% DoD

**Generation at 112 W/m².**

| Patch | Peak | Dayside avg | Half-angle on Ø 6.6 m sphere | Share of sphere area |
|---|---:|---:|---:|---:|
| 0.25 m² (baseline) | 28.0 W | 14.00 W | 4.90° | 0.18% |
| 0.40 m² | 44.8 W | 22.40 W | 6.20° | 0.29% |
| 0.42 m² | 47.0 W | 23.52 W | 6.35° | 0.31% |
| 0.45 m² | 50.4 W | 25.20 W | 6.57° | 0.33% |

| Science case | Need (3.6 W night) | 0.40 m² (22.40 W) | 0.42 m² (23.52 W) | 0.45 m² (25.20 W) | Need (5.4 W night) | 0.40 m² | 0.45 m² |
|---|---:|---:|---:|---:|---:|---:|---:|
| Baseline v1 | 12.28 W | +10.12 W (+82.5%) | +11.24 W (+91.6%) | +12.92 W (+105.3%) | 14.39 W | +8.01 W (+55.6%) | +10.81 W (+75.1%) |
| AFN 40 W at 8% | 14.48 W | +7.92 W (+54.7%) | +9.04 W (+62.5%) | +10.72 W (+74.1%) | 16.59 W | +5.81 W (+35.0%) | +8.61 W (+51.9%) |
| AFN 40 W at 8% + MEMS-A 1 W | 13.92 W | +8.48 W (+61.0%) | +9.60 W (+69.0%) | +11.28 W (+81.1%) | 16.03 W | +6.37 W (+39.7%) | +9.17 W (+57.2%) |
| AFN 4 W at 25% + ORIGIN 36 W | 14.52 W | +7.88 W (+54.3%) | +9.00 W (+62.0%) | +10.68 W (+73.6%) | 16.63 W | +5.77 W (+34.7%) | +8.57 W (+51.5%) |
| AFN 40 W at 8% + ORIGIN 36 W | 16.72 W | +5.68 W (+34.0%) | +6.80 W (+40.7%) | +8.48 W (+50.8%) | 18.83 W | +3.57 W (+18.9%) | +6.37 W (+33.8%) |
| AFN 40 W at 8% + ORIGIN 36 W + mini TLS 14 W | 18.82 W | +3.58 W (+19.1%) | +4.70 W (+25.0%) | +6.38 W (+33.9%) | 20.93 W | +1.47 W (+7.0%) | +4.27 W (+20.4%) |
| AFN 40 W at 25% | 21.28 W | +1.12 W (+5.3%) | +2.24 W (+10.6%) | +3.92 W (+18.4%) | 23.39 W | −0.99 W (−4.2%) | +1.81 W (+7.7%) |
| AFN 40 W at 25% + ORIGIN 36 W | 23.52 W | **−1.12 W (−4.7%)** | +0.005 W (+0.0%) | **+1.68 W (+7.2%)** | 25.63 W | −3.23 W (−12.6%) | −0.43 W (−1.7%) |

**Storage at 50% DoD.**

| Battery | Usable at 50% | 3.6 W night DoD, 73.20 → 76.35 h | 5.4 W night DoD, 73.20 → 76.35 h | Cell mass 150 Wh/kg (delta) | 191 Wh/kg (delta) |
|---|---:|---:|---:|---:|---:|
| 550 Wh | 275 Wh | 47.9 → 50.0% | 71.9 → 75.0% | 3.67 kg (+1.00 kg) | 2.88 kg (+0.79 kg) |
| 600 Wh | 300 Wh | 43.9 → 45.8% | 65.9 → 68.7% | 4.00 kg (+1.33 kg) | 3.14 kg (+1.05 kg) |
| 825 Wh | 412.5 Wh | 31.9 → 33.3% | 47.9 → 50.0% | 5.50 kg (+2.83 kg) | 4.32 kg (+2.23 kg) |
| 850 Wh | 425 Wh | 31.0 → 32.3% | 46.5 → 48.5% | 5.67 kg (+3.00 kg) | 4.45 kg (+2.36 kg) |

**Mass delta, battery + array** (array delta at 8.71–10.16 kg/m², indicative):

| Combination | Battery delta, 150 → 191 Wh/kg | Array delta | Total delta, 150 → 191 Wh/kg cells |
|---|---:|---:|---:|
| 0.40 m² + 550 Wh | +1.00 → +0.79 kg | +1.31 to +1.52 kg | **+2.31 to +2.52 → +2.09 to +2.31 kg** |
| 0.40 m² + 600 Wh | +1.33 → +1.05 kg | +1.31 to +1.52 kg | **+2.64 to +2.86 → +2.35 to +2.57 kg** |
| 0.45 m² + 600 Wh | +1.33 → +1.05 kg | +1.74 to +2.03 kg | **+3.07 to +3.37 → +2.79 to +3.08 kg** |
| 0.40 m² + 825 Wh | +2.83 → +2.23 kg | +1.31 to +1.52 kg | **+4.14 to +4.36 → +3.53 to +3.75 kg** |
| 0.45 m² + 850 Wh | +3.00 → +2.36 kg | +1.74 to +2.03 kg | **+4.74 to +5.03 → +4.10 to +4.39 kg** |

- **Dayside:** 0.45 m² closes every D1 case at 3.6 W night draw (smallest +1.68 W). 0.40 m² closes every case except AFN 40 W at 25% + ORIGIN (−1.12 W); 0.42 m² is the break-even area for that case. With the 5.4 W AFN-night recharge (6.35 W), 0.45 m² closes all cases except AFN 40 W at 25% + ORIGIN (−0.43 W).
- **Storage:** 550–600 Wh holds ≤50% DoD for the 3.6 W night (600 Wh preferred, as in Option A). Covering the 5.4 W AFN-night sensitivity at 50% DoD needs ≥824.5 Wh, so **825–850 Wh**.
- **Cost:** the largest mass growth of the three options (+2.09 to +5.03 kg), but it keeps the conservative 112 W/m² output and needs no change to D1 duty cycles.

## 6. Comparison

| | Baseline | **A: 200 W/m² on 0.25 m² + 550–600 Wh** | **B: keep 112 W/m² + 400 Wh** | **C: 112 W/m², 0.40–0.45 m² + 550–850 Wh** |
|---|---|---|---|---|
| Patch output | 28 W stored; notes ~200 W/m² | 50.0 W peak, 25.0 W avg | 28.0 W peak, 14.0 W avg | 44.8–50.4 W peak, 22.4–25.2 W avg |
| Patch area | ~0.25 m² | 0.25 m² | 0.25 m² (0.27–0.30 m² if enlarged) | 0.40–0.45 m² |
| Battery / DoD, 3.6 W night | 400 Wh, 65.9–68.7% | 550–600 Wh, ≤50% | 400 Wh, 65.9–68.7% | 550–600 Wh, ≤50% |
| Battery / DoD, 5.4 W night | 98.8–103.1% | 65.9–75.0% | 98.8–103.1% | 825–850 Wh, ≤50% |
| D1 AFN 40 W at 8%, dayside | −0.48 W | +10.52 W | −0.48 W (cap duty ≤6.81% or ≥0.2585 m²) | +7.92 to +10.72 W |
| D1 AFN 40 W at 8% + ORIGIN | −2.72 W | +8.28 W | −2.72 W (+0.08 W at 0.30 m²) | +5.68 to +8.48 W |
| All eight D1 cases, 3.6 W night | no | **yes** | no | yes at 0.45 m²; 0.40 m² misses one |
| Mass delta vs baseline | — | +0.79 to +1.33 kg | 0 kg (+0.17 to +0.51 kg if patch enlarged) | +2.09 to +5.03 kg |
| Main dependency | — | ~200 W/m² derate is real | cell qualified at ~66–69% DoD; night draw stays 3.6 W | larger polar patch; mass headroom |

## 7. Cross-coupling: D5 to D1 and D4

| D5 option (#72) | D1 sensor suite (#63/#64) | D4 mass budget (#69 Options A/B/C) |
|---|---|---|
| **A** | Lets D1 keep AFN 40 W at ≤8% and ORIGIN 36 W; all eight cases close at 3.6 W night (+1.48 W worst) | +0.79 to +1.33 kg cells on the floating mass. #69 A/B (~Ø 7.5 m) keep 100–135 kg floating; #69 C caps floating hardware at ≤93.9 kg on Ø 6.6 m, so every added kg counts there |
| **B** | AFN 40 W at ≤8% needs duty ≤6.81% or patch ≥0.2585 m²; MEMS-A closes (+0.08 W); ORIGIN cases need ≥0.30 m² (AFN 8% + ORIGIN) or more | No battery change; +0.17 to +0.51 kg only if the patch grows to 0.27–0.30 m². Pushes D1 toward MEMS-A, which #69 C already favors on mass |
| **C** | 0.45 m² closes every D1 case at 3.6 W night; 825–850 Wh covers the 5.4 W AFN-night sensitivity at 50% DoD | +2.09 to +5.03 kg (battery + array). Largest floating-mass hit; conflicts most with #69 C (≤93.9 kg), least with #69 A/B (~Ø 7.5 m) |

Comms (PR #66/#67): PR #71 found the UHF allocation (8 W × 0.10 by day) already covers the scheduled contacts ~6×, so no option here changes the comms loads.

## 8. Proposed \`power-budget.json\` v1 deltas (reference only; JSON untouched)

| # | Field | Baseline | Option A | Option B | Option C |
|---|---|---|---|---|---|
| 1 | night-duration notes | ~50–60 h | 73.20–76.35 h solar-relative at VEGA 66–69 m/s (53–54 km), pending a 55 km wind estimate | same | same |
| 2 | \`generation.float_solar_w_peak_est\` | 28 | **50** (0.25 m² × ~200 W/m²) | 28 (30.2–33.6 if patch enlarged) | **44.8–50.4** |
| 3 | patch area in \`generation.notes\` | ~0.25 m² | 0.25 m² | 0.25 m² (0.27–0.30 m² optional) | **0.40–0.45 m²** |
| 4 | \`generation.notes\` derate | "~200 W/m²" text vs 112 W/m² stored | state ~200 W/m² and add derate chain from 357 W/m² [P2] / 404.4 W/m² [P1] | state 112 W/m² conservative and why | state 112 W/m² conservative and why |
| 5 | \`storage.battery_wh_est\` | 400 | **550–600** | 400 | **550–600** (3.6 W night) / **825–850** (5.4 W night) |
| 6 | \`storage.dod_fraction_est\` | 0.5 | 0.5 | **0.66–0.69** accepted, if cell qualified | 0.5 |
| 7 | \`storage.notes\` | "Night ~55 h × 3.6 W ≈ 198 Wh" | 73.20–76.35 h × 3.6 W = 263.5–274.8 Wh | same energy; DoD 65.9–68.7% | same energy; 5.4 W sensitivity 395.3–412.3 Wh |
| 8 | AFN day duty (after D1) | 0.25 | ≤0.08 per D1 | **≤0.068** unless patch ≥0.2585 m² | ≤0.08 per D1 |

## 9. Recommendation (agent view, not a decision)

Option A closes D1 and D5 with the smallest mass change, but only if the documented ~200 W/m² is confirmed by a derate chain; 600 Wh rather than 550 Wh is the robust battery choice. Option C reaches the same closure with the conservative 112 W/m² at the cost of +2.09 to +5.03 kg, which matters most if D4 lands on #69 Option C. Option B is viable only if the cell is qualified near 66–69% DoD, night draw stays at 3.6 W, and D1 accepts an AFN day duty ≤6.81%, a MEMS-A descope, or a slightly larger patch. If the AFN keep-alive really draws near 40 W × 0.05 at night (5.4 W total), only ~825–850 Wh holds 50% DoD; measuring the AFN standby power resolves this.

## 10. Self-audit checklist

- [x] §1 lists **8** primary sources [P1]–[P8] plus 2 internal notes [S], [M]; 8 rows of primary sources, matching PR #71's count. All 8 URLs re-checked: HTTP 200 on 2026-12-18.
- [x] Solar-relative speeds, circuits, and nights recomputed: 69.80 / 72.80 m/s, 152.69 / 146.40 h, 76.35 / 73.20 h. Each table row pairs Vega 1 with 73.20 h and Vega 2 with 76.35 h.
- [x] Night energy = night draw × night hours; nameplate at 50% DoD = 2 × night energy; DoD = night energy / nameplate. Checked for 3.6 W and 5.4 W.
- [x] Dayside need = day load + night draw / 0.85; margin = dayside avg − need; margin % = margin / need. Every margin cell in §3, §4, and §5 uses this formula.
- [x] Area needed at 112 W/m² = need / (112 × 0.5) = need / 56.
- [x] AFN duty cap from 7.04 + 40·d + 4.24 = 14.0 → d = 6.81%; the 6.0–8.0% rows recomputed individually.
- [x] Cycle counts = 720 h / circuit and 2160 h / circuit.
- [x] Cell masses = Wh / (150 or 191 Wh/kg); deltas vs 400 Wh. Array deltas = added area × 8.71–10.16 kg/m².
- [x] Cap half-angle from cap area = 2πR²(1 − cos θ), R = 3.3 m.
- [x] Range endpoints ordered low → high consistently (73.20 → 76.35 h).

## 11. Verification

- All arithmetic above was recomputed in Python from \`power-budget.json\`, \`sensor-suite.json\`, and the PR #71 (\`ce1333f\`) inputs; PR #71 §3–§6 values reproduce.
- \`cd site && pnpm run ci\` (validate:content, check:mass, check:power, typecheck, lint, build): see PR.
- Files changed: \`research/notes/2026-12-18-power-budget-v1-options.md\` only. No \`site/content/data/*.json\`, \`docs/\`, or protected path is touched.
