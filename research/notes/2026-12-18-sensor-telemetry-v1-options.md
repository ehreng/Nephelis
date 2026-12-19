# D9 sensor-suite and Gate 3 telemetry v1: corrective baseline options (A / B / C)

**Date:** 2026-12-18
**Author:** Grok (agent). Proposal only; the founder picks, and the founder merges.
**Builds on:** the D9 cross-consistency audit in PR #79 (research/notes/2026-12-18-sensor-telemetry-cross-audit.md, branch grok/sensor-telemetry-cross-audit, head 81f10ab), using its mass, power, data-volume, Gate 3 cadence, storage, and DTE results and its 11-item D9 decision table.
**Scope:** decision options for the sensor suite in docs/sensor-suite-baseline.md (v0.1, with the merged PR #63 review section) and site/content/data/sensor-suite.json (v0.1), and for the Gate 3 telemetry schema in docs/gate3-telemetry-schema.md (AETHER-G3/1). Coupling to D3 comms-link (PR #66 4e86b11, #67 afc706d), D4 mass budget (PR #68 ef5efb4, #69 3d4aa7d), D5 power budget (PR #71 ce1333f, #72 7632436), D6 envelope (PR #73 10e0c4b, #76 b37782a), D7 entry, descent, and inflation (PR #74 016a0da, #75 440daa9), D8 RF / avionics / thermal (PR #77 11ba67d, #78 29ff734), and D1 sensor suite (PR #63 merged on main at 926ecd7; PR #64 e93d4ab).
**Status:** Grok agent proposal only. **No baseline JSON or doc changed in this PR.** No sensor, radio, storage device, encoder, or vendor is selected; no flight heritage is claimed for AETHER; no NASA affiliation. The founder decides and merges. This file is deliberately the only change, so it cannot conflict with PR #79 or any other open PR.

Every number below was recomputed in Python from the files on main at 926ecd7 and from the audited notes listed above. No external URL is cited; all references are repository files, commit SHAs, and PR numbers.

## 0. Executive summary

- PR #79 found that the sensor doc rounds the contingency to "8–15 kg" (source 8.4–15.4 kg), stores a 3.04 W science day-average where the lines sum to **2.94 W**, books no peak-power rule (all-on science 21.3 W at v0), produces **2.00 MB/day** of non-image science + health against the **1.40 MB** science day used by D3 / D8, runs the Gate 3 mock at 15 s (1,728 kB/day printed JSON), needs **17.42 / 8.71 / 3.48 h** of 70 m DTE for the 0.05 MB health day, and defines only MET.T, MET.P, and RING in AETHER-G3/1.
- **One correction to PR #79.** Its peak table lists **57.3 W** for "AFN 40 W + ORIGIN 36 W", but 40 + 3.5 + 36 + 0.8 + 2.5 + 2.5 = **85.3 W**. 57.3 W is AFN 40 W with the v0 MS at 8.0 W (4.0 + 3.5 + 8.0 + 0.8 + 2.5 + 2.5 = 21.3 W, plus 36 W). The published-class all-on peak is therefore 85.3 W, not 57.3 W.
- **Option A, lean v1 (baseline-preserving):** keeps 7.6 kg science, contingency 8.4–15.4 kg, and a proposed 10–20% mounting / harness / electronics margin booked inside the 24–32 kg structure line. Science day-average 2.94 W, night science 0.44 W. Non-concurrent scheduler holds the 28 V bus at **≤ 20 W** (D8 B bound), so science is capped at 16 / 14 / 8 / 6 W depending on TX and thermal state. AETHER-G3/2 fixed-width **37-byte** frame every **10 min**: **6,660 B/day** on air. Chemistry compressed to **1,000 kB/day**, 4 × 20 kB thumbnails; total **1,356,660 B/day** on air = **22.61 min** of 8 kbps UHF, inside the 24 min/day contact. No DTE (pairs with D8 A).
- **Option B, recommended balanced (dual-tier science + binary G3/2 + survival beacon):** 7.6 kg or published-class 14.7 kg science (Case A) with D6 B Ø 7.5 m lift; AFN night duty interlocked to ≤ 0.5% at 40 W so night science stays 0.44 W; same ≤ 20 W scheduler. Three tiers: **Tier 0** 64–128 B survival beacon every 30–60 min (**1,536–6,144 B/day**, **0.54–2.14 h/day** on a 70 m at 6.38 bps vs 17.42 h for 50 kB health); **Tier 1** AETHER-G3/2 every **5 min** (**13,320 B/day** on air, 6.7% of the 200 kB met + health allocation); **Tier 2** chemistry 1,200 kB + 6 × 20 kB thumbnails. Total **1,663,320 B/day** on air = **27.72 min** at 8 kbps, which needs the D3 B expanded hop (30 min/day at 8 kbps or 24 min at 10 kbps = 1.80 MB/day).
- **Option C, high-science / high-throughput:** published-class 14.7–18.1 kg science with D6 B/C lift; peak envelope **≤ 40 W** battery-backed, bursts to **≤ 60 W** from a supercap / secondary rail, with AFN 40 W and ORIGIN 36 W never concurrent; full chemistry 1,800 kB + 2 × 150 kB compressed stills: **2,638,320 B/day** on air = **43.97 min** at 8 kbps (35.18 min at 10 kbps), beyond even the D3 B hop, so C needs a higher orbiter-relay rate or more contacts, plus S-band DTE fallback (D8 B/C).
- **Storage is not the constraint; the Earth leg is.** Keeping every raw camera file (16,000 kB/day) plus the downlink payload for 21 days takes **358.79 / 363.94 / 380.32 MB** (A / B / C), **448.49 / 454.93 / 475.40 MB** with 25% margin. At D3 A typical 0.69 MB/day, the 21-day downlink backlog is **14.00 / 20.44 / 40.91 MB**.

## 1. Inputs and conventions

| Item | Value | Source |
|---|---|---|
| Instrument mass / power / duty / data | afn 1800 g, 4.0 W, 25% day / 5% night, 400 kB/day; tls 1200 g, 3.5 W, 20% / 0%, 800; ms 3500 g, 8.0 W, 8% / 0%, 600; met 400 g, 0.8 W, 50% / 30%, 150; cam_env, cam_deck 350 g, 2.5 W, 4% / 0%, 8000 each | sensor-suite.json; PR #79 §1 |
| Published-class science | Case A 14.7 kg (AFN 800 + TLS 1200 + ORIGIN 11,600 + met 400 + cams 700); Case B 18.1 kg (mini TLS 4,600); Case C 3.44 kg (MEMS-A) | PR #63/#64 review table |
| Science day average / night science | 2.94 W / 0.44 W (32.21–33.59 Wh over 73.20–76.35 h) | PR #64; PR #79 §3 |
| Float-day loads | avionics 2.5 W + margin 1.5 W always on; thermal 2.0 W; UHF 8.0 W DC; rated sum 35.3 W | power-budget.json float_day |
| Bus bound | 28 V, peak ≤ 20 W, battery current ≤ 0.840 A, ≤ 0.0446 C on 527–550 Wh | D8 #78 Option B |
| Night duration / battery | 73.20–76.35 h; 527–550 Wh for 50% DoD; 1–3 W heater 73.2–229.0 Wh | D5 #71/#72; D8 #78 |
| UHF hop | 8 kbps, 3 × 8 min = 24 min/day, 1.44 MB/day; D3 B: 30 min/day at 8 kbps or 10 kbps = 1.80 MB/day | comms-link.json; D3 #67 |
| Earth-leg return | D3 A 1.44 / 0.69 / 0.16 MB/day; D3 B 1.80 / 1.80 / 0.83 MB/day (close / typical / far) | D3 #67 |
| Gondola DTE, 1.0 AU | 70 m: 6.38 / 12.76 / 31.91 bps; 34 m: 0.75 / 1.49 / 3.73 bps | D8 #77/#78 |
| Lift remainders, ≥30% margin at 55 km | D6 A (Ø 6.6 m) 70.20 kg; D6 B (Ø 7.5 m) 107.18 kg; D6 C (Ø 8.0 m) 106.86 kg, for gondola + avionics (65–90 kg band) | D6 #76 |
| Units | kB and MB are decimal (10^3, 10^6 bytes); "day" = 24 h | comms-link.json; PR #79 |
| Overhead model | +25% on payload bytes for framing + FEC, the conservative PR #79 §4.1 sensitivity. Check: packing 6 × 37-byte frames into one 223-byte block (222 + 1 pad), RS(255,223) + 4-byte sync = 259 bytes per block = 7/6 = **16.67%**, inside 25% | PR #79 §4.1 |

## 2. AETHER-G3/2 fixed-width frame (proposed flight schema)

AETHER-G3/2 replaces the variable-length JSON AETHER-G3/1 packet with a fixed-width binary frame (CBOR only if a self-describing ground format is wanted; the byte counts below are for fixed width). RING is kept only in the ground-mock JSON path. All multi-byte fields big-endian.

| # | Field | Type | Bytes | Unit | Range | Precision | Cadence | Source subsystem |
|---|---|---|---:|---|---|---|---|---|
| 1 | VER | uint8 | 1 | — | 2 | 1 | every frame | schema |
| 2 | TYPE | uint8 | 1 | — | 0 HK, 1 survival, 2 event | 1 | every frame | schema |
| 3 | SEQ | uint16 | 2 | count | 0–65,535 | 1 | every frame | AV-4 |
| 4 | MET_S | uint32 | 4 | s | 0–4,294,967,295 | 1 s | every frame | AV-4 mission elapsed time |
| 5 | MET.T | int16 | 2 | 0.01 °C | −80.00 to +120.00 | 0.01 °C | every frame | met |
| 6 | MET.P | uint16 | 2 | 10 Pa | 0–655,350 Pa | 10 Pa | every frame | met (55 km ≈ 53,140 Pa, D6) |
| 7 | MET.WS | uint16 | 2 | 0.01 m/s | 0–655.35 | 0.01 m/s | every frame | met wind |
| 8 | MET.WD | uint16 | 2 | 0.01° | 0–359.99° | 0.01° | every frame | met wind |
| 9 | BAL.DP | uint16 | 2 | 1 Pa | 0–65,535 Pa | 1 Pa | every frame | D6 superpressure (caps 1,500–3,000 Pa) |
| 10 | BAL.GT | int16 | 2 | 0.01 °C | −80.00 to +120.00 | 0.01 °C | every frame | D6 gas temperature |
| 11 | BAT.SOC | uint8 | 1 | 0.5% | 0–100% | 0.5% | every frame | D5 battery |
| 12 | BAT.V | uint16 | 2 | 1 mV | 0–65,535 mV | 1 mV | every frame | D5 battery |
| 13 | BAT.I | int16 | 2 | 1 mA | −32,768 to +32,767 mA | 1 mA | every frame | D5 battery |
| 14 | BAT.T | int16 | 2 | 0.01 °C | −40.00 to +80.00 | 0.01 °C | every frame | D8 battery thermal |
| 15 | PA.ST | uint8 | 1 | flags | UHF TX / S-band TX / fault bits | bit | every frame | D8 RF |
| 16 | HTR.ST | uint8 | 1 | % duty | 0–100% | 1% | every frame | D8 heater |
| 17 | GON.T | int16 | 2 | 0.01 °C | −40.00 to +120.00 | 0.01 °C | every frame | D8 PA / gondola thermal |
| 18 | ALT | uint16 | 2 | 1 m | 0–65,535 m | 1 m | every frame | D6/D7 altitude band |
| 19 | SCI.FLG | uint16 | 2 | flags + counters | AFN event, TLS valid, MS valid, cam thumb, scheduler state | bit | every frame | D1 science summary |
| 20 | CRC16 | uint16 | 2 | — | — | — | every frame | integrity |
| | **Total** | | **37** | | | | | |

Byte sum: 1 + 1 + 2 + 4 + 2 + 2 + 2 + 2 + 2 + 2 + 1 + 2 + 2 + 2 + 1 + 1 + 2 + 2 + 2 + 2 = **37 bytes**. Science products (AFN / TLS / MS records, thumbnails) are separate files queued behind this frame, each tagged with MET_S and SEQ; camera frames stay files, with a frame-metadata record carrying MET_S, camera ID, and size.

| Cadence | Frames/day | Payload B/day | On air +25% B/day | Share of 200 kB met + health |
|---|---:|---:|---:|---:|
| 15 min | 96 | 3,552 | 4,440 | 2.2% |
| 10 min (Option A) | 144 | 5,328 | 6,660 | 3.3% |
| 5 min (Options B / C) | 288 | 10,656 | 13,320 | 6.7% |
| 15 s (site mock, for comparison) | 5,760 | 213,120 | 266,400 | 133.2% |

The 15 s mock cadence would put even the 37-byte frame at 266.4 kB/day on air, above the 200 kB allocation, so the flight cadence must be minutes, not seconds. The printed-JSON mock stream is 1,728 kB/day (PR #79 §4.2), 259.5× the Option A and 129.7× the Option B on-air Tier 1 volume.

Night telemetry (item 8): at the same cadence, one night stores **20,313–21,187 B** (10 min) or **40,626–42,374 B** (5 min) on air over 73.20–76.35 h. If night AFN and met products scale with duty, night science + health is 671.0–699.9 kB per night (PR #79 §4.3).

## 3. Shared corrections (all options)

**Mass.** Six instrument lines sum to 7,600 g. Contingency **8.4–15.4 kg** closes the bay exactly: 7.6 + 24 + 8.4 = 40.0 kg; 7.6 + 32 + 15.4 = 55.0 kg (the doc's 8–15 kg gives 39.6 / 54.6 kg). Mounting / harness / instrument electronics get an explicit proposed line of **10–20% of science mass**, booked inside the 24–32 kg structure / thermal / UHF / harness line so the bay total does not change: **0.76–1.52 kg** at 7.6 kg, **1.47–2.94 kg** at 14.7 kg, **1.81–3.62 kg** at 18.1 kg. The percentage is a bookkeeping proposal, not a measured mass.

| Science case | Science | Delta | Non-science left in 40–55 kg bay | Gondola + avionics if bay grows by delta | Spare vs D6 A 70.20 | Spare vs D6 B 107.18 | Spare vs D6 C 106.86 |
|---|---:|---:|---:|---|---:|---:|---:|
| v0 | 7.6 kg | 0 | 32.4–47.4 kg | 65.0–90.0 kg | −19.80 kg | +17.18 kg | +16.86 kg |
| A published | 14.7 kg | +7.1 kg | 25.3–40.3 kg | 72.1–97.1 kg | −26.90 kg | +10.08 kg | +9.76 kg |
| B published | 18.1 kg | +10.5 kg | 21.9–36.9 kg | 75.5–100.5 kg | −30.30 kg | +6.68 kg | +6.36 kg |

**Power.** Science day-average **2.94 W** everywhere (stored 3.04 W; doc "≈ 3.0 W"), 215.21–224.47 Wh per dayside of 73.20–76.35 h. Night science **0.44 W**, 12.2% of the 3.60 W night bus.

**Peak-power scheduler.** Non-science instantaneous load = 4.0 W base (avionics 2.5 + margin 1.5) + 2.0 W thermal if on + 8.0 W UHF DC if transmitting:

| State | Non-science | Science cap, 20 W bus (A / B) | Science cap, 40 W bus | Science cap, 60 W bus (C bursts) |
|---|---:|---:|---:|---:|
| No TX, thermal off | 4.0 W | 16.0 W | 36.0 W | 56.0 W |
| No TX, thermal on | 6.0 W | 14.0 W | 34.0 W | 54.0 W |
| TX, thermal off | 12.0 W | 8.0 W | 28.0 W | 48.0 W |
| TX, thermal on | 14.0 W | 6.0 W | 26.0 W | 46.0 W |

At a 20 W cap, v0 all-on science (21.3 W) never fits, and MS alone (8.0 W) exceeds the 6.0 W allowed during TX + thermal, so MS runs only outside UHF contacts. The scheduler enforces: at most one high-power instrument (AFN, TLS, MS, or camera pair) on at a time, no MS during TX, and no science burst during S-band DTE.

| Bus peak | 28 V bus current | Battery current (90–85%) | C-rate on 527 Wh | C-rate on 400 Wh |
|---:|---:|---|---|---|
| 20 W | 0.714 A | 0.794–0.840 A | 0.0422–0.0446 | 0.0556–0.0588 |
| 28 W (patch peak) | 1.000 A | 1.111–1.176 A | 0.0590–0.0625 | 0.0778–0.0824 |
| 40 W | 1.429 A | 1.587–1.681 A | 0.0843–0.0893 | 0.1111–0.1176 |
| 60 W | 2.143 A | 2.381–2.521 A | 0.1265–0.1339 | 0.1667–0.1765 |

## 4. Option A: lean v1, minimum mass, baseline-preserving

**Mass.** 7.6 kg science; contingency 8.4–15.4 kg; mounting / harness / electronics 0.76–1.52 kg inside the structure line; bay 40–55 kg unchanged. Pairs with D4 Option C only if floating hardware is cut to ≤ 93.9 kg, and with D6 A only at the low end of the gondola + avionics band (top of band is 19.80 kg short of ≥30% margin).

**Power.** 2.94 W day, 0.44 W night (32.21–33.59 Wh). Scheduler cap 20 W bus.

**Data.** Tier 1 at 10 min; chemistry compressed / decimated from 1,800 kB to **1,000 kB/day** (1.8× reduction); cameras limited to **4 × 20 kB** event-triggered thumbnails (80 kB, 0.5% of the 16,000 kB raw camera day). No DTE survival path (D8 A); survival frames are stored and sent when the relay returns.

| Product | Payload B/day | On air +25% B/day |
|---|---:|---:|
| Tier 1 AETHER-G3/2, 10 min | 5,328 | 6,660 |
| Chemistry, compressed | 1,000,000 | 1,250,000 |
| Thumbnails, 4 × 20 kB | 80,000 | 100,000 |
| **Total** | **1,085,328** | **1,356,660** |

1,356,660 B = **22.61 min** at 8 kbps, **94.2%** of the 24 min/day contact, **83,340 B** (5.8%) spare under the 1.44 MB/day hop. Equivalent average rate over 24 min: 7.54 kbps.

**Storage.** Downlink payload 21 days = 22.79 MB (28.49 MB with 25% margin). With all raw camera files kept: 17.09 MB/day, **358.79 MB** for 21 days, **448.49 MB** with margin.

**Best for:** the lowest-mass Ø 6.6 m mission with relay-only comms, accepting compressed chemistry and thumbnails only.

## 5. Option B: recommended balanced dual-tier science + binary G3/2 + survival beacon

**Mass.** 7.6 kg baseline, or published-class Case A **14.7 kg** with D6 B Ø 7.5 m; gondola + avionics 72.1–97.1 kg, **10.08 kg** spare under the 107.18 kg D6 B ≥30%-margin remainder at the top of the band. Mounting / harness / electronics 0.76–1.52 kg (7.6 kg) or 1.47–2.94 kg (14.7 kg), inside the structure line.

**Power.** 2.94 W day. Night science 0.44 W (32.21–33.59 Wh). If the AFN draws 40 W, its night duty is interlocked to **≤ 0.5%** so 40 × 0.005 = 0.20 W, the v0 keep-alive. Without the interlock, AFN 40 W at 5% gives night science 2.24 W and night bus 5.40 W = **395.28–412.29 Wh** per night (75.0–78.2% DoD on 527 Wh before any heater). Scheduler cap 20 W bus (≤ 0.840 A, ≤ 0.0446 C on 527 Wh). Night bus with D8 heater, 527 Wh:

| Night load | Night energy 73.20 → 76.35 h | DoD on 527 Wh | DoD on 550 Wh |
|---|---:|---:|---:|
| 3.6 W (interlocked, no heater) | 263.52 → 274.86 Wh | 50.00 → 52.16% | 47.91 → 49.97% |
| 4.6 W (+1 W heater) | 336.72 → 351.21 Wh | 63.89 → 66.64% | 61.22 → 63.86% |
| 5.4 W (AFN 40 W at 5%, no heater) | 395.28 → 412.29 Wh | 75.01 → 78.23% | 71.87 → 74.96% |
| 6.6 W (+3 W heater) | 483.12 → 503.91 Wh | 91.67 → 95.62% | 87.84 → 91.62% |

**Tier 0 survival beacon** (S-band, D8 B), fixed 64 B or 128 B on-air frame carrying VER/TYPE, SEQ, MET in minutes, MET.P, BAL.DP, BAL.GT, BAT.SOC, BAT.V, BAT.T, flags, CRC16 (17 bytes of fields, padded):

| Frame | Cadence | Frames/day | B/day | 70 m h/day at 6.38 / 12.76 / 31.91 bps | 34 m h/day at 0.75 / 1.49 / 3.73 bps | One frame, 70 m |
|---|---|---:|---:|---|---|---|
| 64 B | 60 min | 24 | 1,536 | **0.54 / 0.27 / 0.11 h** | 4.55 / 2.29 / 0.92 h | 1.34 / 0.67 / 0.27 min |
| 64 B | 30 min | 48 | 3,072 | 1.07 / 0.54 / 0.21 h | 9.10 / 4.58 / 1.83 h | 1.34 / 0.67 / 0.27 min |
| 128 B | 60 min | 24 | 3,072 | 1.07 / 0.54 / 0.21 h | 9.10 / 4.58 / 1.83 h | 2.68 / 1.34 / 0.53 min |
| 128 B | 30 min | 48 | 6,144 | **2.14 / 1.07 / 0.43 h** | 18.20 / 9.16 / 3.66 h | 2.68 / 1.34 / 0.53 min |

The beacon day is 8.1–32.6× smaller than the 50 kB health day (17.42 h at 6.38 bps). One full Tier 1 day (13,320 B) would take 4.64 / 2.32 / 0.93 h on a 70 m, so DTE stays beacon-only.

**Tier 1 housekeeping + met:** AETHER-G3/2 every 5 min, 13,320 B/day on air.

**Tier 2 science + store-and-forward:** chemistry 1,200 kB (the comms chem_day, 1.5× compression from 1,800 kB) + 6 × 20 kB prioritized thumbnails.

| Product | Payload B/day | On air +25% B/day |
|---|---:|---:|
| Tier 1 AETHER-G3/2, 5 min | 10,656 | 13,320 |
| Chemistry | 1,200,000 | 1,500,000 |
| Thumbnails, 6 × 20 kB | 120,000 | 150,000 |
| **Total** | **1,330,656** | **1,663,320** |

1,663,320 B = **27.72 min** at 8 kbps, above the 24 min/day nominal contact (which carries 1.44 MB). It fits the D3 B expanded hop: 30 min/day at 8 kbps = 1.80 MB, **92.4%** used, **136,680 B** (7.6%) spare; or 24 min at 10 kbps = 1.80 MB (22.18 min needed). Tier 0 travels on S-band and is not counted in the UHF total.

**Storage.** Downlink payload 21 days = 27.94 MB (34.93 MB with margin). With raw camera files: 17.33 MB/day, **363.94 MB** for 21 days, **454.93 MB** with margin.

**Best for:** the baseline relay mission with a D6 B envelope, published-class compact science, and a small S-band survival path.

## 6. Option C: high-science / high-throughput, full published-class + expanded downlink

**Mass.** Published-class Case A 14.7 kg or Case B 18.1 kg. At 18.1 kg, gondola + avionics 75.5–100.5 kg: **6.68 kg** spare under D6 B 107.18 kg and **6.36 kg** under D6 C 106.86 kg at the top of the band; D6 A is 30.30 kg short. Mounting / harness / electronics 1.47–2.94 kg or 1.81–3.62 kg. Supercap / secondary rail mass is not cited, so it is not computed.

**Power.** Peak envelope ≤ 40 W battery-backed (0.0843–0.0893 C on 527 Wh), bursts to ≤ 60 W (0.1265–0.1339 C) supplied by a supercap / secondary rail. AFN 40 W and ORIGIN 36 W are never on together (76 W for the pair alone); AFN 40 W + TLS + met + both cameras = 49.3 W, ORIGIN 36 W + TLS + met + both cameras = 45.3 W, both within 60 W with no TX and thermal off (56 W cap) but not within 40 W. Neither burst overlaps UHF TX or S-band DTE.

**Data.** Tier 1 every 5 min; full chemistry 1,800 kB; **2 × 150 kB** compressed stills (300 kB, 1.9% of raw camera day).

| Product | Payload B/day | On air +25% B/day |
|---|---:|---:|
| Tier 1 AETHER-G3/2, 5 min | 10,656 | 13,320 |
| Chemistry, full | 1,800,000 | 2,250,000 |
| Compressed stills, 2 × 150 kB | 300,000 | 375,000 |
| **Total** | **2,110,656** | **2,638,320** |
| Non-image only (no stills) | 1,810,656 | 2,263,320 |

Full total 2,638,320 B = **43.97 min** at 8 kbps, **35.18 min** at 10 kbps, **21.99 min** at 16 kbps. Non-image only: 37.72 min at 8 kbps. Payload only without overhead, the 2.00 MB non-image + health day takes 33.33 min (PR #79). In 24 min/day the full total needs 14.66 kbps; in 30 min/day, 11.73 kbps. C therefore needs a higher UHF rate or more contacts than D3 B provides, with S-band DTE (D8 B/C) as a housekeeping fallback only.

**Storage.** Downlink payload 21 days = 44.32 MB (55.40 MB with margin). With raw camera files: 18.11 MB/day, **380.32 MB** for 21 days, **475.40 MB** with margin.

**Best for:** maximum science return where lift (D6 B/C), peak power, and relay throughput can all be raised.

## 7. Comparison

| | Baseline | **A: lean v1** | **B: balanced dual-tier** | **C: high-science** |
|---|---|---|---|---|
| Science mass | 7.6 kg; doc contingency 8–15 kg | 7.6 kg; contingency 8.4–15.4 kg | 7.6 or 14.7 kg | 14.7–18.1 kg |
| Mounting / harness / electronics | not itemized | 0.76–1.52 kg (proposed, inside structure line) | 0.76–2.94 kg | 1.47–3.62 kg |
| Science day / night | 3.04 W stored / not stated | 2.94 W / 0.44 W | 2.94 W / 0.44 W (AFN night ≤ 0.5% at 40 W) | 2.94 W v0-duty / 0.44 W |
| Peak rule | none | ≤ 20 W bus | ≤ 20 W bus | ≤ 40 W battery, ≤ 60 W with supercap |
| Flight frame / cadence | AETHER-G3/1 JSON, 15 s mock | G3/2 37 B, 10 min | G3/2 37 B, 5 min | G3/2 37 B, 5 min |
| Tier 1 on air | 1,728 kB/day mock | 6,660 B/day | 13,320 B/day | 13,320 B/day |
| Survival beacon | none | none (D8 A) | 1,536–6,144 B/day S-band | 1,536–6,144 B/day S-band |
| Total on air / day | 2.00 MB non-image + health | 1,356,660 B | 1,663,320 B | 2,638,320 B |
| UHF min/day at 8 kbps | 33.33 (payload) | **22.61** | **27.72** | **43.97** |
| Hop needed | 1.44 MB | 24 min nominal | D3 B 30 min or 10 kbps (1.80 MB) | above D3 B |
| S-band survival, 70 m 6.38 bps | 17.42 h (50 kB health) | none | 0.54–2.14 h/day | 0.54–2.14 h/day (B) or 0.11–0.43 h/day (C 31.91 bps) |
| 21-day buffer, raw cameras kept, +25% | 378 MB all data | 448.49 MB | 454.93 MB | 475.40 MB |
| Coupling | — | D4 C / D6 A, D8 A | D6 B Ø 7.5 m, D8 B, D3 B | D6 B/C, D8 B/C, higher relay rate |

Backlog if the Earth leg, not the UHF hop, limits return (21 days × daily shortfall):

| Option, on air / day | vs D3 A typical 0.69 MB | vs D3 A far 0.16 MB | vs D3 B typical 1.80 MB | vs D3 B far 0.83 MB |
|---|---:|---:|---:|---:|
| A, 1.357 MB | 14.00 MB | 25.13 MB | clears (0.44 MB/day spare) | 11.06 MB |
| B, 1.663 MB | 20.44 MB | 31.57 MB | clears (0.14 MB/day spare) | 17.50 MB |
| C, 2.638 MB | 40.91 MB | 52.04 MB | 17.60 MB | 37.97 MB |

## 8. Cross-coupling: D9 to D3–D8

| D9 option | D3 comms (#66/#67) | D4 mass (#68/#69) | D5 power (#71/#72) | D6 envelope (#73/#76) | D7 entry / inflation (#74/#75) | D8 RF / thermal (#77/#78) |
|---|---|---|---|---|---|---|
| **A** | Fits 1.44 MB/day hop; Earth leg at D3 A typical still backlogs 14.00 MB in 21 days | 7.6 kg keeps the 40–55 kg bay; D4 C needs floating hardware ≤ 93.9 kg | 2.94 W / 0.44 W as booked | D6 A top of band 19.80 kg short of ≥30% | Entry / inflation events stay outside the float schema | D8 A: no DTE, ≤ 8 W TX |
| **B** | Needs D3 B expanded hop (1.80 MB/day) | 14.7 kg Case A adds 7.1 kg | Night interlock keeps 0.44 W; heater duty still booked in D5 | D6 B Ø 7.5 m: 10.08 kg spare at top of band | D7 B reconciled stack pairs with D6 B | D8 B: S-band beacon, ≤ 20 W bus |
| **C** | Needs more than D3 B; higher relay rate or contacts | 18.1 kg Case B adds 10.5 kg | Peak bursts 40–60 W; supercap | D6 B/C: 6.36–6.68 kg spare at 18.1 kg | D7 B/C margins | D8 B/C: DTE fallback, PA plate |

## 9. Mapping to the 11 D9 decision items (PR #79 §6)

| # | Item | Option A | Option B | Option C |
|---|---|---|---|---|
| 1 | Science day-average | 2.94 W | 2.94 W | 2.94 W (published-class duty to be re-derived) |
| 2 | Data budget reconciliation | "kb" = kB; chem 1,000 kB; total on air 1,356,660 B ≤ 1.40 MB | chem 1,200 kB; total 1,663,320 B on D3 B hop | full chem 1,800 kB; total 2,638,320 B |
| 3 | Contingency rounding | 8.4–15.4 kg | 8.4–15.4 kg | 8.4–15.4 kg, consumed first by 14.7 / 18.1 kg |
| 4 | Flight telemetry schema v2 | AETHER-G3/2, 20 fields, 37 B | same + Tier 0 beacon | same + Tier 0 beacon |
| 5 | Cadence and encoding | fixed-width binary, 10 min | binary, 5 min | binary, 5 min |
| 6 | Overhead | +25% budget; packed RS 16.67% check | same | same |
| 7 | Survival subset | none (D8 A); store until relay returns | Tier 0 64–128 B beacon | Tier 0 beacon on D8 B/C DTE |
| 8 | Night telemetry | 10 min G3/2, 20,313–21,187 B/night | 5 min G3/2, 40,626–42,374 B/night | as B |
| 9 | Peak power | ≤ 20 W scheduler | ≤ 20 W scheduler | ≤ 40 W / ≤ 60 W burst, AFN and ORIGIN exclusive |
| 10 | Science mass cases | 7.6 kg | 7.6 / 14.7 kg | 14.7 / 18.1 kg |
| 11 | Storage | DATA-1 ≥ 512 MB if raw cameras kept 21 days; oldest raw camera files overwritten first after thumbnail extraction | same | same |

## 10. Recommendation (agent view, not a decision)

Option B resolves all 11 PR #79 items while keeping the relay architecture and the D8 B 20 W bus bound: the 37-byte G3/2 frame at 5 min costs 13.3 kB/day, the survival beacon cuts DTE time from 17.42 h to 0.54–2.14 h per day, and published-class 14.7 kg science fits D6 B. Its cost is the D3 B expanded UHF hop. Option A fits the nominal 24 min hop but gives up DTE and most imagery. Option C needs lift, peak-power, and relay-rate increases together. Decide after the D3–D8 picks.

## 11. Self-audit checklist

- [x] Instrument masses sum to 7,600 g; 7.6 + 24 + 8.4 = 40.0 kg; 7.6 + 32 + 15.4 = 55.0 kg.
- [x] Science day average 2.94 W; night science 0.44 W = 32.21–33.59 Wh.
- [x] PR #79 peak of 57.3 W rechecked: AFN 40 W + ORIGIN 36 W all-on = 85.3 W.
- [x] G3/2 byte sum = 37; frames/day = 86,400 / cadence; on air = payload × 1.25.
- [x] UHF minutes = bytes × 8 / 8,000 / 60; hop capacity 1.44 MB/day, D3 B 1.80 MB/day.
- [x] DTE hours = bytes × 8 / rate / 3,600; 50 kB health reproduces 17.42 / 8.71 / 3.48 h.
- [x] C-rates use battery Ah = Wh / 28 V and battery current = bus current / 0.90–0.85, reproducing D8 0.0422–0.0446 C at 20 W.
- [x] Proposed harness percentages are labelled as bookkeeping proposals; no supercap mass computed.
- [x] No external URLs cited.

## 12. Verification

- All arithmetic above was recomputed in Python from the repository files on main at 926ecd7 and the audited notes of PR #63/#64, #66–#79.
- cd site && pnpm run ci (validate:content, check:mass, check:power, typecheck, lint, build): see PR.
- Files changed: research/notes/2026-12-18-sensor-telemetry-v1-options.md only. No site/content/data/*.json, docs/, or protected path is touched.
