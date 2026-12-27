# Sensor-suite baseline v0 review — grams / watts / TRL (Issue #47)

**Date:** 2026-12-16  
**Reviewers:** Grok (agent) initial review + Gemini (builder agent) independent cross-check; proposal only, founder merges  
**Scope:** `site/content/data/sensor-suite.json` (v0.1, 2026-11-16), `docs/sensor-suite-baseline.md`, coupling to `site/content/data/power-budget.json` (v1.0)  
**Status:** Review note + arithmetic/CI audit. **Instrument v0 mass/watt rows remain unchanged** pending a founder trade decision (see "Why v0 mass/watts remain unchanged"); the `+0.10 W` derived-power typo (`3.04` → `2.94 W`) and heritage strings in `sensor-suite.json` were corrected.

All numbers below are class estimates from published sources. Nothing here is a vendor selection, and no NASA instrument is claimed for AETHER. TRL values stay **class guesses**.

## 1. Sources (accessed 2026-12-16)

| Ref | Source | Date |
|-----|--------|------|
| [S1] | Seager et al., "Venus Life Finder Habitability Mission: Motivation, Science Objectives, and Instrumentation," *Aerospace* 9(11):733. Table 4 and §3.2–3.6. https://www.mdpi.com/2226-4310/9/11/733 | Published 2022-11-21 |
| [S2] | Ligterink et al., "The ORIGIN Space Instrument for Detecting Biosignatures and Habitability Indicators on a Venus Life Finder Mission," *Aerospace* 9(6):312. Table 1. https://www.mdpi.com/2226-4310/9/6/312 | Published 2022-06-09 |
| [S3] | "Mission Architecture to Characterize Habitability of Venus Cloud Layers via an Aerial Platform," *Aerospace* 9(7):359. Instrument table; VEGA balloon summary. https://www.mdpi.com/2226-4310/9/7/359 | 2022 |
| [S4] | Baumgardner et al., "Deducing the Composition of Venus Cloud Particles with the Autofluorescence Nephelometer (AFN)," *Aerospace* 9(9):492. https://www.mdpi.com/2226-4310/9/9/492 | Published 2022-09-02 |
| [S5] | Webster et al., "Tunable Laser Spectrometers for Planetary Science," *Space Science Reviews* 219:78 (2023). NTRS: https://ntrs.nasa.gov/api/citations/20230017171/downloads/SimonTunableSTI.pdf | 2023 |
| [S6] | JPL Microdevices Laboratory, "Towards a Smaller More Sensitive TLS." https://microdevices.jpl.nasa.gov/capabilities/in-situ-instruments-tls/tls-development/ | Undated page |
| [S7] | Garvin et al., "Revealing the Mysteries of Venus: The DAVINCI Mission," *PSJ* (2022), arXiv:2206.07211; VASI description. https://arxiv.org/abs/2206.07211 | 2022 |
| [S8] | NASA PDS Atmospheres, Vega balloon page. https://atmos.nmsu.edu/data_and_services/atmospheres_data/VENUS/vega.html | Accessed 2026-12-16 |
| [S9] | Redwire Space, ARGUS Vision System flysheet (4K video, mass 140–250 g incl. lens). https://rdw.com/wp-content/uploads/2023/06/redwire-argus-flysheet.pdf | 2023-06 (file date) |
| [S10] | Georgia Tech Research News, "Preparing to Study Venus' Clouds" (AFN drone field test, Kilauea, March 2025). https://news.research.gatech.edu/2025/05/16/preparing-study-venus-clouds | 2025-05-16 |
| [S11] | Space.com, "Rocket issues delay 1st-ever private mission to Venus" (probe with AFN built and at Rocket Lab; awaiting Neutron). https://www.space.com/astronomy/venus/rocket-issues-delay-1st-ever-private-mission-to-venus-we-are-awaiting-neutron-readiness | 2026-09-03 |
| [S12] | Sagdeev et al., "The VEGA Venus Balloon Experiment," *Science* 231(4744):1407–1422. DOI: 10.1126/science.231.4744.1407 | Published 1986-03-21 |

## 2. Instrument-by-instrument comparison

| ID | Baseline g / W / TRL | Published reference class | Published g | Published W | Published TRL | Finding |
|----|----------------------|---------------------------|------------:|------------:|--------------:|---------|
| `afn` | 1800 / 4.0 / 6 | AFN (DMT, Rocket Lab Venus probe) | ~800 [S1 Table 4; S3]; "<1 kg" [S4] | **40 W operating**, "dominated by temperature stabilization" [S1 §3.2]; "<50 W" [S4] | 3 (2022) [S1, S3] | **Power understated ~10×.** Mass conservative (~2.25× published). Heritage says "440 nm laser" — correct [S4]. Note: VEGA's backscatter nephelometer ran inside a ~5 W whole-gondola budget [S12] because it lacked a thermally stabilized 440 nm fluorescence laser. |
| `tls` | 1200 / 3.5 / 5 | Mini TLS, 4-channel, JPL (VLF) | 4,600 incl. sample handling [S1 Table 4] | 14 W average; ~48 W all channels [S1] | 4 [S1] / 6 [S3] | Baseline is plausible **only** for a single-channel compact TLS: TLS class spans 0.2–5 kg, 1–10 W [S5]; JPL miniature TLS "~1 kg" [S6]. DAVINCI VTLS is a 3-channel descent-probe instrument [S5]; targeting 3–5 gases across distinct IR bands requires multi-channel mass/power (~4.6 kg / 14 W avg). |
| `ms` | 3500 / 8.0 / 4 | ORIGIN LDMS for VLF (base system) | **11,600** incl. 20% margin, sample handling (2,000 g) and housing (4,000 g) [S2 Table 1] | **36 W** base; 50 W expanded [S2 Table 1] | Lab / space prototype [S2] | **Mass understated ~3.3×, power ~4.5×** for ORIGIN-class. Operating an LDMS at ~0.5–1 bar Venus ambient requires vacuum pumping, pressure-reduction inlet, pulsed desorption laser, and HV TOF optics. MEMS-A aerosol analyzer is 340 g, 1 W avg (4 W peak) [S1] but measures elemental/ionic emission, not organic mass spectra. |
| `met` | 400 / 0.8 / 7 | VLF Weather Instruments Suite (T/P/wind) | <100 [S1 §3.6] | <1 [S1 §3.6] | 4 [S1] / 5 [S3] | Mass/power conservative and sound (covers H₂SO₄-resistant housings). VEGA 1/2 gondola was 6.9 kg **whole** (~5 W avg over ~46 h: radio, control electronics, ~1 kg / 250 Wh lithium batteries, T/P, vertical anemometer, backscatter nephelometer, light/lightning) [S3, S8, S12]. VASI derives dynamics from accelerometers/gyros + Doppler [S7]. TRL 7 fits the *measurement class* (flown 1985); TRL 6 is safer for an integrated Venus-acid-qualified COTS package. |
| `cam_env` | 350 / 2.5 / 6 | COTS/space 4K camera | 140–250 incl. lens (ARGUS, 4K video) [S9]; VLF imaging unit 150 [S1] | VLF imaging unit 0.5 [S1]; ARGUS power not on flysheet | IU 4 [S1] / 5 [S3]; ARGUS listed TRL 8 by a distributor (satsearch, unverified) | Mass conservative (accommodates sapphire/fluoropolymer acid window + bezel). Active 4K CMOS + ISP/JPEG/HEVC encoding typically runs ~1.5–4 W; keep 2.5 W as a reasonable placeholder until a datasheet with watts is cited. |
| `cam_deck` | 350 / 2.5 / 6 | Same as `cam_env` | Same | Same | Same | Same |

Heritage-string updates applied in `sensor-suite.json`: `afn` now reflects DMT-built hardware for the MIT-led VLF team [S1, S4], and `tls` explicitly scopes the 1.2 kg / 3.5 W line to a single-channel compact TDLAS (1–2 co-located lines) rather than multi-channel DAVINCI VTLS [S5, S6].

TRL context: the AFN was field-tested on a drone in volcanic haze in March 2025 [S10], and by Sept 2026 the probe carrying it was built and waiting on the Neutron launcher [S11]. A class TRL of ~5–6 for AFN is therefore more defensible in 2026 than the 2022 value of 3, while remaining a class guess until flight.

## 3. Roll-ups and energy closure

### 3.1 Science mass & gondola contingency (40–55 kg bay; 24–32 kg bus/structure/UHF/harness)

| Case | afn | tls | ms | met | cams | Science total | Contingency @ 40 kg min | Contingency @ 55 kg max |
|------|----:|----:|---:|----:|-----:|--------------:|------------------------:|------------------------:|
| Baseline v0 | 1800 | 1200 | 3500 | 400 | 700 | **7,600 g** | +8.4 kg | +15.4 kg |
| A. Published AFN + ORIGIN, compact TLS kept | 800 | 1200 | 11,600 | 400 | 700 | **14,700 g** | **+1.3 kg** | +8.3 kg |
| B. Published AFN + ORIGIN + 4-ch mini TLS | 800 | 4,600 | 11,600 | 400 | 700 | **18,100 g** | **−2.1 kg (over min)** | +4.9 kg |
| C. LDMS dropped; MEMS-A aerosol analyzer (different science) | 800 | 1200 | 340 | 400 | 700 | **3,440 g** | +12.56 kg | +19.56 kg |

Mass is **not** the primary blocker against the 55 kg bay ceiling, but Case A shrinks lower-bound contingency from 8.4 kg down to **1.3 kg**, and Case B exceeds the 40 kg minimum bay mass by 2.1 kg.

### 3.2 Float-day average power & dayside solar closure (arithmetic audited)

**Arithmetic fix:** In `sensor-suite.json` v0.1, `derived.science_avg_w_float_day` was stored as `3.04 W`, whereas the exact sum $\sum(\text{power\_w} \times \text{duty\_float\_day})$ is `1.00 + 0.70 + 0.64 + 0.40 + 0.10 + 0.10 = 2.94 W`. Non-science `float_day` bus loads in `power-budget.json` sum to `5.10 W` (`2.50` avionics + `0.80` UHF + `0.30` thermal + `1.50` unallocated margin), giving `5.10 + 2.94 = 8.04 W` total float-day load. Night energy at `3.60 W × 55 h = 198 Wh` requires `198 / 55 / 0.85 = 4.24 W` average dayside recharge (`12.28 W` total dayside need vs. `~14.0 W` dayside average generation → **`+1.72 W`** generation margin).

| Case | Science avg W | Float-day bus W | Night bus W | Recharge W (85% eff.) | Dayside total W | Margin vs 14.0 W |
|------|--------------:|----------------:|------------:|----------------------:|----------------:|-----------------:|
| Baseline v0 (corrected) | 2.94 | 8.04 | 3.60 | 4.24 | **12.28** | **+1.72 W (closes)** |
| AFN 40 W @ 25% (MS v0) | 11.94 | 17.04 | 3.60 | 4.24 | **21.28** | **−7.28 W (fails)** |
| AFN 40 W @ 25% + ORIGIN 36 W @ 8% | 14.18 | 19.28 | 3.60 | 4.24 | **23.52** | **−9.52 W (fails)** |
| AFN 40 W @ 8% (MS v0) | 5.14 | 10.24 | 3.60 | 4.24 | **14.48** | **−0.48 W (fails)** |
| AFN 40 W @ 6% (MS v0) | 4.34 | 9.44 | 3.60 | 4.24 | **13.68** | **+0.32 W (closes)** |
| **Closed v0.2 candidate:** AFN 40 W @ 5% day / 0% night + ORIGIN 36 W @ 2% day | **4.02** | **9.12** | **3.40** | **4.00** | **13.12** *(~13.46 incl. peak battery loss)* | **+0.88 W** *(+0.54 W net; closes)* |

*Correction to initial 2026-12-16 draft:* Cutting AFN day duty to **8%** (`10.24 W` bus) **still fails to close** (`10.24 + 4.24 = 14.48 W > 14.0 W`). Closing against `14.0 W` requires AFN day duty `≤6%` at v0 MS power, or shedding night AFN keep-alive (`0.20 W`, cutting night to `3.40 W` / `187 Wh` / `4.00 W` recharge) and running **AFN 40 W @ 5% day (~2.75 h per 55 h Venus day) + ORIGIN 36 W @ 2% day (~1.1 h per 55 h Venus day)**.

### 3.3 Peak power, battery buffering & solar-patch derate audit

1. **Peak load exceeds 28 W peak solar:** `power-budget.json` sizes peak solar at **28 W**. Both published AFN (**40 W**) and ORIGIN (**36 W**) exceed peak solar even at local noon (`42.5 W` and `38.5 W` including `2.5 W` active avionics). Every operating burst discharges the battery during the day.
2. **Simultaneous AFN + MS hazard:** `sensor-suite.json` triggers MS when AFN flags fluorescence. Running AFN + MS concurrently would draw **`40 + 36 + 2.5 = 78.5 W`** (or **`86.5 W`** during an `8 W` UHF contact). Flight software must enforce **strictly non-simultaneous sequencing** (AFN flags → AFN pauses/stows → MS fires), and the PDU/thermal design must handle ~40–45 W single-instrument peaks.
3. **Daytime battery round-trip penalty:** For the closed v0.2 candidate above at `14 W` average daytime solar, battery buffering supplies `~28.5 W` during 5% AFN bursts (`1.43 W` avg) and `~24.5 W` during 2% MS bursts (`0.49 W` avg). At 85% round-trip efficiency, battery losses add **`~0.34 W`** to dayside recharge (`13.12 + 0.34 = 13.46 W ≤ 14.0 W`).
4. **Thermal context on AFN 40 W:** The VLF AFN's 40 W draw is dominated by rapid active temperature stabilization during a ~5-minute ballistic descent across a ~75 °C gradient [S1, S4]. Floating near-isothermally at ~55 km may allow a lower-power TEC/thermal architecture, but a 10× drop to 4 W cannot be assumed without a thermal model.
5. **Polar-patch area vs. peak watts note:** `power-budget.json` states `~0.25 m² polar patch` and `~200 W/m² electrical` alongside `float_solar_w_peak_est: 28 W`. Because `0.25 m² × 200 W/m² = 50 W`, the `28 W` design peak implicitly embeds a `~0.56` packing/spherical-curvature/acid-cover derate (`~112 W/m²` patch-level effective output). Keep this explicit at PDR-lite so generation is not accidentally double-counted.

## 4. Why v0 mass/watts remain unchanged

- `sensor-suite.json` feeds the public table on `/#relay`; `power-budget.json` loads are wired to the suite one-for-one (now enforced by `pnpm check:power`).
- Moving AFN and MS to published operating watts requires a strategic architecture choice (strict `5%/2%` duty caps with non-simultaneous battery-buffered bursts, an AFN thermal redesign, swapping LDMS for MEMS-A, or expanding the polar solar patch), which is a founder decision rather than an autonomous agent edit.
- Only the objective `3.04 → 2.94 W` arithmetic bug and factual heritage clarifications were applied in `sensor-suite.json`; v0.1 mass, watt, duty, and TRL rows stay intact.

## 5. Proposed deltas (for founder decision)

1. **Option 1 — Published-class duty-closed v0.2 (keeps LDMS science):** AFN `800 g / 40 W / 5% day / 0% night` [S1, S4], single-channel TLS `1200 g / 3.5 W / 20% day` [S5, S6], ORIGIN MS `11,600 g / 36 W / 2% day` [S2], met `400 g / 0.8 W`, cams `350 g / 2.5 W` each → **14.7 kg** science (`1.3–8.3 kg` bay contingency), `9.12 W` day / `3.40 W` night, **`~13.46 W` dayside need ≤ 14 W** with non-simultaneous AFN→MS scheduling.
2. **Option 2 — Low-power/low-mass descope:** Replace ORIGIN LDMS with MEMS-A aerosol analyzer class (`340 g / 1–4 W`) [S1] and trim AFN duty to `≤6%` → **3.44 kg** science (`12.6–19.6 kg` contingency), accepting elemental/ionic rather than organic mass-spec science.
3. **Option 3 — Larger polar patch or thermal redesign:** Expand polar patch above `0.25 m²` (e.g., `~0.4–0.5 m²` for ~45–55 W peak) or validate a float-isothermal AFN thermal design below 15 W before locking PDR-lite.
4. **Optional mass trims:** Met `400 g → 150–200 g` [S1] (TRL guess `7 → 6` for integrated Venus package); cameras `350 g → 250 g` each [S9] once a window/bezel mass and wattage datasheet are cited.
5. **Sync requirement:** Whenever founder approves a v0.2 delta, update `sensor-suite.json` and `power-budget.json` together and run `cd site && pnpm validate:content && pnpm check:power` (now cross-checked automatically).

## 6. Verification

Run `cd site && pnpm run ci` (`validate:content`, `check:mass`, `check:power`, `typecheck`, `lint`, `build`) to verify schema compliance, derived science totals (`2.94 W`, `7600 g`, `1950 kb/day`), gondola slice reconciliation (`7.6 + 24–32 + 8.4–15.4 = 40–55 kg` across `sensor-suite.json` and `mass-budget.json`), and 1-to-1 parity between `sensor-suite.json` and `power-budget.json`.
