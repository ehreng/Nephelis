# D11 cross-consistency audit: science payload duty-cycle scheduling and 21-day end-to-end data-downlink closure

**Date:** 2026-12-19  
**Author:** Grok agent audit (read-only against baseline docs and JSON)  
**Scope:** `site/content/data/sensor-suite.json` (v0.1), `site/content/data/power-budget.json`, `site/content/data/comms-link.json`, `docs/sensor-suite-baseline.md`, `docs/conops-v0.9.md`, and `docs/requirements-baseline-v0.9.md`, cross-checked against the audited D1–D10 envelopes in PRs #64 (`e93d4ab`), #66/#67 (D3, `4e86b11` / `afc706d`), #68/#69 (D4, `ef5efb4` / `3d4aa7d`), #71/#72 (D5, `ce1333f` / `7632436`), #73/#76 (D6, `10e0c4b` / `b37782a`), #74/#75 (D7, `016a0da` / `440daa9`), #77/#78 (D8, `11ba67d` / `29ff734`), #79/#80 (D9, `81f10ab` / `90bd01c`), and #81 (D10, `aef2ce4`).  
**Status:** Grok agent audit only. **No baseline JSON or doc is changed in this PR.** This file is deliberately the only file changed so it cannot conflict with any other open PR. No instrument, radio, storage device, supercapacitor, or vendor is selected; no flight heritage is claimed for AETHER; no NASA affiliation; founder decides and merges.

---

## 0. Executive summary

Every figure below was independently computed in Python from `main` (`926ecd7`) and the anchored D1–D10 constants. Six operational findings govern D11 science scheduling and 21-day end-to-end downlink closure:

1. **Entry local solar time shifts 21-day sunlit science availability by up to +64.80 h (+29.51%).** Under the VEGA-anchored solar-relative superrotation circuits from PR #71/#72 (**146.40 h** at Vega 1 69 m/s; **152.69 h** at Vega 2 66 m/s; equatorial half-circuits **73.20 h** and **76.35 h**), a **21-Earth-day (504.00 h)** mission completes **3.4427** (Vega 1) or **3.3008** (Vega 2) full circuits. Entering at dawn yields **284.40 h** (56.43%) or **274.96 h** (54.56%) sunlit science across **3.00** nights; entering at dusk yields **219.60 h** (43.57%) or **229.04 h** (45.44%) sunlit science across **3.89** or **3.60** nights.
2. **A strict non-overlapping 24 h token schedule closes under v0 (Option A/B) with 36.92–37.33% temporal slack and 13.30 W peak bus draw.** Summing all non-`met` science slots (`afn` 360.0 + `tls` 288.0 + `ms` 115.2 + `cam_env` 57.6 + `cam_deck` 57.6 = **878.4 min/day**) plus UHF TX (**24.0–30.0 min/day**) uses **902.4–908.4 min/day** (**62.67–63.08%**), leaving **531.6–537.6 min/day** slack. With avionics (**2.50 W**) + thermal fan (**2.00 W**) + `met` (**0.80 W**) = **5.30 W** background, no single v0 slot exceeds **13.30 W** (UHF TX 8.0 W DC or v0 MS 8.0 W), holding **6.70 W (33.5%)** headroom under the D8/D9 **<=20 W** bus cap.
3. **Published-class AFN (40 W) and ORIGIN (36 W) violate the <=20 W bus cap even in isolation.** With avionics + `met` (**3.30 W**, thermal fan off, TX off), ORIGIN draws **39.30 W** (**+19.30 W**, **1.96x** cap) and AFN draws **43.30 W** (**+23.30 W**, **2.17x** cap; **45.30 W** with fan on). Supporting pulsed bursts without exceeding the 20 W battery rail requires a D9 Option C secondary/supercapacitor rail sized to **233.0–2,796.0 J** (**0.0647–0.7767 Wh**) for 10–120 s AFN excess bursts (**400.0–4,800.0 J** full 40 W rail) or **193.0–2,316.0 J** (**0.0536–0.6433 Wh**) for ORIGIN excess bursts.
4. **FDIR load-shedding preserves 81.95–96.06% of 21-day science Wh across 1–3 cold nights, but a single 50 km thermal day-shed costs 30.30% of sunlit science.** Against the nominal 50/50 21-day science energy baseline (**851.76 Wh** = 740.88 Wh day + 110.88 Wh night), shedding night science (**0.44 W**) across 1–3 Vega-2 nights (76.35 h each) costs **33.59–100.78 Wh** (96.06–88.17% retained; **81.95–93.98%** if each cold night also delays daytime science by 6 h for SoC > 45% recharge). By contrast, a 50 km thermal excursion forcing `SAFE_FLOAT` daytime shedding (PR #81) costs **17.64 / 35.28 / 70.56 / 224.47 Wh** over 6 / 12 / 24 / 76.35 h (**2.38–30.30%** of sunlit science).
5. **Nominal single-day UHF closure hides a severe multi-week backlog-drain trap after any relay outage.** While D9 Option A (**1,356,660 B/day**) fits D3 A (**1.44 MB/day**) with **+83.34 kB/day** spare, a **3-day relay outage** accumulates **4.070 MB** that requires **48.84 days** to drain — **2.33x** the entire 21-day mission. Likewise, D9 Option B (**1,663,320 B/day**) fits D3 B (**1.80 MB/day**) with **+136.68 kB/day** spare, yet a 3-day outage (**4.990 MB**) takes **36.51 days** to drain (**1.74x** mission life). Only pairing D9 Option A with D3 B (**+443.34 kB/day**, **9.18 d** drain) or stepping to a **16 kbps × 24 min/day** UHF hop (**2.88 MB/day**, **2.67–4.10 d** drain for Options A/B) recovers within the 21-day mission.
6. **Strict 4-tier priority queueing protects 100.0% of Tier 1 HK across all degraded cases, while S-band DTE is strictly Tier 0 survival + partial Tier 1.** Even at **33.33% missed passes** (1 of 3 daily contacts lost), Tier 1 `AETHER-G3/2` (**6,660–13,320 B/day**) retains **100.0%** delivery; thumbnails absorb the first 10% contact loss (**71.1%** delivered under Option B + D3 B while chemistry stays **100.0%**). On total relay loss, D8 Option B S-band DTE on DSN 70 m (**6.38 / 12.76 / 31.91 bps**) moves **2,871 / 5,742 / 14,360 B/h** — **4.14–20.72%** of Option B even at an unrealistic 24 h/day continuous pass — confirming DTE is survival-beacon and selective HK only.

---

## 1. Venus diurnal and 21-day mission timeline

From PR #71/#72 (`ce1333f` / `7632436`): at 55 km float altitude, circumference is `2 * pi * (6051.8 + 55.0) = 38,370.2 km`, and the prograde sub-solar drift is `38,370.2 km / 2802.0 h = 3.80 m/s`, adding to retrograde zonal wind. Over a **21-Earth-day = 504.00 h** mission:

| Wind case | Solar-rel. speed | Full circuit | Half-circuit (day = night) | Circuits in 504.00 h | Dawn-entry day / night (nights) | Dusk-entry day / night (nights) | Dawn vs. dusk sunlit gain |
|---|---:|---:|---:|---:|---|---|---|
| Vega 1 (69 m/s) | 72.80 m/s | **146.40 h** (6.100 d) | **73.20 h** (3.050 d) | **3.4427** (3 full + 64.80 h) | **284.40 h** (56.43%) / **219.60 h** (43.57%) (**3.00**) | **219.60 h** (43.57%) / **284.40 h** (56.43%) (**3.89**) | **+64.80 h (+29.51%)** |
| Vega 2 (66 m/s) | 69.80 m/s | **152.69 h** (6.362 d) | **76.35 h** (3.181 d) | **3.3008** (3 full + 45.93 h) | **274.96 h** (54.56%) / **229.04 h** (45.44%) (**3.00**) | **229.04 h** (45.44%) / **274.96 h** (54.56%) (**3.60**) | **+45.93 h (+20.05%)** |
| Symmetric 50/50 ref. | — | — | — | — | **252.00 h** (50.00%) / **252.00 h** (50.00%) | — | — |

**Operational implication:** Targeting **dawn-side entry** (just after sunrise) maximizes sunlit science time (+20.05% to +29.51%), guarantees immediate solar charging after entry/inflation, and limits the 21-day mission to exactly **3 full Venus nights** instead of nearly 4.

---

## 2. Instrument duty-cycle audit and non-overlapping 24 h power-token schedule

### 2.1 Per-instrument baseline vs. published-class audit (`sensor-suite.json`)

| Instrument | v0 Active W | Pub.-class Active W | Day duty (min/day) | v0 Day avg W (Wh/day) | Night duty (min/day) | v0 Night avg W (Wh/day) | Raw data (kB/day) |
|---|---:|---:|---:|---:|---:|---:|---:|
| `afn` | 4.0 W | **40.0 W** | 0.25 (360.0 min) | 1.00 W (24.00 Wh) | 0.05 (72.0 min)* | 0.20 W (4.80 Wh) | 400 |
| `tls` | 3.5 W | 3.5 W | 0.20 (288.0 min) | 0.70 W (16.80 Wh) | 0.00 (0.0 min) | 0.00 W (0.00 Wh) | 800 |
| `ms` (ORIGIN) | 8.0 W | **36.0 W** | 0.08 (115.2 min) | 0.64 W (15.36 Wh) | 0.00 (0.0 min) | 0.00 W (0.00 Wh) | 600 |
| `met` | 0.8 W | 0.8 W | 0.50 (720.0 min) | 0.40 W (9.60 Wh) | 0.30 (432.0 min) | 0.24 W (5.76 Wh) | 150 |
| `cam_env` | 2.5 W | 2.5 W | 0.04 (57.6 min) | 0.10 W (2.40 Wh) | 0.00 (0.0 min) | 0.00 W (0.00 Wh) | 8,000 |
| `cam_deck` | 2.5 W | 2.5 W | 0.04 (57.6 min) | 0.10 W (2.40 Wh) | 0.00 (0.0 min) | 0.00 W (0.00 Wh) | 8,000 |
| **Total** | **21.30 W** (all-on) | **85.30 W** (all-on) | **878.4 min** (excl. `met`) | **2.94 W (70.56 Wh)** | **504.0 min** | **0.44 W (10.56 Wh)** | **17,950** |

*Note:* Under D9 Option B (PR #80), if AFN draws 40.0 W, night duty must be interlocked to **<=0.5%** (7.2 min/day) so night avg remains 0.20 W. On the dayside, D5 Option B caps 40 W AFN at **<=6.81%** (**98.06 min/day**, **2.724 W** avg / **65.38 Wh/day**) and D1 caps it at **<=8.00%** (**115.20 min/day**, **3.200 W** avg / **76.80 Wh/day**).

### 2.2 Non-overlapping 24 h time-division schedule and 28 V bus peak proof

Assigning `met` (0.80 W) to continuous background alongside active avionics (2.50 W) and optional thermal fan (2.00 W) gives a background bus draw of **3.30 W** (fan off) or **5.30 W** (fan on). Scheduling all remaining high-power loads as **mutually exclusive power tokens** (with UHF TX and S-band TX hardware-interlocked per PR #81):

- **Total exclusive token time:** `360.0 (afn) + 288.0 (tls) + 115.2 (ms) + 57.6 (cam_env) + 57.6 (cam_deck) + 24.0 (D3 A UHF)` = **902.4 min/day** (**62.67%**; **537.6 min/day** = **37.33%** slack).
- **With D3 B expanded UHF (30.0 min/day):** **908.4 min/day** (**63.08%**; **531.6 min/day** = **36.92%** slack).

| Exclusive token slot | Token load | Bus draw (fan off: +3.30 W) | Margin vs. 20 W cap | Bus draw (fan on: +5.30 W) | Margin vs. 20 W cap | Status vs. D8/D9 <=20 W cap |
|---|---:|---:|---:|---:|---:|---|
| UHF TX (2 W RF @ 25% PAE) | 8.00 W | **11.30 W** | +8.70 W (0.57x) | **13.30 W** | +6.70 W (0.67x) | **PASS** |
| MS v0 | 8.00 W | **11.30 W** | +8.70 W (0.57x) | **13.30 W** | +6.70 W (0.67x) | **PASS** |
| AFN v0 | 4.00 W | **7.30 W** | +12.70 W (0.36x) | **9.30 W** | +10.70 W (0.47x) | **PASS** |
| TLS | 3.50 W | **6.80 W** | +13.20 W (0.34x) | **8.80 W** | +11.20 W (0.44x) | **PASS** |
| Single camera (`cam_env` / `cam_deck`) | 2.50 W | **5.80 W** | +14.20 W (0.29x) | **7.80 W** | +12.20 W (0.39x) | **PASS** |
| Both cameras together | 5.00 W | **8.30 W** | +11.70 W (0.42x) | **10.30 W** | +9.70 W (0.52x) | **PASS** |
| **ORIGIN published-class** | **36.00 W** | **39.30 W** | **−19.30 W (1.96x)** | **41.30 W** | **−21.30 W (2.06x)** | **FAIL** (needs D9 Opt C rail) |
| **AFN published-class** | **40.00 W** | **43.30 W** | **−23.30 W (2.17x)** | **45.30 W** | **−25.30 W (2.26x)** | **FAIL** (needs D9 Opt C rail) |

### 2.3 Supercapacitor / secondary rail burst energy sizing for published-class AFN & ORIGIN (D9 Option C)

If the 28 V primary bus is capped at 20 W (fan off, TX off), the secondary/supercapacitor buffer must supply either the **excess above 20 W** (23.3 W for AFN; 19.3 W for ORIGIN) or the **full instrument rail** (40.0 W / 36.0 W) during each pulse:

| Burst duration | AFN excess >20 W (23.3 W) | AFN full rail (40.0 W) | ORIGIN excess >20 W (19.3 W) | ORIGIN full rail (36.0 W) |
|---:|---:|---:|---:|---:|
| 10 s | **233.0 J** (0.0647 Wh) | 400.0 J (0.1111 Wh) | **193.0 J** (0.0536 Wh) | 360.0 J (0.1000 Wh) |
| 30 s | **699.0 J** (0.1942 Wh) | 1,200.0 J (0.3333 Wh) | **579.0 J** (0.1608 Wh) | 1,080.0 J (0.3000 Wh) |
| 60 s | **1,398.0 J** (0.3883 Wh) | 2,400.0 J (0.6667 Wh) | **1,158.0 J** (0.3217 Wh) | 2,160.0 J (0.6000 Wh) |
| 120 s | **2,796.0 J** (0.7767 Wh) | 4,800.0 J (1.3333 Wh) | **2,316.0 J** (0.6433 Wh) | 4,320.0 J (1.2000 Wh) |

---

## 3. Science availability under PR #81 FDIR load-shedding

Using the nominal 50/50 21-day baseline (**252.00 h day × 2.94 W = 740.88 Wh**; **252.00 h night × 0.44 W = 110.88 Wh**; total **851.76 Wh**), we quantify science energy lost under PR #81's cold-night `SAFE_FLOAT` shedding (60 km, 3 W heater) and 50 km hot-sink thermal excursions (breaching 60 °C in 0.59–1.71 h):

| FDIR shedding scenario | Shed duration & load | Science Wh lost | Sunlit science lost | 21-day total science Wh retained |
|---|---|---:|---:|---:|
| 1 cold night (76.35 h night shed only) | 76.35 h @ 0.44 W | **−33.59 Wh** | 0.00% | **96.06%** |
| 1 cold night + 6 h morning recharge delay (SoC < 45%) | 76.35 h @ 0.44 W + 6 h @ 2.94 W | **−51.23 Wh** | 2.38% | **93.98%** |
| 2 cold nights (night shed only / +6 h morning each) | 152.70 h @ 0.44 W (+12 h @ 2.94 W) | **−67.19 / −102.47 Wh** | 0.00% / 4.76% | **92.11% / 87.97%** |
| 3 cold nights (night shed only / +6 h morning each) | 229.05 h @ 0.44 W (+18 h @ 2.94 W) | **−100.78 / −153.70 Wh** | 0.00% / 7.14% | **88.17% / 81.95%** |
| 50 km thermal excursion: 6 h daytime shed | 6.00 h @ 2.94 W | **−17.64 Wh** | **2.38%** | **97.93%** |
| 50 km thermal excursion: 12 h daytime shed | 12.00 h @ 2.94 W | **−35.28 Wh** | **4.76%** | **95.86%** |
| 50 km thermal excursion: 24 h daytime shed | 24.00 h @ 2.94 W | **−70.56 Wh** | **9.52%** | **91.72%** |
| 50 km thermal excursion: 1 full Venus day (76.35 h) | 76.35 h @ 2.94 W | **−224.47 Wh** | **30.30%** | **73.65%** |

**Key takeaway:** Nightside FDIR shedding has modest science impact (3.94–18.05% across 1–3 nights) because 87.0% of science Wh occurs on the dayside; avoiding prolonged 50 km hot-sink excursions is far more critical for science yield.

---

## 4. 21-day end-to-end data production vs. downlink closure

### 4.1 Nominal 21-day closure and 3-day outage recovery time

Using the exact on-air daily totals (+25% RS/framing overhead) from PR #80 (`90bd01c`):
- **D9 Option A:** **1,356,660 B/day** (Tier 1 G3/2 10-min 6,660 B + compressed chem 1,250,000 B + 4×20 kB thumbs 100,000 B) = **28.4899 MB** over 21 days (total 21-day storage with raw cameras + 25% margin = **448.49 MB**).
- **D9 Option B:** **1,663,320 B/day** (Tier 1 G3/2 5-min 13,320 B + chem 1,500,000 B + 6×20 kB thumbs 150,000 B) = **34.9297 MB** over 21 days (total 21-day storage with raw cameras + 25% margin = **454.93 MB**).
- **D9 Option C (full / non-image):** **2,638,320 B/day** (**55.4047 MB** / 21 d; with 2×150 kB stills 375,000 B) or **2,263,320 B/day** (**47.5297 MB** / 21 d non-image; total 21-day storage with raw cameras + 25% margin = **475.40 MB**).

Downlink hops: **D3 A** = 8 kbps × 24 min/day = **1,440,000 B/day** (**30.240 MB** / 21 d); **D3 B** = 8 kbps × 30 min/day (or 10 kbps × 24 min/day) = **1,800,000 B/day** (**37.800 MB** / 21 d); **High-rate UHF** = 16 kbps × 24 min/day = **2,880,000 B/day** (**60.480 MB** / 21 d).

| Science option | UHF hop | Net daily surplus / deficit | 21-day ending backlog | 3-day outage backlog | Days to drain 3-day backlog |
|---|---|---:|---:|---:|---:|
| **D9 Option A** (1.3567 MB/d) | D3 A (1.44 MB/d) | **+83.34 kB/d** | 0.000 MB | 4.070 MB | **48.84 d** (>21 d mission) |
| **D9 Option A** (1.3567 MB/d) | D3 B (1.80 MB/d) | **+443.34 kB/d** | 0.000 MB | 4.070 MB | **9.18 d** (closes) |
| **D9 Option A** (1.3567 MB/d) | 16 kbps × 24 m (2.88 MB/d) | **+1,523.34 kB/d** | 0.000 MB | 4.070 MB | **2.67 d** (closes) |
| **D9 Option B** (1.6633 MB/d) | D3 A (1.44 MB/d) | **−223.32 kB/d** | **4.690 MB** | 4.990 MB | **Never drains** |
| **D9 Option B** (1.6633 MB/d) | D3 B (1.80 MB/d) | **+136.68 kB/d** | 0.000 MB | 4.990 MB | **36.51 d** (>21 d mission) |
| **D9 Option B** (1.6633 MB/d) | 16 kbps × 24 m (2.88 MB/d) | **+1,216.68 kB/d** | 0.000 MB | 4.990 MB | **4.10 d** (closes) |
| **D9 Option C full** (2.6383 MB/d) | D3 A (1.44 MB/d) | **−1,198.32 kB/d** | **25.165 MB** | 7.915 MB | **Never drains** |
| **D9 Option C full** (2.6383 MB/d) | D3 B (1.80 MB/d) | **−838.32 kB/d** | **17.605 MB** | 7.915 MB | **Never drains** |
| **D9 Option C full** (2.6383 MB/d) | 16 kbps × 24 m (2.88 MB/d) | **+241.68 kB/d** | 0.000 MB | 7.915 MB | **32.75 d** (>21 d mission) |
| **D9 Option C non-img** (2.2633 MB/d) | 16 kbps × 24 m (2.88 MB/d) | **+616.68 kB/d** | 0.000 MB | 6.790 MB | **11.01 d** (closes) |

*Note on nightside drain:* Because `tls`, `ms`, `cam_env`, and `cam_deck` have zero night duty in `sensor-suite.json`, nightside UHF contacts (already budgeted at `uhf_rare` 8 W × 0.02 = 28.8 min/day in `power-budget.json`) provide an operational backlog-drain window if the relay orbiter schedules nightside passes.

### 4.2 Degraded-contact sensitivity and priority queue preservation

Enforcing strict priority dequeue order — **Tier 0 Survival (S-band) → Tier 1 `AETHER-G3/2` HK + `TYPE=2` FSW events → Tier 2 chemistry spectra → Tier 2 thumbnails/stills → raw 4K cameras (onboard only)** — yields:

| Pairing | Missed passes | Effective UHF cap | Net surplus / deficit | 21-day backlog | Tier 1 HK delivered | Tier 2 Chem delivered | Tier 2 Thumbnails delivered |
|---|---:|---:|---:|---:|---:|---:|---:|
| **D9 A + D3 A** | 10% | 1.296 MB/d | −60.66 kB/d | 1.274 MB | **100.0%** | **100.0%** | **39.3%** |
| **D9 A + D3 A** | 20% | 1.152 MB/d | −204.66 kB/d | 4.298 MB | **100.0%** | **91.6%** | 0.0% |
| **D9 A + D3 A** | 33.33% (1/3) | 0.960 MB/d | −396.66 kB/d | 8.330 MB | **100.0%** | **76.3%** | 0.0% |
| **D9 A + D3 B** | 20% | 1.440 MB/d | **+83.34 kB/d** | **0.000 MB** | **100.0%** | **100.0%** | **100.0%** |
| **D9 A + D3 B** | 33.33% (1/3) | 1.200 MB/d | −156.66 kB/d | 3.290 MB | **100.0%** | **95.5%** | 0.0% |
| **D9 B + D3 B** | 10% | 1.620 MB/d | −43.32 kB/d | 0.910 MB | **100.0%** | **100.0%** | **71.1%** |
| **D9 B + D3 B** | 20% | 1.440 MB/d | −223.32 kB/d | 4.690 MB | **100.0%** | **95.1%** | 0.0% |
| **D9 B + D3 B** | 33.33% (1/3) | 1.200 MB/d | −463.32 kB/d | 9.730 MB | **100.0%** | **79.1%** | 0.0% |
| **D9 C + D3 B** | 0% | 1.800 MB/d | −838.32 kB/d | 17.605 MB | **100.0%** | **79.4%** | 0.0% |

### 4.3 Relay outage buffer growth and S-band DTE failover (D8 Option B, DSN 70 m)

| Science option | 1-day outage | 3-day outage | 7-day outage | Days to fill 16 MB / 32 MB / 64 MB downlink partition |
|---|---:|---:|---:|---|
| D9 Option A | 1.357 MB | 4.070 MB | 9.497 MB | **11.79 d / 23.59 d / 47.17 d** |
| D9 Option B | 1.663 MB | 4.990 MB | 11.643 MB | **9.62 d / 19.24 d / 38.48 d** |
| D9 Option C (full) | 2.638 MB | 7.915 MB | 18.468 MB | **6.06 d / 12.13 d / 24.26 d** |

On total relay loss, D8 Option B S-band DTE (DSN 70 m) provides:

| S-band RF power (DSN 70 m bitrate) | 1 h pass | 2 h pass | 4 h pass | 24 h continuous | % of Tier 1 (5 min, 13,320 B) in 2 h | % of D9 Option B in 24 h |
|---|---:|---:|---:|---:|---:|---:|
| 1 W RF (**6.38 bps**) | 2,871 B | 5,742 B | 11,484 B | 68,904 B | **43.1%** | **4.14%** |
| 2 W RF (**12.76 bps**) | 5,742 B | 11,484 B | 22,968 B | 137,808 B | **86.2%** | **8.29%** |
| 5 W RF (**31.91 bps**) | 14,360 B | 28,719 B | 57,438 B | 344,628 B | **215.6%** | **20.72%** |

---

## 5. Prioritized D11 decision table

| # | D11 decision item | Quantitative trigger from this audit | Coupled decisions |
|---:|---|---|---|
| 1 | **Entry local solar time target** | Dawn-side entry yields **+45.93 to +64.80 h** (+20.05% to +29.51%) more sunlit science and caps 21-day nights at **3.00** vs. 3.60–3.89 for dusk entry. | D5, D7 |
| 2 | **Enforce non-overlapping 24 h power-token scheduler** | Closes v0 (Options A/B) at **13.30 W** peak (**<=20 W** cap, 33.5% headroom) with **36.92–37.33%** daily time slack; hard-locks UHF vs. S-band TX. | D8, D9, D10 |
| 3 | **Secondary/supercap rail for published-class AFN/ORIGIN** | Published AFN (**43.30 W**) and ORIGIN (**39.30 W**) breach the 20 W cap by 1.96–2.17x; require D9 Option C rail (**233–2,796 J** excess / **400–4,800 J** full for 10–120 s bursts). | D1, D5, D8, D9 |
| 4 | **Backlog-drain margin & nightside UHF pass policy** | D9 A + D3 A (**48.84 d** drain) and D9 B + D3 B (**36.51 d** drain) cannot clear a 3-day outage on daytime passes alone; pick **D9 A + D3 B** (9.18 d drain), **16 kbps UHF** (2.67–4.10 d), or authorize **nightside UHF drain passes** inside `uhf_rare` (28.8 min/d). | D3, D5, D8, D9 |
| 5 | **Priority downlink queue & dedicated flash partition** | Enforce **Tier 0 → Tier 1 G3/2 → Tier 2 Chem → Tier 2 Thumbnails → Raw 4K** so Tier 1 stays **100.0%** intact at 33% pass loss; reserve **>=32 MB** dedicated downlink queue partition (survives 19.2–23.6 d of Option A/B outage) separate from the **448.49–475.40 MB** raw-image ring buffer. | D9, D10 |
| 6 | **FDIR daytime thermal protection & S-band DTE scope** | Prioritize avoiding 50 km hot-sink day-sheds (**−30.30%** sunlit science per Venus day) over cold-night science loss; keep S-band DTE strictly **Tier 0 survival + selective Tier 1 HK** (4.14–8.29% of Option B even at 24 h/d for 1–2 W RF). | D6, D8, D10 |

---

## 6. Verification and hygiene checklist

- [x] Every diurnal circuit, sunlit/night split, instrument duty/energy sum, non-overlapping bus peak, supercap burst energy, FDIR shedding loss, 21-day downlink surplus/backlog, 3-day outage drain time, degraded-contact priority delivery, buffer fill time, and S-band DTE capacity independently computed in Python with 0 mismatches.
- [x] Single file added: `research/notes/2026-12-19-science-payload-ops-and-data-downlink-audit.md` only; zero changes to `site/content/data/`, `docs/`, or any other path.
- [x] Zero private/personal info, zero local filesystem paths, zero escaped backticks, zero external unverified URLs.
- [x] `pnpm run ci` in `site/` exits 0 (all 6 gates).
