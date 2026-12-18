# Power-budget v1 audit: night duration, battery sizing, solar patch output, and sensor/comms load reconciliation

**Date:** 2026-12-18
**Reviewer:** Grok (agent). Independent review, proposal only; the founder merges.
**Scope:** `site/content/data/power-budget.json` (v1.0, 2026-11-16) and `docs/power-budget-v1.md`, with PWR-1…PWR-5 in `docs/requirements-baseline-v0.9.md`. Coupling to `sensor-suite.json` (PR #63/#64 findings) and `comms-link.json` (PR #66/#67 findings).
**Status:** Audit note. **No baseline numbers changed** in this PR, matching PR #63, #65, #66, and #68. Architecture estimates only; no cell, battery, or vendor is selected. No NASA affiliation.

Every number below was recomputed in Python from the baseline JSON and the published figures cited in §1.

**Why this subsystem:** the sensor suite (#63/#64), Gate 2 BOM (#65), comms link (#66/#67), and mass budget (#68/#69) all have review notes. `power-budget.json` is the last baseline budget without one (the #68 note says so explicitly). This PR adds one new file, so it cannot conflict with open PRs #52, #53, or #64–#70.

## 1. Sources (all returned HTTP 200 on 2026-12-18; quoted figures checked against the fetched text)

| Ref | Source | Date | What was taken |
|-----|--------|------|----------------|
| [P1] | Landis & Haag, *Analysis of Solar Cell Efficiency for Venus Atmosphere and Surface Missions*, NASA NTRS 20150016298. https://ntrs.nasa.gov/api/citations/20150016298/downloads/20150016298.pdf | 2013-07-14 | Venus exoatmospheric intensity 2600 W/m²; Venera 11 spectra with the Sun 20° from zenith; Table 1 at 55 km: 69 °C, current factor 55.95%, effective efficiency 15.47%, **404.4 W/m²** array output for a 29% AMO array (32.2% cell, 90% packing), Sun near zenith |
| [P2] | JPL FY23 SRTD poster R22021, Dawson, MacFarland, Schwartz, *Solar Array Technology for Venus Cloud Environments*. https://www.jpl.nasa.gov/site/research/media/posters/2023/R22021p.pdf | FY23 | Cells optimized for the Venus cloud spectrum at 51.5 km; target 36.8 mW/cm² and first-batch average **35.7 mW/cm²** at 28 °C, 15° solar zenith angle; panel-level 21.4% / 41.0 W/kg (design), 20.8% / 39.8 W/kg (from first-batch cells) |
| [P3] | Sagdeev et al., *An Overview of the Soviet Vega Balloon Experiment…*, NASA TM-88516. https://ntrs.nasa.gov/api/citations/19870009888/downloads/19870009888.pdf | May 1986 | Float height 53–54 km; mean zonal velocity **69 m/s (Vega 1)** and **66 m/s (Vega 2)**; 46 h operation each; crossed the terminator after 34 h / 32 h; injected near midnight |
| [P4] | NASA PDS Atmospheres Node, Vega balloon summary. https://atmos.nmsu.edu/data_and_services/atmospheres_data/VENUS/vega.html | PDS 2020 | Both balloons "transmitted data for 46.5hrs in the nightside"; lithium primary batteries ~1 kg, 250 W-hr; gondola 6.9 kg |
| [P5] | NASA NSSDC, *Venus Fact Sheet*. https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html | Accessed 2026-12-18 | Radius 6051.8 km; solar irradiance 2601.3 W/m²; sidereal rotation 5832.6 h; solar day 2802.0 h; sidereal orbit 224.701 d |
| [P6] | VIRA low-latitude table (mirror). https://dennou-k.gfd-dennou.org/library/dcrtm/related-data/Venus/VIRA1.txt | 1985/86 | 55 km: 302.3 K, 0.5314 bar |
| [P7] | NASA, *State-of-the-Art of Small Spacecraft Technology*, NASA/TP-20250000142, Table 3-4. https://ntrs.nasa.gov/api/citations/20250000142/downloads/SOA%202025_Final.pdf | January 2025 | Flown 18650 cells 191 Wh/kg (LG B3, MarCO) and 243 Wh/kg (Panasonic NCR18650B) |
| [P8] | EaglePicher LP33099 60 Ah aerospace cell datasheet. https://eaglepicher.com/sites/default/files/LP33099%2060Ah%20Space%20Cell%20%200325_0.pdf | Accessed 2026-12-18 | 1.6 kg, 60 Ah, **150 Wh/kg**, >2000 cycles at 100% DOD (20 °C) |

Constants: equatorial night = half the solar-relative circumnavigation; battery round-trip / charge factor 0.85 and DoD 50% as in the baseline notes.

## 2. What checks out

| Check | Result |
|-------|--------|
| Mode averages `Σ power × duty` | cruise **2.51 W**, float day **8.04 W**, float night **3.60 W**, entry **10.50 W**. All match `derived_avg_w`. |
| Science share of float day | Six science lines sum to **2.94 W**; non-science loads are **5.10 W**. Matches the #64 correction (the stored `sensor-suite.json` value is still 3.04). |
| Night energy, baseline | 55 h × 3.6 W = **198 Wh**, as the notes say. |
| Recharge | 198 Wh / 55 h / 0.85 = **4.24 W**. Day need 8.04 + 4.24 = **12.28 W** ("~12 W"). |
| Dayside average | 28 W peak × cosine 0.5 = **14 W**. Margin vs 12.28 W = **+1.72 W (+14.1%)**. "Thin margin" is fair. |
| Battery at the nominal night | 400 Wh × 50% DoD = 200 Wh usable vs 198 Wh. Only **2 Wh** spare at 55 h. |
| Usable-capacity band | "Li-ion ~2–3 kg" for 400 Wh implies **133–200 Wh/kg** at pack level, consistent with 150 Wh/kg aerospace cells [P8] to 191–243 Wh/kg flown 18650 cells [P7] before packaging. |
| Entry energy | 10.5 W × 0.1 d = **25.2 Wh**, 12.6% of the 200 Wh usable. Small, but it comes before solar is online. |

## 3. Finding 1: the ~50–60 h night implies winds faster than VEGA measured

The baseline says the balloon circumnavigates in ~4–5 Earth days, so night is ~50–60 h. At 55 km the circumference is 2π × (6051.8 + 55) = **38,370 km** [P5].

| Case | Zonal speed | Circumnavigation | Equatorial night (half) |
|------|------------:|-----------------:|------------------------:|
| Baseline 4 Earth days | 111.0 m/s | 96 h | 48 h |
| Baseline 5 Earth days | 88.8 m/s | 120 h | 60 h |
| Baseline night 50–60 h | 106.6–88.8 m/s | — | 50–60 h |
| **VEGA 2, 53–54 km** [P3] | **66 m/s** (surface-relative); **69.8 m/s** solar-relative | **152.7 h (6.36 d)** | **76.3 h** |
| **VEGA 1, 53–54 km** [P3] | **69 m/s** (surface-relative); **72.8 m/s** solar-relative | **146.4 h (6.10 d)** | **73.2 h** |

The VEGA zonal speeds are relative to the surface. Venus's surface rotates retrograde while its orbit is prograde, so the sub-solar point moves **prograde** relative to the surface at 2π × 6106.8 km / 2802.0 h ≈ **3.80 m/s** [P5] (the Sun rises in the west). Retrograde superrotation moves opposite the sub-solar point, so the solar-relative zonal speed is 66–69 + 3.80 ≈ **69.8–72.8 m/s**, and the VEGA rows use that solar-relative speed for the circumnavigation and night. For contrast, treating 66–69 m/s as inertial would give 154.8–161.9 h circuits and ~77.4–80.9 h nights. VEGA also crossed the morning terminator 32–34 h after a near-midnight injection [P3], roughly a quarter circuit (36.6–38.2 h at these solar-relative speeds), which is broadly consistent with a ~6.1–6.4 day circuit.

So at VEGA-like winds the equatorial night is **~73–76 h**, about **1.2–1.5×** the baseline 50–60 h. Caveats: VEGA floated at 53–54 km, and zonal wind varies with altitude, latitude, and time; a 55 km wind near 90–100 m/s would recover the baseline. No 55 km wind measurement was checked here, so treat 73–76 h as the heritage-anchored case, not a proven value.

## 4. Finding 2: the 400 Wh battery does not hold 50% DoD for the longer night

Night load 3.60 W (baseline). Usable capacity at 50% DoD = 200 Wh.

| Night | Hours | Night energy | Nameplate at 50% DoD | DoD on 400 Wh |
|-------|------:|-------------:|---------------------:|--------------:|
| JSON low | 50 | 180.0 Wh | 360 Wh | 45.0% |
| JSON nominal | 55 | 198.0 Wh | 396 Wh | 49.5% |
| JSON high | 60 | 216.0 Wh | 432 Wh | 54.0% |
| VEGA 69 m/s (72.8 m/s solar-relative) | 73.2 | 263.5 Wh | 527 Wh | 65.9% |
| VEGA 66 m/s (69.8 m/s solar-relative) | 76.3 | 274.8 Wh | 550 Wh | 68.7% |

If the AFN keep-alive scales with its published ~40 W operating power (#63/#64), night load becomes 3.60 − 0.20 + 40 × 0.05 = **5.40 W**. Then even the 55 h night needs **297 Wh** (594 Wh nameplate, 74.2% DoD), and the VEGA-speed nights need **~395–412 Wh** (98.8–103.1% DoD on 400 Wh), near or above the whole 400 Wh nameplate. No published AFN standby figure was found, so this is a sensitivity case.

Dayside recharge power is 3.6 / 0.85 = **4.24 W** whatever the night length, because at the equator the dayside is as long as the night. The longer night is a **storage** problem, not a generation problem.

Mass: at 150 Wh/kg cell level [P8], 527–550 Wh is **3.51–3.66 kg** of cells vs **2.67 kg** for 400 Wh, **+0.85 to +1.00 kg**. At 191 Wh/kg [P7] the delta is +0.66 to +0.79 kg. Small against the 25–35 kg avionics/power line, but it adds to the floating mass that #68/#69 found tight. Cycle count is low: ~4.7–4.9 night cycles in 30 days and ~14–15 in 90 days, so a deeper DoD may be acceptable if the cell is qualified for it ([P8] quotes >2000 cycles at 100% DoD at 20 °C; Venus float temperature at 55 km is 302.3 K ≈ 29 °C [P6]).

## 5. Finding 3: the patch output is internally inconsistent, and conservative against published Venus-cloud cell data

- `generation.float_solar_w_peak_est` = **28 W** on **~0.25 m²** implies **112 W/m²** electrical at peak.
- The same field's notes and `docs/power-budget-v1.md` say the design value is a derated **~200 W/m²** electrical. 200 W/m² × 0.25 m² = **50 W** peak, **25 W** dayside average. The stored 28 W corresponds to 56% of the stated 200 W/m².

Published reference points, both near-normal incidence:

| Reference | Output | 0.25 m² peak | Dayside avg (× 0.5) |
|-----------|-------:|-------------:|--------------------:|
| Baseline stored | 112 W/m² | 28 W | 14.0 W |
| Baseline notes | ~200 W/m² | 50 W | 25.0 W |
| JPL FY23, 51.5 km spectrum, 15° SZA, cell level [P2] | 35.7 mW/cm² = 357 W/m² | 89.3 W | 44.6 W |
| Landis & Haag, 55 km, array level, Sun near zenith [P1] | 404.4 W/m² | 101.1 W | 50.6 W |

The baseline's 34 mW/cm² "upper literature point" is the same order as [P2]'s 35.7 mW/cm² (357 W/m²). The stored 112 W/m² is **31%** of 357 W/m² and **28%** of 404.4 W/m². Some derate is justified: [P2] is cell-level, and packing, encapsulant transmission, temperature (VIRA 55 km is ~29 °C, close to the 28 °C test), acid-coating ageing, and a non-equatorial Sun all reduce output. But the baseline does not document a derate chain from ~357–404 W/m² down to 112 W/m², and its own text says 200 W/m².

Also, the dayside cosine factor 0.5 is conservative for a horizontal collector at the equator: the dayside mean of cos(solar zenith angle) at equinox is 2/π = **0.637**, which would give **17.8 W** instead of 14 W at 28 W peak. Inside cloud, diffuse light weakens the cosine dependence, so this is indicative only. The 0.25 m² polar cap on a Ø 6.6 m sphere has a half-angle of ~4.9° and a full angular span of ~9.8°, so it is effectively horizontal.

## 6. Finding 4: reconciliation with the #63/#64 sensor loads and #66/#67 comms loads

Dayside need = day load + 4.24 W recharge. Areas use the baseline cosine 0.5 and zero extra margin.

| Science case | Day load | Dayside need | Margin vs 14 W | Area at 112 W/m² | at 200 W/m² | at 357 W/m² | at 404.4 W/m² |
|--------------|---------:|-------------:|---------------:|-----------------:|------------:|------------:|--------------:|
| Baseline v1 | 8.04 W | 12.28 W | +1.72 W (+14.1%) | 0.219 m² | 0.123 m² | 0.069 m² | 0.061 m² |
| AFN 40 W at ≤8% duty | 10.24 W | 14.48 W | −0.48 W (−3.3%) | 0.258 m² | 0.145 m² | 0.081 m² | 0.072 m² |
| AFN 40 W at 8% + MEMS-A 1 W | 9.68 W | 13.92 W | +0.08 W (+0.6%) | 0.248 m² | 0.139 m² | 0.078 m² | 0.069 m² |
| AFN 4 W + ORIGIN 36 W | 10.28 W | 14.52 W | −0.52 W (−3.6%) | 0.259 m² | 0.145 m² | 0.081 m² | 0.072 m² |
| AFN 40 W at 8% + ORIGIN 36 W | 12.48 W | 16.72 W | −2.72 W (−16.2%) | 0.298 m² | 0.167 m² | 0.094 m² | 0.083 m² |
| AFN 40 W at 8% + ORIGIN 36 W + mini TLS 14 W | 14.58 W | 18.82 W | −4.82 W (−25.6%) | 0.336 m² | 0.188 m² | 0.105 m² | 0.093 m² |
| AFN 40 W at 25% | 17.04 W | 21.28 W | −7.28 W (−34.2%) | 0.380 m² | 0.213 m² | 0.119 m² | 0.105 m² |
| AFN 40 W at 25% + ORIGIN 36 W | 19.28 W | 23.52 W | −9.52 W (−40.5%) | 0.420 m² | 0.235 m² | 0.132 m² | 0.116 m² |

- At the **stored 28 W peak**, the #63/#64 recommendation "AFN 40 W with day duty ≤8%" misses closure by **0.48 W**. It closes only with the MEMS-A descope (+0.08 W) or a slightly larger patch (~0.26 m²).
- If the documented **~200 W/m²** or the published cell/array outputs apply, the 0.25 m² patch closes **every** case above, including AFN at 25% plus ORIGIN (need 23.52 W vs 25.0 W at 200 W/m²). **Whether D1 (sensor suite) fits the power budget depends on which patch output is real.** Resolving Finding 3 comes before the D1 power call.
- Comms: `comms-link.json` schedules 3 contacts/day × 8 min = **24 min/day (1.67%)**. The power budget carries UHF at 8 W × 0.10 by day (**144 min/day**) and × 0.02 by night (28.8 min/day). The power side is already ~6× the scheduled contact time, so the #66/#67 fixes that raise the UHF hop (more or longer contacts, higher rate) fit inside the current UHF allocation unless transmit power or contact time grows past ~144 min/day. The relay's 25–27 W DC transmit draw (#66) is on the separate relay vehicle and does not load the probe.

## 7. Proposed JSON deltas (for founder decision only; not applied)

| # | Field | Baseline | Proposed | Why |
|---|-------|----------|----------|-----|
| 1 | Night duration notes | ~50–60 h | "~50–60 h assumes ~89–107 m/s zonal wind; VEGA measured 66–69 m/s at 53–54 km, giving ~73–76 h equatorial night (solar-relative)" | Finding 1 |
| 2 | `storage.battery_wh_est` / DoD | 400 Wh, 50% | Either ~527–550 Wh at 50% DoD for a ~73–76 h night, or keep 400 Wh and accept ~66–69% DoD (low cycle count), pending a 55 km wind estimate | Finding 2 |
| 3 | `generation` notes vs value | 28 W peak; notes say ~200 W/m² | Make the value and the notes agree, and add a derate chain from the cited Venus-cloud outputs (357 W/m² cell [P2], 404.4 W/m² array [P1]) | Finding 3 |
| 4 | `afn` loads | 4.0 W | After D1: update day AFN and night AFN keep-alive together | Finding 2, 4 |
| 5 | UHF duty | 0.10 day | Note that it already covers the comms schedule ~6× | Finding 4 |

## 8. Verification

- All arithmetic above was recomputed in Python from `power-budget.json`, `sensor-suite.json`, `comms-link.json`, and the cited figures.
- All eight source URLs in §1 returned HTTP 200 on 2026-12-18, and the quoted figures were checked against the fetched documents.
- `cd site && pnpm run ci` (validate:content, check:mass, check:power, typecheck, lint, build): see PR.
- Files changed: `research/notes/2026-12-18-power-budget-audit.md` only. No `site/content/data/*.json`, `docs/`, or protected path is touched.
