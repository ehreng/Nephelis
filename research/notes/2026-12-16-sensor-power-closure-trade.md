# Float-day power and mass closure — Issue #47 trade

**Date:** 2026-12-27  
**Status:** Decision support. **Proposal only.** v0 instrument grams/watts/duties and v1 solar/battery numbers stay frozen until a founder merge.  
**Inputs:** [`2026-12-16-sensor-suite-review.md`](./2026-12-16-sensor-suite-review.md), `site/content/data/sensor-suite.json`, `power-budget.json`, `mass-budget.json`, `comms-link.json`  
**Consolidates:** PRs #64, #86, #92, #93

All figures below were recomputed from the live JSON formulas. Estimates are labeled.

---

## 1. Verified v0 / v1 arithmetic

Float-day science average (`Σ power_w × duty_float_day`):

| ID | W | Day duty | W avg |
|----|--:|---------:|------:|
| afn | 4.0 | 0.25 | 1.00 |
| tls | 3.5 | 0.20 | 0.70 |
| ms | 8.0 | 0.08 | 0.64 |
| met | 0.8 | 0.50 | 0.40 |
| cam_env | 2.5 | 0.04 | 0.10 |
| cam_deck | 2.5 | 0.04 | 0.10 |
| **Sum** | | | **2.94** |

The stored `derived.science_avg_w_float_day` was **3.04**. That was a 0.10 W typo. Mass sum is **7600 g**. Non-image chemistry is **1950 kb/day** in `sensor-suite.json` (`400+800+600+150`); AFN+TLS+MS alone is **1800 kb/day**.

Non-science float-day loads: `2.50 + 0.80 + 0.30 + 1.50` = **5.10 W**.  
Float-day bus: `5.10 + 2.94` = **8.04 W**.  
Float-night: **3.60 W**. Night energy: `55 h × 3.60 W` = **198 Wh**.  
Usable battery: `400 Wh × 0.50` = **200 Wh**. Dusk spare on the v1 night load: **2 Wh**.  
Night recharge: `198 / (55 × 0.85)` = **4.24 W**.  
Dayside demand: `8.04 + 4.24` = **12.28 W**.  
Dayside generation: `28 W × 0.5` = **14.00 W**. Margin: **+1.72 W**.

Gondola slices already stored in JSON: `7.6 + 24 + 8.4 = 40` and `7.6 + 32 + 15.4 = 55`. The markdown “8–15 kg” line was the rounded form.

Published-class cases at **unchanged v0 duties**:

| Case | Science avg W | Bus W | Day demand W | Closes vs 14 W? |
|------|--------------:|------:|-------------:|-----------------|
| AFN 40 W @ 25% | 11.94 | 17.04 | 21.28 | no |
| AFN 40 W + ORIGIN 36 W | 14.18 | 19.28 | 23.52 | no |
| AFN 40 W @ 8%, v0 MS | 5.14 | 10.24 | 14.48 | no |

Zero-margin AFN duty if only AFN watts change and v0 MS stays: **6.8%**. An 8% AFN cut is not enough.

Mass residual convention: `residual_min = 40 − 32 − science_kg`, `residual_max = 55 − 24 − science_kg`.

| Case | Science kg | Residual kg |
|------|-----------:|-------------|
| v0 | 7.60 | +0.40 to +23.40 |
| A. published AFN + ORIGIN, compact TLS | 14.70 | −6.70 to +16.30 |
| B. A + mini-TLS 4.6 kg | 18.10 | −10.10 to +12.90 |
| C. MEMS-A instead of LDMS | 3.44 | +4.56 to +27.56 |

Case A fits the 40–55 kg bay only if the gondola is allocated toward the top of that band, or the 24–32 kg bus is held down. Tight corner `14.70 + 32 = 46.70 kg` exceeds the 40 kg floor by 6.70 kg.

---

## 2. Why average watts are not the whole power case

A 40 W AFN or 36 W LDMS exceeds the **28 W** solar peak. Every such burst is battery-assisted, including at noon.

v1 night spare is **2 Wh**. At dusk, solar is near zero, so a 40 W burst is almost entirely battery:

| Burst duration | 40 W AFN only | AFN + ~6.4 W rest-of-bus |
|----------------|--------------:|-------------------------:|
| 3 min | 2.0 Wh | 2.3 Wh |
| 15 min | 10.0 Wh | 11.6 Wh |
| 30 min | 20.0 Wh | 23.2 Wh |
| 2.75 h (5% of 55 h, one block) | 110 Wh | 128 Wh |

A 3-minute 40 W dusk burst already consumes the entire v1 night spare. Average-power closure does **not** prove night survival.

If AFN night keep-alive is shed (`0%` night), night load falls to **3.40 W** / **187 Wh**, and dusk spare rises to **13 Wh**. That still covers only about **17 minutes** of a 46 W dusk load.

Burst round-trip loss, estimated: AFN 40 W for 2.75 h with other day loads ≈ 46.4 W. Even at 28 W peak solar the pack supplies ≈ 18 W. Over a day that is tens of Wh of extra recharge. The dayside average must include this; a 0.3 W bookkeeping line is too small if bursts are allowed at average sun.

**Scheduling rule for any published-class CONOPS:** run AFN and LDMS only in the high-sun window; never in the last 10% of the dayside; never together.

---

## 3. Options considered (estimates)

These are the useful options from the earlier notes, recomputed. They are not an invitation to keep the trade open.

| Option | What changes | Science kg | Science avg W | Day demand W | Fits 28 W / 14 W avg? | Science return |
|--------|--------------|-----------:|--------------:|-------------:|------------------------|----------------|
| 1. Duty cut + MEMS-A | AFN 40 W @ 4%, MEMS-A 4 W @ 8%, TLS 20%, AFN night off | 3.44 | 3.22 | 12.32 | yes, +1.68 W | loses organics MS |
| 2. Event LDMS, lower TLS | AFN 40 W @ 4%, ORIGIN 36 W @ 3%, TLS 15% | 14.70 | 3.81 | 13.14 | yes, +0.86 W before burst RTE | keeps organics; TLS duty cut |
| 3. Grow patch to ~55 W | published AFN/ORIGIN at v0 duties | 14.70 | 14.18 | 23.52 | needs ~2× patch | keeps high duty; mass, fold, acid, visual-lock cost |
| 4. AFN thermal redesign to ~4 W | unverified | 6.6–14.7 | ~2.94–5.18 | unverified | unknown | keep only after a measured watt quote |
| **P. Provisional default** | AFN 40 W @ 5% / 0% night, ORIGIN 36 W @ 2%, TLS 20%, mutex, high-sun | 14.70 | 4.02 | ≈13.5 incl. burst RTE | yes, ≈+0.5 W | keeps organics and AFN time series |

Option P arithmetic:

- Science: `40×0.05 + 3.5×0.20 + 36×0.02 + 0.8×0.50 + 0.10 + 0.10` = **4.02 W**
- Bus: `5.10 + 4.02` = **9.12 W**
- Night with AFN shed: **3.40 W**, recharge **4.00 W**
- Average demand before burst RTE: **13.12 W**
- Estimated burst RTE if AFN/LDMS run near average sun: **~0.4 W**
- Estimated dayside demand: **~13.5 W** vs **14.0 W**

Hours per 55 h dayside slice at those duties: AFN **2.75 h**, ORIGIN **1.10 h**. That is less observing time than v0, and it is the duty the current patch can actually feed.

---

## 4. Provisional default

**Choose Option P.** Maximize scientific return by keeping AFN fluorescence **and** organics LDMS. Do not grow the polar patch, do not swap to MEMS-A, and do not overwrite the public v0 rows until ground tests pass.

Mass: keep the **40–55 kg** gondola cap. Allocate **48–55 kg** until the bus is weighed. Target bus **≤ 31.6 kg** if science stays 14.70 kg and contingency stays 8.4 kg (`14.70 + 31.6 + 8.4 = 54.7`). If the measured bus is heavier, trim bus mass first.

Power hardware: keep **28 W** peak / **400 Wh** until the dusk test fails.

This is cheap to reverse: it is a duty-cycle and scheduling rule plus two ground measurements, not a new envelope or a new battery buy.

### Ground tests (Gate 3 / PDR-lite, before any JSON watt change)

1. Measure AFN operating watts and whether the unit can cold-soak overnight.
2. Measure ORIGIN-class watts, mass, and sample-collection power.
3. Run a dusk battery test: full usable pack, simulated day with one AFN burst in the last two hours, then 55 h at 3.40 W. Record end-of-night spare.
4. Weigh the bus (structure/thermal/UHF/harness/battery/PDU).

### Change course if

| Trigger | Next move |
|---------|-----------|
| AFN operating power > 45 W, or AFN cannot cold-soak | cut AFN duty further, or start Option 4 thermal work |
| LDMS > 40 W or > 12.5 kg | drop to Option 1 MEMS-A and accept elemental-ion science |
| Dusk test ends night with < 10 Wh spare | raise battery nameplate or cut night load; do not grow solar first |
| Bus + 14.70 kg + 8.4 kg > 55 kg | trim bus, then cameras, then TLS mass; do not raise the 55 kg cap before Gate 0 film data |
| AFN 5% duty fails ground SNR | raise duty only if a solar+battery ground test still closes dayside **and** night |

Until those tests, public `sensor-suite.json` instrument rows stay at v0. The only live derived-power correction is 3.04 → 2.94 W.

---

## 5. Secondary hygiene (not blocking)

- Polar patch: `0.25 m² × 200 W/m² = 50 W` nominal vs `28 W` peak gives an implied **0.56** residual ratio (`28 / 50`) whose split across cover, seams, and extra cloud derate is unmeasured (a `0.25 m²` cap on a Ø 6.6 m sphere has <1% curvature cosine loss). Measure and separate those losses before any patch resize.
- Chemistry volume: AFN+TLS+MS `1.8 MB/day` vs `comms-link.json` `chem_day` `1.2 MB/day`. Lower published-class duties bring chemistry back toward the 1.2 MB slice. Align units (`kb` vs `kB`) in a later pass.
- Camera 4% of a 55 h dayside slice is 2.2 h powered, long for one still unless a window heater sits on that line. Power stays a placeholder until a datasheet with watts is cited.
