# Float-day power closure trade study — Issue #47 follow-on

**Date:** 2026-12-16  
**Author:** Builder Agent (Gemini) — engineering trade proposal for founder decision  
**Inputs:** [`2026-12-16-sensor-suite-review.md`](./2026-12-16-sensor-suite-review.md) (sources [S1]–[S11]), `site/content/data/sensor-suite.json` (v0.1), `site/content/data/power-budget.json` (v1.0), `site/content/data/comms-link.json` (v0.1), `site/content/data/mass-budget.json`  
**Status:** Decision support note. **No baseline instrument watts, duties, or solar numbers changed** pending founder selection.

---

## 1. Exact baseline power-closure envelope (v1.0)

From `site/content/data/power-budget.json` and `docs/power-budget-v1.md`:

- **Float-day non-science bus loads:** avionics `2.50 W` + UHF `0.80 W` + thermal `0.30 W` + unallocated margin `1.50 W` = **`5.10 W`**
- **Float-day v0 science loads (`Σ power_w × duty_float_day`):** `afn` `1.00 W` + `tls` `0.70 W` + `ms` `0.64 W` + `met` `0.40 W` + `cam_env` `0.10 W` + `cam_deck` `0.10 W` = **`2.94 W`** *(corrected from 3.04 W in `sensor-suite.json`)*
- **Float-day bus total:** `5.10 + 2.94` = **`8.04 W`**
- **Float-night load (~55 h dark):** **`3.60 W`** → `198.0 Wh` usable per night (`400 Wh` nameplate at 50% DoD)
- **Daytime battery recharge power (55 h day, 85% round-trip efficiency):** `198.0 Wh / (55 h × 0.85)` = **`4.24 W`**
- **Total daytime demand (baseline v1):** `8.04 + 4.24` = **`12.28 W`**
- **Dayside average generation (28 W peak × 0.5 cosine):** **`14.00 W`**
- **Baseline dayside headroom:** `14.00 − 12.28` = **`+1.72 W`** (`+12.3%` of generation)

**Hard ceiling on current 28 W polar patch:** with `5.10 W` bus + `4.24 W` night recharge = `9.34 W` fixed non-science daytime demand, **science day-average power cannot exceed `4.66 W`** for zero-margin closure, or **`3.26 W`** to preserve ≥10% generation margin (`≤12.60 W` total draw).

Notice that even cutting published AFN (`40 W`, [S1, S4]) to 8% duty (`3.20 W` for AFN alone) produces `5.14 W` science avg → `10.24 W` bus + `4.24 W` recharge = **`14.48 W > 14.00 W`** — it still fails to close on the 28 W patch.

---

## 2. Four closure options (for founder decision)

All options retain single-channel compact TLS (`1200 g`, `3.5 W`, [S5, S6]), `met` (`400 g`, `0.8 W`, 50% day duty = `0.40 W`), and two 4K cameras (`700 g` pair, `2.5 W` each, 4% day duty = `0.20 W` total).

**Gondola mass residual convention:** Across the independent `40–55 kg` gondola line (`mass-budget.json`) and `24–32 kg` structure/thermal/comms bus (`sensor-suite.json`), the true residual contingency envelope is `residual_min = 40 − 32 − science_kg` (tight corner: `40 kg` floor with `32 kg` max bus, leaving `8.0 kg` for science + contingency) to `residual_max = 55 − 24 − science_kg` (loose corner: `55 kg` cap with `24 kg` min bus, leaving `31.0 kg`). Baseline `7.60 kg` science yields `+0.40 to +23.40 kg` across this full box.

| Option | Architecture change | Science mass | True gondola residual (40–55 kg × 24–32 kg bus) | Science avg W | Float-day bus W | Night recharge W | Total day draw W | Required solar peak (avg) | Dayside margin | Science / risk trade-off |
|--------|---------------------|-------------:|------------------------------------------------:|--------------:|----------------:|-----------------:|-----------------:|--------------------------:|---------------:|--------------------------|
| **1. Duty cut + MEMS-A swap** | Published AFN `0.8 kg / 40 W` [S1, S4] @ **4%** day (cold-off night), MEMS-A `0.34 kg / 4 W` @ 8% [S1] instead of LDMS, TLS @ 20% | **3.44 kg** *(uses 0.8 kg AFN; 4.44 kg if keeping v0 1.8 kg AFN)* | **+4.56 to +27.56 kg** *(positive across full box)* | **3.22 W** | **8.32 W** | **4.00 W** *(3.40 W night)* | **12.32 W** | **28 W** (14.0 W) *(no patch growth)* | **+1.68 W (+12.0%)** | Closes cleanly on current patch, battery, and entire gondola mass box; **loses organics MS** (MEMS-A measures elemental ions, not molecular organics [S1]). |
| **2. Event-driven LDMS + mutual-exclusion peak scheduling** | Published AFN `0.8 kg / 40 W` [S1, S4] @ **4%** day, ORIGIN-VLF LDMS `11.6 kg / 36 W` @ **3%** day [S2], TLS @ 15% | **14.70 kg** *(0.8 kg AFN + 11.6 kg LDMS)* | **−6.70 to +16.30 kg** *(tight corner: 14.70 + 32 = 46.70 kg exceeds 40 kg floor by 6.70 kg)* | **3.81 W** | **8.91 W** | **4.24 W** *(3.60 W night)* | **13.15 W** | **28 W** (14.0 W) or **34 W** (17.0 W) | **+0.85 W (+6.1%)** on 28 W; **+3.85 W (+22.6%)** on 34 W | Preserves full organics LDMS; **requires gondola ≥46.7 kg at 32 kg bus (or bus ≤25.3 kg at 40 kg floor)** and **strict mutual-exclusion scheduling** (never run 40 W AFN + 36 W LDMS together); ~2.2 h AFN + ~1.65 h LDMS per 55 h Venus day. |
| **3. ~55 W polar patch growth (keep v0 duties)** | Published AFN `0.8 kg / 40 W` @ 25%, ORIGIN LDMS `11.6 kg / 36 W` @ 8%, TLS @ 20% | **14.70 kg** *(0.8 kg AFN + 11.6 kg LDMS)* | **−6.70 to +16.30 kg** *(same 46.70 kg tight-corner shortfall before added patch/harness mass)* | **14.18 W** | **19.28 W** | **4.24 W** | **23.52 W** | **~55 W** (~27.7 W avg, 15% margin) | **+4.15 W (+15%)** | Preserves high duty cycles + LDMS, **but ~2× polar-patch area/mass** (~0.5 m² cap footprint) increases packed-envelope folding and acid-exposure risk on top of the tight-corner mass exceedance. |
| **4. Unverified AFN thermal redesign** | Redesign AFN temperature stabilization from 40 W down to ~4 W class for slow float thermal rate | **6.60–14.70 kg** *(6.60–7.60 kg with v0 MS; 14.70 kg with ORIGIN LDMS)* | **−6.70 to +24.40 kg** *(+0.40 to +23.40 kg at v0 7.60 kg; −6.70 to +16.30 kg with LDMS)* | **~2.94–5.18 W** | **~8.04–10.28 W** | **4.24 W** | **~12.28–14.52 W** | **28–34 W** | **Unverified** | Seager et al. [S1 §3.2] note 40 W is dominated by descent thermal stabilization, so float may need less — **but TRL 2–3 / unverified** until a sensor partner quotes watts. |

### Peak-power & battery C-rate note (critical for Options 1–3)

Even when average watts close, operating a **40 W** AFN or **36 W** LDMS exceeds the `28 W` peak solar output. The `400 Wh` Li-ion pack must buffer peak bursts (at `40 W + 5 W` bus = `45 W`, roughly `0.11 C` on a `400 Wh` pack — electrically benign if cell discharge temperature is within spec). Running AFN (`40 W`) and ORIGIN (`36 W`) simultaneously (`~81 W` bus peak) is unnecessary under the event-driven CONOPS (`AFN flags fluorescence → AFN powers down → LDMS acquires`) and should be prohibited by flight-software mode interlocking.

### Night-standby sensitivity

`power-budget.json` carries `afn_keep = 4.0 W × 0.05 = 0.20 W` at night. If an AFN-class unit requires continuous active thermal control at night rather than cold-off soak, every `+1.0 W` of night average load adds `+55 Wh` per night (`+110 Wh` battery nameplate at 50% DoD) and `+1.18 W` of daytime recharge draw. **Action for Gate 4 (PDR-lite):** confirm cold-off survival temperature with a nephelometer partner (`partners.json` `p-sensor-lab`).

---

## 3. Secondary budget-hygiene items flagged for PDR-lite

1. **Polar-patch area vs peak watts (`power-budget.json` line 203 & `docs/power-budget-v1.md` line 24):** The notes cite `~0.25 m²` polar patch at `~200 W/m²` electrical (= `50 W` raw) alongside `float_solar_w_peak_est = 28 W`. That implies a **0.56 combined packing / spherical-cap incidence factor** (~`0.14 m²` effective active cell area). Document this factor explicitly before growing or freezing patch size in Gate 4.
2. **Chemistry data volume vs downlink (`sensor-suite.json` vs `comms-link.json`):** Non-image chemistry in `sensor-suite.json` sums to `afn 400 + tls 800 + ms 600 = 1,800` kilobytes/day (`1.8 MB/day`, using the kilobyte convention in `docs/sensor-suite-baseline.md`), whereas `comms-link.json` budgets `chem_day = 1.2 MB/day` against a `1.8 MB/day` typical Earth downlink. Adopting lower AFN/MS duty cycles under Options 1 or 2 naturally brings chemistry data inside the `1.2 MB/day` typical downlink slice; standardize `kB/day` vs `kb/day` casing in v1.0 of `sensor-suite.json`.

---

## 4. Recommended founder decision path

- **Near-term baseline recommendation:** **Option 2 (with 34 W polar patch)** if preserving organics mass spectrometry is a Tier-1 science objective — **explicitly allocating gondola mass to `47.5–55 kg` (upper half of the `40–55 kg` band, giving `+0.80 to +8.30 kg` residual at a `32 kg` bus, since `14.70 + 32 = 46.70 kg` breaks even near mid-band) or holding bus mass `≤25.3 kg` at the `40 kg` floor** — **or Option 1 (MEMS-A swap)** if holding positive mass margin across the entire `40–55 kg` × `24–32 kg` box (`+4.56 to +27.56 kg`) and minimizing hardware cost inside the $500k all-in target takes precedence over LDMS complexity.
- **No change to Gate 0–2 critical path:** envelope film qualification (R-01) remains the binding physical gate; sensor down-select closes in Gate 4 (PDR-lite) once a sensor partner is named.
