# D11 science payload ops and 21-day data-downlink v1: corrective baseline options A/B/C

**Date:** 2026-12-19  
**Author:** Grok agent proposal (read-only against baseline docs and JSON)  
**Scope:** Corrective v1 baseline decision options for science payload duty-cycle scheduling, supercapacitor/secondary burst rail sizing, nightside UHF backlog-drain policy, priority downlink queuing, FDIR load-shedding retention, and S-band DTE survival failover — reconciling the D11 audit in PR #82 (`08b8796`) against `site/content/data/sensor-suite.json` (v0.1), `site/content/data/power-budget.json`, `site/content/data/comms-link.json`, `docs/sensor-suite-baseline.md`, `docs/conops-v0.9.md`, and `docs/requirements-baseline-v0.9.md`, and cross-checked against D3 (PR #66 `4e86b11`, #67 `afc706d`), D4 (PR #68 `ef5efb4`, #69 `3d4aa7d`), D5 (PR #71 `ce1333f`, #72 `7632436`), D6 (PR #73 `10e0c4b`, #76 `b37782a`), D7 (PR #74 `016a0da`, #75 `440daa9`), D8 (PR #77 `11ba67d`, #78 `29ff734`), D9 (PR #79 `81f10ab`, #80 `90bd01c`), and D10 (PR #81 `aef2ce4`).  
**Status:** **Grok agent proposal only.** No baseline JSON or doc is changed in this PR. This file is deliberately the only file changed so it cannot conflict with any other open PR. No instrument, supercapacitor, radio, storage device, or vendor is selected; no flight heritage is claimed for AETHER; no NASA affiliation; founder decides and merges.

---

## 0. Executive summary

PR #82 (`08b8796`) identified six quantitative operational gaps across science scheduling, 28 V bus peak enforcement, published-class instrument bursts, 3-day relay outage recovery, priority queue partitioning, and FDIR/S-band survival scope. This note defines three self-consistent v1 corrective baseline options (**A**, **B**, **C**) with every figure verified in Python against `main` (`926ecd7`) and D3–D10:

- **Option A — Lean / Strictly-Bounded v1 ("v0 science + D9 A + D3 B drain margin"; pairs with D3 B, D5 A/C, D8 B, D9 A):** Enforces a strict non-overlapping 24 h power-token schedule (**908.4 min/d** occupied, **36.92%** slack) holding instantaneous 28 V bus peak at **<=13.30 W** (**6.70 W / 33.5%** headroom under the 20 W D8/D9 cap). Keeps v0 science (**2.94 W** day / **0.44 W** night) and D9 Option A telemetry (**1,356,660 B/d**) over the D3 Option B daytime UHF hop (**1.80 MB/d**, 8 kbps x 30 min/d) for **+443.34 kB/d** surplus — draining a 3-day relay outage (**4.070 MB**) in **9.18 d** with **0.000 MB** 21-day backlog even at **20%** missed passes.
- **Option B — Recommended Balanced ("v0 or Compact-Pub Science + D9 B + Authorized Nightside `uhf_rare` Drain + S-band DTE Survival"; pairs with D3 B, D5 A/C, D6 B, D8 B, D9 B):** Keeps the same **<=13.30 W** non-overlapping scheduler for v0 science (and mandates burst isolation or duty-limited sub-slots if published-class AFN/ORIGIN is flown). Runs D9 Option B telemetry (**1,663,320 B/d**) on D3 Option B daytime UHF (**1.80 MB/d**, **+136.68 kB/d** nominal surplus) **plus authorized nightside `uhf_rare` drain passes** strictly inside `power-budget.json`'s existing **28.8 min/d** (`0.16 W` avg, **3.84 Wh/d**) nightside allocation: **1 x 8 min/d** (**+480 kB/d**) cuts 3-day outage (**4.990 MB**) drain from **36.51 d** to **8.09 d** for only **3.25–3.39 Wh/night** (**0.62–0.64%** DoD on 527–550 Wh), and **2 x 8 min/d** (**+960 kB/d**) cuts it to **4.55 d** (**6.51–6.79 Wh/night**, **1.23–1.29%** DoD). Retains D8 Option B S-band DTE (**1–2 W RF**, **6.38–12.76 bps** on DSN 70 m) strictly for Tier 0 survival beacon (**1,536–6,144 B/d**, **0.54–2.14 h/d** at 1 W or **0.27–1.07 h/d** at 2 W) and selective Tier 1 HK.
- **Option C — High-Science / High-Throughput ("Published-Class AFN 40 W + ORIGIN 36 W + Dedicated Supercap Rail + 16 kbps UHF Hop"; pairs with D6 C Ø 8.0 m, D8 B/C, D9 C):** Supports non-concurrent published-class AFN (**40.0 W**, **43.30 W** bus = **2.17x** cap) and ORIGIN (**36.0 W**, **39.30 W** bus = **1.96x** cap) via a dedicated supercapacitor/secondary burst rail sized to **233.0–2,796.0 J** (**0.0647–0.7767 Wh**) excess or **400.0–4,800.0 J** (**0.1111–1.3333 Wh**) full for 10–120 s AFN pulses (**310.7–3,728.0 J** / **533.3–6,400.0 J** stored energy at 75% usable swing `V_max -> 0.5 V_max`), recharged at **5–10 W** inside the **<=20 W** battery ceiling. Upgrades UHF relay to **16 kbps x 24 min/d** (**2.88 MB/d**, **60.48 MB** / 21 d), closing D9 Option C (**2,638,320 B/d**) at **+241.68 kB/d** nominal (**6.59 d** 3-day outage drain with **1 x 8 min/d** nightside `uhf_rare` at 16 kbps, or **11.01 d** day-only for non-image D9 C).

---

## 1. Anchored inputs (main `926ecd7` and PRs #67, #72, #78, #80, #81, #82)

- **Diurnal cycle (PR #71/#72, #82):** At 55 km float, solar-relative superrotation circuits are **146.40 h** (Vega 1, 69 m/s; half-circuit **73.20 h**) and **152.69 h** (Vega 2, 66 m/s; half-circuit **76.35 h**). Over **21 Earth days (504.00 h)**, dawn-side entry delivers **284.40 h** (56.43%) or **274.96 h** (54.56%) sunlit science across **3.00** nights — a **+45.93 to +64.80 h (+20.05% to +29.51%)** sunlit gain over dusk-side entry (**219.60–229.04 h** sunlit, **3.60–3.89** nights).
- **28 V power bus and scheduler (PR #78, #80, #81, #82):** Continuous background is avionics (**2.50 W**) + `met` (**0.80 W**) = **3.30 W** (thermal fan off) or **5.30 W** (thermal fan **2.00 W** on). Non-`met` science slots total **878.4 min/d** (`afn` 360.0 + `tls` 288.0 + `ms` 115.2 + `cam_env` 57.6 + `cam_deck` 57.6). Adding UHF TX (**24.0 min/d** D3 A / 16 kbps, or **30.0 min/d** D3 B) yields **902.4–908.4 min/d** (**62.67–63.08%** occupied; **531.6–537.6 min/d** = **36.92–37.33%** slack). UHF TX and S-band TX are hardware-interlocked per PR #81.
- **On-air daily data (+25% RS/framing, PR #80):** D9 A = **1,356,660 B/d** (**28.490 MB** / 21 d; **448.49 MB** total onboard storage w/ raw 4K + 25% margin); D9 B = **1,663,320 B/d** (**34.930 MB** / 21 d; **454.93 MB** total); D9 C full = **2,638,320 B/d** (**55.405 MB** / 21 d; **475.40 MB** total), D9 C non-image = **2,263,320 B/d** (**47.530 MB** / 21 d).
- **FDIR cold-night shedding baseline (PR #81, #82):** Nominal 50/50 21-day science energy is **851.76 Wh** (**740.88 Wh** day @ 2.94 W + **110.88 Wh** night @ 0.44 W). Shedding night science (`0.44 W`) across 1, 2, or 3 cold nights (76.35 h each) loses **33.59 / 67.19 / 100.78 Wh** — retaining **96.06% / 92.11% / 88.17%** of 21-day science Wh (**93.98% / 87.97% / 81.95%** with +6 h morning recharge delay per cold night).

---

## 2. Option A: Lean / Strictly-Bounded v1 ("v0 science + D9 A + D3 B drain margin")

**Architecture coupling:** Pairs with **D3 Option B** (8 kbps x 30 min/d UHF hop = **1.80 MB/d**), **D5 Option A/C** (527–550 Wh battery), **D8 Option B** (<=20 W bus cap; optional Tier 0 S-band DTE), and **D9 Option A** (v0 7.6 kg science, 10-min `AETHER-G3/2`).

1. **Strict 24 h power-token schedule:** Mutually exclusive tokens occupy **908.4 min/d** (**63.08%**; **531.6 min/d** = **36.92%** slack). Maximum instantaneous 28 V bus draw is **13.30 W** (UHF TX 8.0 W or v0 MS 8.0 W + 5.30 W fan-on background; **11.30 W** fan-off), maintaining **+6.70 W (33.5%)** headroom under the **<=20 W** D8/D9 cap with zero supercapacitor hardware.
2. **21-day downlink closure and outage drain:** Pairing D9 A (**1,356,660 B/d**) with D3 B (**1,800,000 B/d**) produces a **+443.34 kB/d** net surplus (**0.000 MB** 21-day backlog). A 3-day relay outage (**4.070 MB**) drains in **9.18 d** on daytime passes alone (well inside the 21-day mission, vs. **48.84 d** on D3 A). Even under **20% missed passes** (effective **1.440 MB/d**), net surplus stays **+83.34 kB/d** with **0.000 MB** 21-day backlog and **100.0%** delivery across Tier 1 HK, Tier 2 chemistry, and Tier 2 thumbnails.
3. **Dawn-side entry and FDIR shedding:** Targets dawn-side entry (**+45.93 to +64.80 h** / **+20.05% to +29.51%** sunlit gain; **3.00** nights) and enforces the PR #81 cold-night shedding ladder (`0.44 W` night science shed first, preserving **88.17–96.06%** of 21-day science Wh).
4. **Priority queue and flash partition:** Enforces strict dequeue order (**Tier 0 -> Tier 1 `AETHER-G3/2` -> Tier 2 Chem -> Tier 2 Thumbnails -> Raw 4K onboard**) inside a dedicated **>=32 MB** downlink queue partition (survives **23.59 d** of total relay outage at Option A rates), isolated from the **448.49 MB** raw-image ring buffer.

**Trade-off:** Lowest complexity and strongest daytime-only drain margin, but stays on v0 4 W AFN / 8 W MS instrument assumptions and 10-min HK / compressed 1,000 kB/d chemistry.

---

## 3. Option B: Recommended Balanced ("v0 or Compact-Pub Science + D9 B + Authorized Nightside `uhf_rare` Drain + S-band DTE Survival")

**Architecture coupling:** Pairs with **D3 Option B** (1.80 MB/d daytime UHF), **D5 Option A/C** (527–550 Wh battery), **D6 Option B** (Ø 7.5 m), **D8 Option B** (<=20 W bus + 1–2 W S-band DTE survival), and **D9 Option B** (5-min `AETHER-G3/2`, **1,663,320 B/d**).

1. **Power-token schedule & compact-pub guard:** Uses the same non-overlapping 24 h token schedule (**908.4 min/d** occupied, **36.92%** slack, **<=13.30 W** peak for v0 science). If compact published-class AFN (40 W) or ORIGIN (36 W) is selected on the D6 B gondola, Option B mandates either a pulsed burst isolation rail (Section 4.1) or duty-limited sub-slots with AFN night duty interlocked to **<=0.5%** (7.2 min/d) so night science stays **0.44 W** and the primary 28 V battery rail never exceeds **20 W**.
2. **Authorized nightside `uhf_rare` backlog-drain policy:** Daytime D3 B (**1.80 MB/d**) closes nominal D9 B (**1,663,320 B/d**) at **+136.68 kB/d**, which would take **36.51 d** to clear a 3-day outage (**4.990 MB**). Authorizing selective nightside drain passes at **8 kbps** (8.0 W DC) strictly inside `power-budget.json`'s existing `uhf_rare` envelope (**28.8 min/d** = **1.728 MB/d** max, **0.16 W** avg, **3.8400 Wh/d**) resolves the outage bottleneck with negligible battery impact:

| Nightside `uhf_rare` drain tier (8 kbps, 8 W DC) | Extra capacity | Total daily UHF cap | Net surplus vs. D9 B | 3-day outage (4.990 MB) drain | 20% missed-pass surplus / 21-d backlog | Night energy (73.20–76.35 h) | DoD delta on 527 / 550 Wh |
|---|---:|---:|---:|---:|---|---:|---:|
| Daytime D3 B only (0 min night) | 0 kB/d | 1.800 MB/d | +136.68 kB/d | 36.51 d (>21 d) | −223.32 kB/d / 4.690 MB | 0.00 Wh | 0.00% / 0.00% |
| **+ 1 x 8 min/d drain pass** | **+480 kB/d** | **2.280 MB/d** | **+616.68 kB/d** | **8.09 d** (closes) | **+160.68 kB/d / 0.000 MB** | **3.25–3.39 Wh** | **0.64% / 0.62%** |
| **+ 2 x 8 min/d drain passes** | **+960 kB/d** | **2.760 MB/d** | **+1,096.68 kB/d** | **4.55 d** (closes) | **+544.68 kB/d / 0.000 MB** | **6.51–6.79 Wh** | **1.29% / 1.23%** |
| Full `uhf_rare` ceiling (28.8 min/d) | +1,728 kB/d | 3.528 MB/d | +1,864.68 kB/d | **2.68 d** (closes) | +1,159.08 kB/d / 0.000 MB | 11.71–12.22 Wh | 2.32% / 2.22% |

*Key proof:* Even **2 x 8 min/d** nightside drain passes use only **55.6%** of the already-budgeted `uhf_rare` allocation (**2.1333 Wh/d** vs. **3.8400 Wh/d**), costing just **1.23–1.29%** DoD over a worst-case 76.35 h Vega 2 night on 527–550 Wh while cutting 3-day outage recovery to **4.55 d** and holding **0.000 MB** 21-day backlog even at **20% missed passes**.

3. **S-band DTE survival failover scope (D8 Option B, DSN 70 m):** Hardware-interlocked against UHF TX and strictly scoped to **Tier 0 survival beacon** plus selective **Tier 1 `AETHER-G3/2` HK** (never bulk science):
   - **1 W RF** (**6.38 bps** = **2,871 B/h**): **1,536 B/d** (64 B/h) takes **0.54 h/d**; **6,144 B/d** (128 B/30 min) takes **2.14 h/d**.
   - **2 W RF** (**12.76 bps** = **5,742 B/h**): **1,536 B/d** takes **0.27 h/d**; **6,144 B/d** takes **1.07 h/d**.
   - Because DSN 70 m bitrate scales linearly with RF power, DC energy per bit is invariant: **1.34–2.14 Wh/d** (1,536 B/d) or **5.35–8.56 Wh/d** (6,144 B/d) across **40%–25% PAE** (**0.24–0.41%/d** to **0.97–1.62%/d** DoD on 527–550 Wh).
4. **Dawn entry, FDIR shedding, and flash partition:** Dawn-side entry (**+20.05% to +29.51%** sunlit gain), FDIR cold-night shedding (**88.17–96.06%** science Wh retention), and a **>=32 MB** dedicated downlink queue partition (survives **19.24 d** of Option B outage) separate from the **454.93 MB** raw-image ring buffer.

**Recommendation:** **Option B is the recommended v1 baseline.** It closes D9 Option B 5-min telemetry, clears a 3-day outage in **4.55–8.09 d** using already-budgeted nightside `uhf_rare` passes (<1.3% DoD), preserves **0.000 MB** 21-day backlog at 20% pass loss, and keeps S-band DTE strictly bounded to Tier 0/1 survival.

---

## 4. Option C: High-Science / High-Throughput ("Published-Class AFN 40 W + ORIGIN 36 W + Dedicated Supercap Rail + 16 kbps UHF Hop")

**Architecture coupling:** Pairs with **D6 Option C** (Ø 8.0 m lift), **D8 Option B/C**, and **D9 Option C** (**2,638,320 B/d** full with 2 x 150 kB stills, or **2,263,320 B/d** non-image).

### 4.1 Supercapacitor / secondary burst rail sizing and recharge under <=20 W battery ceiling

Published-class AFN (**40.0 W**, total bus **43.30 W** = **2.17x** cap with 3.30 W fan-off background) and ORIGIN (**36.0 W**, total bus **39.30 W** = **1.96x** cap) are **strictly non-concurrent** and buffered by a dedicated supercapacitor / secondary burst rail. Using a standard **75% usable capacitor energy factor** (`1 - (0.5)^2 = 0.75` for a `V_max -> 0.5 V_max` discharge swing) and recharging from the 28 V bus at **5 W** or **10 W** (keeping total battery draw at **8.30 W** or **13.30 W**, strictly **<=20 W**):

| Instrument & burst | Excess >20 W load (J / Wh) | Cap stored @ 75% swing (excess) | Recharge @ 5 W / 10 W (excess) | Full rail load (J / Wh) | Cap stored @ 75% swing (full) | Recharge @ 5 W / 10 W (full) |
|---|---:|---:|---:|---:|---:|---:|
| **AFN 40 W — 10 s** | **233.0 J** (0.0647 Wh) | 310.7 J | 46.6 s / 23.3 s | **400.0 J** (0.1111 Wh) | 533.3 J | 80.0 s / 40.0 s |
| **AFN 40 W — 30 s** | **699.0 J** (0.1942 Wh) | 932.0 J | 139.8 s / 69.9 s | **1,200.0 J** (0.3333 Wh) | 1,600.0 J | 240.0 s / 120.0 s |
| **AFN 40 W — 60 s** | **1,398.0 J** (0.3883 Wh) | 1,864.0 J | 279.6 s / 139.8 s | **2,400.0 J** (0.6667 Wh) | 3,200.0 J | 480.0 s / 240.0 s |
| **AFN 40 W — 120 s** | **2,796.0 J** (0.7767 Wh) | 3,728.0 J | 559.2 s / 279.6 s | **4,800.0 J** (1.3333 Wh) | 6,400.0 J | 960.0 s / 480.0 s |
| **ORIGIN 36 W — 10 s** | **193.0 J** (0.0536 Wh) | 257.3 J | 38.6 s / 19.3 s | **360.0 J** (0.1000 Wh) | 480.0 J | 72.0 s / 36.0 s |
| **ORIGIN 36 W — 30 s** | **579.0 J** (0.1608 Wh) | 772.0 J | 115.8 s / 57.9 s | **1,080.0 J** (0.3000 Wh) | 1,440.0 J | 216.0 s / 108.0 s |
| **ORIGIN 36 W — 60 s** | **1,158.0 J** (0.3217 Wh) | 1,544.0 J | 231.6 s / 115.8 s | **2,160.0 J** (0.6000 Wh) | 2,880.0 J | 432.0 s / 216.0 s |
| **ORIGIN 36 W — 120 s** | **2,316.0 J** (0.6433 Wh) | 3,088.0 J | 463.2 s / 231.6 s | **4,320.0 J** (1.2000 Wh) | 5,760.0 J | 864.0 s / 432.0 s |

*Note:* Ideal recharge times above scale by `1 / eta` for DC-DC converter efficiency (e.g., +11.1% at 90% efficiency). At 10 W recharge, even a 120 s full-rail 40 W AFN pulse recovers in **480.0 s (8.00 min)**, compatible with D5 Option B's **<=6.81%** (**98.06 min/d**) AFN duty cap.

### 4.2 16 kbps UHF relay hop and outage recovery

Upgrading the UHF relay hop to **16 kbps x 24 min/d** yields **2.880 MB/d** (**60.480 MB** over 21 d; **902.4 min/d** token occupancy, **37.33%** slack):

- **D9 Option C full (2,638,320 B/d):** Daytime surplus is **+241.68 kB/d** (**0.000 MB** nominal 21-day backlog). A 3-day outage (**7.915 MB**) takes **32.75 d** day-only (>21 d), so Option C also authorizes **1 x 8 min/d** (**+960 kB/d** at 16 kbps -> **+1,201.68 kB/d** surplus, **6.59 d** drain) or **2 x 8 min/d** (**+1,920 kB/d** -> **+2,161.68 kB/d** surplus, **3.66 d** drain) nightside `uhf_rare` passes at the same **0.62–1.29%** DoD cost on 527–550 Wh. At **20% missed passes**, day-only falls to **2.304 MB/d** (**−334.32 kB/d**, **7.021 MB** 21-day backlog; Tier 1 HK **100.0%**, Tier 2 Chem **100.0%**, Tier 2 Stills **10.85%**), whereas adding **1 x 8 min/d** `uhf_rare` (**3.072 MB/d** effective at 20% loss) restores **+433.68 kB/d** surplus (**0.000 MB** backlog, **18.25 d** 3-day drain).
- **D9 Option C non-image (2,263,320 B/d):** Closes day-only at **+616.68 kB/d**, draining a 3-day outage (**6.790 MB**) in **11.01 d**.
- **Cross-check on D9 A / D9 B:** On 16 kbps x 24 min/d, D9 A (**+1,523.34 kB/d**) drains a 3-day outage in **2.67 d**, and D9 B (**+1,216.68 kB/d**) drains in **4.10 d**.
- **Flash partition:** Dedicated **>=32 MB** (recommended **64 MB**) downlink queue partition (32 MB survives **12.13 d**, 64 MB survives **24.26 d** of Option C outage) separate from the **475.40 MB** raw-image ring buffer.

---

## 5. Side-by-side comparison: Options A / B / C

| Metric | Option A (Lean / Strictly-Bounded) | Option B (Recommended Balanced) | Option C (High-Science / High-Throughput) |
|---|---|---|---|
| **Primary coupling** | D3 B, D5 A/C, D8 B, D9 A | **D3 B, D5 A/C, D6 B, D8 B, D9 B** | D6 C (Ø 8.0 m), D8 B/C, D9 C |
| **24 h token occupancy / slack** | 908.4 min/d (63.08%) / 36.92% | 908.4 min/d (63.08%) / 36.92% | 902.4 min/d (62.67%) / 37.33% |
| **28 V bus peak (fan on / off)** | **<=13.30 W** / 11.30 W (+6.70 W margin) | **<=13.30 W** (v0); burst-isolated if pub.-class | **<=20 W** battery rail; **43.30 W** AFN / **39.30 W** ORIGIN on burst rail |
| **Supercap burst energy (10–120 s)** | None required (0 J) | None for v0; Option C rail if pub.-class | **233–2,796 J** excess (**311–3,728 J** cap @ 75%) / **400–4,800 J** full AFN |
| **Daily on-air data (D9)** | **1,356,660 B/d** (28.49 MB / 21 d) | **1,663,320 B/d** (34.93 MB / 21 d) | **2,638,320 B/d** full (55.40 MB / 21 d) |
| **Daytime UHF hop** | 8 kbps x 30 min/d (**1.80 MB/d**) | 8 kbps x 30 min/d (**1.80 MB/d**) | 16 kbps x 24 min/d (**2.88 MB/d**) |
| **Nightside `uhf_rare` drain** | Not needed (0 min/d) | **1–2 x 8 min/d** (+480–960 kB/d; **0.62–1.29%** DoD) | **1–2 x 8 min/d** (+960–1,920 kB/d; **0.62–1.29%** DoD) |
| **Net daily surplus** | **+443.34 kB/d** (day only) | **+136.68 kB/d** day; **+616.68 / +1,096.68 kB/d** w/ drain | **+241.68 kB/d** day; **+1,201.68 / +2,161.68 kB/d** w/ drain |
| **3-day outage backlog & drain** | 4.070 MB -> **9.18 d** (day only) | 4.990 MB -> **8.09 d** (1x8 m) / **4.55 d** (2x8 m) | 7.915 MB -> **6.59 d** (1x8 m) / **3.66 d** (2x8 m); **11.01 d** non-img day |
| **20% missed-pass 21-d backlog** | **0.000 MB** (+83.34 kB/d) | **0.000 MB** w/ 1–2x8 m drain (4.690 MB day-only) | **0.000 MB** w/ 1x8 m drain (7.021 MB day-only; 100% T1/Chem) |
| **Dedicated downlink partition** | >=32 MB (**23.59 d** outage) | >=32 MB (**19.24 d** outage) | >=32–64 MB (**12.13–24.26 d** outage) |
| **FDIR cold-night science Wh kept** | **88.17–96.06%** (1–3 cold nights) | **88.17–96.06%** (1–3 cold nights) | **88.17–96.06%** (1–3 cold nights) |
| **S-band DTE survival role** | Optional Tier 0 (D8 B) | **Tier 0 beacon** (0.27–2.14 h/d) + selective Tier 1 HK | **Tier 0 beacon** + selective Tier 1 HK (D8 B/C) |

---

## 6. Resolution of PR #82 D11 decision items

| # | PR #82 D11 decision item | Option A resolution | Option B resolution (Recommended) | Option C resolution |
|---:|---|---|---|---|
| 1 | Entry local solar time target | Dawn-side entry (**+45.93 to +64.80 h** sunlit, **3.00** nights) | Dawn-side entry (**+45.93 to +64.80 h** sunlit, **3.00** nights) | Dawn-side entry (**+45.93 to +64.80 h** sunlit, **3.00** nights) |
| 2 | Non-overlapping 24 h power-token scheduler | Mandatory (**908.4 min/d**, **<=13.30 W** peak, TX interlock) | Mandatory (**908.4 min/d**, **<=13.30 W** v0 peak, TX interlock) | Mandatory (**902.4 min/d**, AFN/ORIGIN non-concurrent, TX interlock) |
| 3 | Published-class AFN/ORIGIN burst rail | Not needed (v0 4 W / 8 W science) | Burst isolation required only if pub.-class flown; AFN night <=0.5% | Dedicated supercap rail (**233–2,796 J** excess / **400–4,800 J** full, 5–10 W recharge) |
| 4 | Backlog-drain margin & nightside UHF policy | D9 A + D3 B closes day-only (**9.18 d** drain, **0 MB** @ 20% loss) | Authorize **1–2 x 8 min/d** nightside `uhf_rare` (**4.55–8.09 d** drain, <=1.29% DoD) | 16 kbps x 24 min/d + **1–2 x 8 min/d** `uhf_rare` (**3.66–6.59 d** drain) |
| 5 | Priority downlink queue & flash partition | Tier 0 -> 1 -> 2 Chem -> Thumbs -> Raw 4K; **>=32 MB** queue | Tier 0 -> 1 -> 2 Chem -> Thumbs -> Raw 4K; **>=32 MB** queue | Tier 0 -> 1 -> 2 Chem -> Stills -> Raw 4K; **>=32–64 MB** queue |
| 6 | FDIR daytime thermal protection & S-band DTE scope | Protect against 50 km day-sheds; optional Tier 0 DTE | Protect against 50 km day-sheds; S-band strictly Tier 0 + selective Tier 1 HK | Protect against 50 km day-sheds; S-band strictly Tier 0 + selective Tier 1 HK |

---

## 7. Verification and hygiene checklist

- [x] Every diurnal circuit, token-schedule occupancy/slack, 28 V bus peak, supercapacitor burst energy (excess & full, 75% usable swing, 5 W / 10 W recharge), 21-day downlink surplus/backlog, 3-day outage drain time, nightside `uhf_rare` Wh/DoD delta, 20% missed-pass sensitivity, FDIR cold-night science retention, and S-band DTE Tier 0 duration independently computed in Python with 0 mismatches.
- [x] Single file added: `research/notes/2026-12-19-science-payload-ops-and-downlink-v1-options.md` only; zero changes to `site/content/data/`, `docs/`, `.github/`, `AGENTS.md`, lockfiles, or `.env*`.
- [x] Zero private/personal info, zero local filesystem paths, zero escaped backticks, zero unverified external URLs.
- [x] `pnpm run ci` in `site/` exits 0 (all 6 gates).
