# Sensor-suite baseline v0 review — grams / watts / TRL (Issue #47)

**Date:** 2026-12-16
**Reviewer:** Grok (agent) — independent review, proposal only; founder merges
**Scope:** `site/content/data/sensor-suite.json` (v0.1, 2026-11-16), `docs/sensor-suite-baseline.md`, coupling to `site/content/data/power-budget.json` (v1.0)
**Status:** Review note. Instrument mass/watt/duty/TRL rows stay frozen. Companion closure default: [`2026-12-16-sensor-power-closure-trade.md`](./2026-12-16-sensor-power-closure-trade.md). The only live derived-power correction is `3.04 → 2.94 W`.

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

## 2. Instrument-by-instrument comparison

| ID | Baseline g / W / TRL | Published reference class | Published g | Published W | Published TRL | Finding |
|----|----------------------|---------------------------|------------:|------------:|--------------:|---------|
| `afn` | 1800 / 4.0 / 6 | AFN (DMT, Rocket Lab Venus probe) | ~800 [S1 Table 4; S3]; "<1 kg" [S4] | **40 W operating**, "dominated by temperature stabilization" [S1 §3.2]; "<50 W" [S4] | 3 (2022) [S1, S3] | **Power understated ~10×.** Mass conservative (~2.25× published). Heritage says "440 nm laser" — correct [S4]. |
| `tls` | 1200 / 3.5 / 5 | Mini TLS, 4-channel, JPL (VLF) | 4,600 incl. sample handling [S1 Table 4] | 14 W average; ~48 W all channels [S1] | 4 [S1] / 6 [S3] | Baseline is plausible **only** for a single-channel compact TLS: TLS class spans 0.2–5 kg, 1–10 W [S5]; JPL miniature TLS "~1 kg" [S6]. DAVINCI VTLS is a 3-channel descent-probe instrument [S5]; its mass is not published in sources reviewed, so do not scale from VTLS. |
| `ms` | 3500 / 8.0 / 4 | ORIGIN LDMS for VLF (base system) | **11,600** incl. 20% margin, sample handling (2,000 g) and housing (4,000 g) [S2 Table 1] | **36 W** base; 50 W expanded [S2 Table 1] | Lab / space prototype [S2] | **Mass understated ~3.3×, power ~4.5×** if "ORIGIN-class" means the published flight concept. MEMS-A aerosol analyzer is 340 g, 1 W avg (4 W in text) [S1] but is an optical emission analyzer, not an MS — a different measurement. |
| `met` | 400 / 0.8 / 7 | VLF Weather Instruments Suite (T/P/wind) | <100 [S1 §3.6] | <1 [S1 §3.6] | 4 [S1] / 5 [S3] | Mass/power conservative and fine. VEGA gondola was 6.9 kg **whole** (radio, control electronics, ~1 kg / 250 Wh batteries, T/P, anemometer, nephelometer, light/lightning) [S3, S8] — heritage only, no per-sensor split published. VASI derives dynamics from accelerometers/gyros + Doppler tracking [S7]; no public VASI mass found. TRL 7 is defensible for the *measurement class* (flown on VEGA 1985) but high for a Venus-cloud-qualified integrated package. |
| `cam_env` | 350 / 2.5 / 6 | COTS/space 4K camera | 140–250 incl. lens (ARGUS, 4K video) [S9]; VLF imaging unit 150 [S1] | VLF imaging unit 0.5 [S1]; ARGUS power not on flysheet | IU 4 [S1] / 5 [S3]; ARGUS listed TRL 8 by a distributor (satsearch, unverified) | Mass conservative. Power unverified for a space-rated 4K camera; keep 2.5 W as a conservative placeholder. |
| `cam_deck` | 350 / 2.5 / 6 | Same as `cam_env` | Same | Same | Same | Same |

Heritage-string note: `afn` says "VLF / MIT AFN class". Published papers say the AFN is built by Droplet Measurement Technologies for the Rocket Lab Mission to Venus [S1, S4]; MIT leads the science team. Suggest "VLF AFN class (DMT-built; 440 nm laser, scatter + fluorescence)" in a later edit.

TRL context: the AFN was field-tested on a drone in volcanic haze in March 2025 [S10], and by Sept 2026 the probe carrying it was built and waiting on the Neutron launcher [S11]. A class TRL of ~5–6 for AFN is therefore more defensible in 2026 than the 2022 value of 3, but it is still a guess until flight.

## 3. Roll-ups

Science mass (sum of instrument lines):

| Case | afn | tls | ms | met | cams | Total |
|------|----:|----:|---:|----:|-----:|------:|
| Baseline v0 | 1800 | 1200 | 3500 | 400 | 700 | **7,600 g** |
| A. Published AFN + ORIGIN, compact TLS kept | 800 | 1200 | 11,600 | 400 | 700 | **14,700 g** |
| B. Published AFN + ORIGIN + mini TLS | 800 | 4,600 | 11,600 | 400 | 700 | **18,100 g** |
| C. LDMS dropped; MEMS-A aerosol analyzer instead (different science) | 800 | 1200 | 340 | 400 | 700 | **3,440 g** |

Against the `40–55 kg` gondola line and `24–32 kg` bus, space for science + contingency is `8 kg` at the tight corner (`40 − 32`) to `31 kg` at the loose corner (`55 − 24`). Baseline (`7.60 kg`, residual `+0.40 to +23.40 kg`) and Case C (`3.44 kg`) fit the whole box. Cases A (`14.70 kg`, residual `−6.70 to +16.30 kg`) and B (`18.10 kg`) exceed the `40 kg` floor when paired with a `32 kg` bus. Mass is tight at the floor for ORIGIN-class growth. Power remains the immediate break on the 28 W patch.

Float-day science average (`Σ power_w × duty_float_day`, duties unchanged):

| Case | Science avg W | Float-day bus avg W (baseline 8.04) |
|------|--------------:|-----------------------------------:|
| Baseline v0 | 2.94 | 8.04 |
| AFN at 40 W | 11.94 | 17.04 |
| AFN 40 W + ORIGIN 36 W | 14.18 | 19.28 |
| AFN 40 W, AFN duty cut to 8% | 5.14 | 10.24 |

*Arithmetic:* `1.00 + 0.70 + 0.64 + 0.40 + 0.10 + 0.10 = 2.94 W`. The stored derived field was `3.04 W`. `power-budget.json` already used `2.94 W` science inside the `8.04 W` bus.

Power v1 closes the dayside at ~14 W average generation against 12.28 W needed (8.04 W load + 4.24 W night recharge). **With published AFN power the float-day budget does not close** at v0 duties. An 8% AFN duty still draws 14.48 W dayside and fails. Average-power closure also does not cover a 40 W burst at dusk: v1 night spare is only 2 Wh. See the trade note for the provisional default and change-course criteria.

Float-night: the AFN keep-alive line is 4.0 W × 0.05. If the AFN's thermal stabilization dominates its 40 W, night keep-alive could also be higher; not quantified here because no published standby figure was found.

## 4. Why the JSON is unchanged

- `sensor-suite.json` feeds the public table on `/#relay`; `power-budget.json` loads are wired to the suite one-for-one.
- Correcting AFN/MS watts to published values breaks power v1 closure (above). Fixing that needs a design choice (duty cycle, thermal design, solar area, or instrument swap), which is a founder decision, not an agent edit.
- Issue #47 allows "a review note under `research/notes/`" as the deliverable. This note is that deliverable.

## 5. Proposed deltas (for founder decision)

The founder-facing default is in [`2026-12-16-sensor-power-closure-trade.md`](./2026-12-16-sensor-power-closure-trade.md): keep AFN + organics LDMS, cap duties, mutex schedule, ground-test before any public watt change.

1. **AFN power:** 4.0 W → ~40 W operating [S1, S4], and cut day duty from 25% to ~5% with night shed, *or* document a thermal-stabilization redesign that reaches ~4 W.
2. **AFN mass:** 1800 g → ~800–1000 g [S1, S4] (baseline is conservative; optional).
3. **MS:** either keep LDMS and move to ~11.6 kg / ~36 W [S2], or rename the line to a MEMS aerosol analyzer class (~340 g / 1–4 W) [S1] and accept the different science (elemental ions, not organics by mass spectrum).
4. **TLS:** keep 1200 g / 3.5 W only if scoped as single-channel compact TLS [S5, S6]; if multi-channel mini TLS, ~4.6 kg / ~14 W avg [S1]. Change heritage from "DAVINCI VTLS class" to "compact single-channel TLS class" if the former.
5. **Met:** optional mass trim 400 g → ~100–200 g [S1]; TRL guess 7 → 6 if "class" means a Venus-cloud-qualified package.
6. **Cameras:** mass can drop to ~250 g each incl. lens and window [S9]; power stays a placeholder until a datasheet with watts is cited.
7. After any watt change: update `power-budget.json` float_day (and float_night AFN keep-alive) and run `cd site && pnpm validate:content && pnpm check:power`.
8. **#86 addendum (2026-12-24):** published mini-TLS is 4.6 kg / 14 W average; VLF weather suite is 0.10 kg / 1 W; VLF imaging unit is 0.15 kg / 0.5 W. Camera 4% of a 55 h dayside slice is 2.2 h powered, not a 24 h Earth-day minute count. Those published peaks still do not fit the 8 W bus, so public grams/watts stay architecture targets.

## 6. Verification

Baseline `cd site && pnpm run ci` on `main` @ 58823ad passed before edits (validate:content, check:mass, check:power, typecheck, lint, build). Re-run after this note: see PR.
