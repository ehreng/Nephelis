# D9 cross-consistency audit: sensor-suite baseline and Gate 3 telemetry schema vs the D4–D8 mass, power, and bit-rate envelopes

**Date:** 2026-12-18
**Reviewer:** Grok (agent). Independent audit, proposal only; the founder picks and the founder merges.
**Scope:** docs/sensor-suite-baseline.md (v0.1, 2026-11-16, with the merged PR #63 review section) and docs/gate3-telemetry-schema.md (AETHER-G3/1, 2026-11-16), cross-checked against their source-of-truth files site/content/data/sensor-suite.json (v0.1), site/content/data/mass-budget.json, site/content/data/power-budget.json (v1.0), and site/content/data/comms-link.json (v0.1), plus docs/requirements-baseline-v0.9.md (MASS-5, PWR-2, COM-2, COM-3, COM-4, DATA-1, DATA-2, AV-4) and docs/conops-v0.9.md (Phase 6 health: "pressure delta, leak rate, thermal, battery SOC").
**Audited envelopes used:** D1 sensor suite (#63 merged on main at 926ecd7; #64 math fix, e93d4ab), D3 comms-link (#66 4e86b11, #67 afc706d), D4 mass budget (#68 ef5efb4, #69 3d4aa7d), D5 power budget (#71 ce1333f, #72 7632436), D6 envelope (#73 10e0c4b, #76 b37782a), D7 entry, descent, and inflation (#74 016a0da, #75 440daa9), D8 RF / avionics / thermal (#77 11ba67d, #78 29ff734).
**Status:** Grok agent proposal / audit only. **No baseline JSON or doc changed in this PR.** No sensor, radio, storage device, or vendor is selected; no flight heritage is claimed for AETHER; no NASA affiliation. The founder decides and merges. This file is deliberately the only change, so it cannot conflict with any other open PR.

Every number below was recomputed in Python from the files on main at 926ecd7 and from the audited notes listed above. No new external URL is cited; all references are repository files, commit SHAs, and PR numbers.

## 0. Executive summary

- **Mass is internally consistent at baseline, but the contingency line and the published-class cases are not.** The six instrument lines sum to **7,600 g**, matching sensor-suite.json and the 7.6 kg "Science instruments" slice. The doc's contingency "8–15 kg" is rounded from sensor-suite.json's **8.4–15.4 kg**; only 8.4 / 15.4 kg close the 40 / 55 kg bay exactly (7.6 + 24 + 8.4 = 40.0; 7.6 + 32 + 15.4 = 55.0). With the PR #63 published-class science masses (**14.7 kg** or **18.1 kg**), the bay's non-science share drops from 32.4–47.4 kg to **25.3–40.3 kg** or **21.9–36.9 kg**, and the +7.1 to +10.5 kg raises floating hardware from 100–135 kg to **107.1–145.5 kg**, against the **93.9 kg** D4 Option C ceiling for ≥30% margin at 55 km on Ø 6.6 m.
- **Power: the doc's "≈ 3.0 W" science day-average hides the #64 correction.** The six science lines sum to **2.94 W** (PR #64); sensor-suite.json still stores **3.04 W**. Night science is **0.44 W** (AFN keep-alive 0.20 + met 0.24), **12.2%** of the 3.60 W night bus, or **32.2–33.6 Wh** over the 73.20–76.35 h night. The published AFN night sensitivity (40 W × 0.05 = 2.00 W) lifts night science to **2.24 W** and the night bus to **5.40 W** (395.3–412.3 Wh). Instantaneous science draw with all six instruments on is **21.3 W** at v0, and **57.3 W** with AFN 40 W and ORIGIN 36 W; no peak-power envelope is stated anywhere.
- **Data volume: the sensor suite produces more than the comms budget books.** Reading the sensor "kb/day" as kilobytes (met 150 kb/day = met_day 0.15 MB), non-image science is **1,950 kB/day** and health 50 kB, **2.00 MB/day**, versus the **1.40 MB** science day (0.05 + 0.15 + 1.2) used by D3 and D8. Chemistry alone is 1,800 kB vs chem_day 1.2 MB. The two cameras add **16,000 kB/day** ("queued"), **18.00 MB/day** with everything.
- **UHF hop:** at 8 kbps over 3 × 8 min (**1.44 MB/day**, 24 min/day), the 1.40 MB science day needs **23.33 min** (97.2% of contact time); 2.00 MB/day needs **33.33 min**; the queued cameras need **266.67 min/day**.
- **Gate 3 schema at the live mock cadence overflows the budget.** The site mock emits one packet every **15 s** (5,760 packets/day). The example packet is **300 bytes** as printed (174 bytes compact JSON), so the mock stream is **1,728 kB/day** (1,002 kB/day compact), **8.64×** (5.01×) the 200 kB/day met + health allocation. Neither doc states a flight cadence, packet size, framing, FEC, or storage size.
- **DTE survival is health-only.** Health (0.05 MB) takes **17.42 / 8.71 / 3.48 h** on a 70 m at 6.38 / 12.76 / 31.91 bps (D8 B 1 W / B 2 W / C 5 W) and **148.15 / 74.57 / 29.79 h** on a 34 m. The 1.40 MB science day takes **487.6 / 243.8 / 97.5 h** on a 70 m. D8 Option A has no DTE path, so a relay loss means no downlink at all.
- **Schema coverage is 3 channels for a suite of 6 instruments plus the D6/D7/D8 housekeeping.** AETHER-G3/1 carries MET.T, MET.P, and RING. It has no wind, no AFN / TLS / MS channel, no balloon differential (superpressure), no battery SOC / voltage / temperature, no PA or heater state, and no altitude. RING is a ground-mock power-on flag with no flight counterpart.

## 1. Inputs and conventions

| Item | Value | Source |
|---|---|---|
| Instrument mass / power / duty / data | afn 1800 g, 4.0 W, 25% day / 5% night, 400 kb/day; tls 1200 g, 3.5 W, 20% / 0%, 800; ms 3500 g, 8.0 W, 8% / 0%, 600; met 400 g, 0.8 W, 50% / 30%, 150; cam_env and cam_deck 350 g, 2.5 W, 4% / 0%, 8000 each | sensor-suite.json |
| Science day average | stored 3.04 W; summed **2.94 W** | sensor-suite.json derived; PR #64 |
| Mode averages | cruise 2.51, float day 8.04, float night 3.60, entry 10.50 W | power-budget.json derived_avg_w |
| Night duration | 73.20–76.35 h (VEGA-anchored, solar-relative) | D5 #71/#72 |
| UHF hop | 8 kbps, 3 contacts × 8 min = 24 min/day, 1.44 MB/day | comms-link.json; D3 #66/#67 |
| End-to-end return | baseline 9.6 / 1.8 / 0.3 MB/day; D3 A 1.44 / 0.69 / 0.16 MB/day (close / typical / far) | comms-link.json; D3 #67 |
| Daily products | health 0.05 MB, met_day 0.15 MB, chem_day 1.2 MB, 4K still 4.0 MB | comms-link.json |
| Gondola DTE at 1.0 AU | 70 m: 6.38 / 12.76 / 31.91 bps; 34 m: 0.75 / 1.49 / 3.73 bps | D8 #77/#78 |
| Units | "MB" and "kB" are decimal (10^6 and 10^3 bytes), as in comms-link.json; "day" = 24 h Earth day | comms-link.json notes |

## 2. Mass cross-check (vs D4 #68/#69 and mass-budget.json)

| Check | Sensor doc | Source of truth | Result |
|---|---|---|---|
| Instrument sum | 1800 + 1200 + 3500 + 400 + 350 + 350 | 7,600 g; sensor-suite.json derived.science_mass_g 7600 | Consistent |
| Science instruments slice | 7.6 kg | mass-budget.json gondola note "Science ~8 kg" | Consistent (rounded) |
| Structure / thermal / UHF / harness | 24–32 kg | sensor-suite.json 24–32 kg | Consistent |
| Contingency | **8–15 kg** | sensor-suite.json **8.4–15.4 kg** | **Rounded; doc values give 39.6 / 54.6 kg, not 40 / 55 kg** |
| Bay total | 40–55 kg | mass-budget.json gondola 40–55 kg (MASS-5) | Consistent at baseline |
| Mounting / harness / instrument electronics | Not itemized | Booked inside the 24–32 kg structure line, no split | Cannot be checked per instrument |

Published-class science masses from PR #63 (AFN ~800 g, ORIGIN 11.6 kg, mini TLS 4.6 kg, MEMS-A 340 g):

| Science case | Science mass | Delta vs 7.6 kg | Non-science left in 40–55 kg bay | Floating hardware if bay grows by the delta |
|---|---:|---:|---:|---:|
| v0 baseline | 7.6 kg | 0 | 32.4–47.4 kg | 100–135 kg |
| A: published AFN + ORIGIN, compact TLS | 14.7 kg | +7.1 kg | 25.3–40.3 kg | 107.1–142.1 kg |
| B: + mini TLS | 18.1 kg | +10.5 kg | 21.9–36.9 kg | 110.5–145.5 kg |
| C: MEMS-A instead of LDMS | 3.44 kg | −4.16 kg | 36.6–51.6 kg | 95.8–130.8 kg |

- If the bay stays 40–55 kg, cases A and B still fit, but they consume the contingency first: at the 40 kg bay floor, case B leaves 21.9 kg for structure + thermal + UHF + harness, below the 24 kg structure floor.
- If the bay grows, the floating hardware (balloon + gondola + avionics, 100–135 kg in D4) grows by the same delta. D4 #69 Option C needs floating hardware ≤ **93.9 kg** for ≥30% margin at 55 km on Ø 6.6 m, so cases A and B widen that gap by 7.1–10.5 kg unless D6 B/C (Ø 7.5–8.0 m) is picked.
- Sensor mounting, harness, and instrument electronics have no separate mass line in any budget, so a per-instrument mass margin cannot be audited.

## 3. Power and energy cross-check (vs #63/#64, D5 #71/#72, D8 #77/#78, power-budget.json)

| Item | Sensor doc | Recomputed | Result |
|---|---|---|---|
| Science day-average | "≈ 3.0 W" | **2.94 W** (1.00 + 0.70 + 0.64 + 0.40 + 0.10 + 0.10) | Stored derived value 3.04 W is 0.10 W high (#64); 2.94 W rounds to 2.9 W |
| Float-day bus | "≈ 8.0 W" | 8.04 W | Consistent |
| Science share of float day | — | 2.94 / 8.04 = 36.6% | — |
| Night science | Not stated in doc | 4.0 × 0.05 + 0.8 × 0.30 = **0.44 W** | 12.2% of 3.60 W night bus |
| Night science energy, 73.20–76.35 h | — | **32.21–33.59 Wh** | of 263.5–274.9 Wh night energy at 3.6 W |
| AFN 40 W day average, 25% / 8% duty | — | **11.94 W** / **5.14 W** (#64 table) | Float-day budget does not close at 25% (#63) |
| AFN night keep-alive at 40 W | — | 2.00 W; night science **2.24 W**; night bus **5.40 W** | 395.3–412.3 Wh per night; D5 B has no margin |

Peak and concurrent draw:

| Case | Instantaneous science (all on) | Notes |
|---|---:|---|
| v0 | **21.3 W** | 4.0 + 3.5 + 8.0 + 0.8 + 2.5 + 2.5 |
| AFN 40 W + ORIGIN 36 W | **57.3 W** | 40 + 3.5 + 36 + 0.8 + 2.5 + 2.5 |
| Float-day sum of rated loads incl. bus | 35.3 W | power-budget.json float_day, v0 science |

- The 28 W patch peak and the D8 28 V bound (≤ 20 W peak in Option B, no simultaneous UHF + S-band TX) are both below the 35.3 W rated-load sum, so concurrent peaks rely on the battery. No duty-scheduling rule prevents AFN, MS, TLS, cameras, and a TX burst from overlapping, and no peak-power requirement exists (PWR-2 sizes storage only).
- Daily science energy: a Venus float "day" equals the night length at the equator. At 2.94 W over 73.20–76.35 h, science uses **215.2–224.5 Wh** per dayside, plus 32.2–33.6 Wh per night.
- D8 coupling: the 1–3 W survival heater over the full night adds 73.2–229.0 Wh (D8 #78), which is booked against D5, not against science. Any science kept on at night (AFN keep-alive, met) adds to that same night energy.

## 4. Telemetry and bit-rate cross-check (vs D3 #66/#67, D8 #77/#78, comms-link.json)

### 4.1 Daily volumes

| Product | Volume per day | Bits | Average bps over 24 h | UHF 8 kbps time | Share of 24 min |
|---|---:|---:|---:|---:|---:|
| Health | 50 kB | 400,000 | 4.63 | 0.83 min | 3.5% |
| Science day (health + met + chem) | 1,400 kB | 11,200,000 | 129.63 | 23.33 min | 97.2% |
| Sensor non-image + health | 2,000 kB | 16,000,000 | 185.19 | 33.33 min | 138.9% |
| Two cameras ("queued") | 16,000 kB | 128,000,000 | 1,481.48 | 266.67 min | 1,111% |
| All sensor data + health | 18,000 kB | 144,000,000 | 1,666.67 | 300.00 min | 1,250% |

- **Unit reading:** met 150 kb/day equals comms met_day 0.15 MB only if "kb" means kilobytes. On that reading, AFN + TLS + MS = 1,800 kB vs chem_day **1.2 MB** (1.5×), and each camera's 8,000 kB/day equals two 4.0 MB 4K stills.
- The 1.40 MB science day fits the 1.44 MB/day UHF hop with 0.04 MB (2.8%) spare. The sensor suite's own non-image total plus health (2.00 MB/day) exceeds the hop by **0.56 MB/day**.
- Backlog growth per day when generation exceeds return: 2.00 MB/day vs D3 A typical 0.69 MB/day grows **1.31 MB/day**; vs D3 A far 0.16 MB/day, **1.84 MB/day**. Camera data is never cleared at these rates (18.00 MB/day generation).
- **Framing / FEC / header overhead:** neither doc nor comms-link.json states any overhead, so the table is payload only. As a sensitivity, +10% and +25% overhead raise the 1.40 MB science day to 1,540 and 1,750 kB, i.e. **25.67** and **29.17 min** of UHF, both beyond the 24 min/day contact time.

### 4.2 Gate 3 packet size and cadence

| Item | Value |
|---|---|
| Example packet as printed (pretty JSON) | **300 bytes** |
| Same packet, compact JSON | **174 bytes** |
| Live mock cadence (site/lib/telemetry-mock.ts, 15 s step) | **5,760 packets/day** |
| Mock stream per day, pretty / compact | **1,728.0 / 1,002.24 kB** |
| Cadence that fits 50 kB/day health, pretty / compact | one packet per **518.4 / 300.7 s** |
| Cadence that fits 200 kB/day met + health, pretty / compact | one packet per **129.6 / 75.2 s** |

The schema is a ground-mock format, and JSON text is not a flight encoding, so these sizes are upper bounds on an encoded packet. They still show that cadence and encoding must be set before the Gate 3 packet can be tied to COM-4 and DATA-1.

### 4.3 Storage over one night and a relay blackout (COM-2, DATA-1)

| Stored product | 73.20 h night | 76.35 h night | 7 d blackout | 14 d blackout | 21 d blackout |
|---|---:|---:|---:|---:|---:|
| Health at day rate | 152.5 kB | 159.1 kB | 0.35 MB | 0.70 MB | 1.05 MB |
| Science day 1.40 MB at day rate | 4.27 MB | 4.45 MB | 9.80 MB | 19.60 MB | 29.40 MB |
| Sensor non-image + health | 6.10 MB | 6.36 MB | 14.00 MB | 28.00 MB | 42.00 MB |
| All sensor data + health | 54.90 MB | 57.26 MB | 126.00 MB | 252.00 MB | 378.00 MB |
| Night duty-scaled science (AFN 80 + met 90 kB per 24 h) + health | 671.0 kB | 699.9 kB | — | — | — |
| Mock 15 s cadence, pretty / compact | 5,270.4 / 3,056.8 kB | 5,497.2 / 3,188.4 kB | — | — | — |

- Night rows at day rate are upper bounds, because TLS, MS, and cameras have 0% night duty. The duty-scaled night row assumes data scales with duty, which no source states.
- DATA-1 is "≥ TBD GB". Even the 21-day all-data case (378 MB) is under 1 GB, so storage size is not the constraint; the downlink is. An overwrite policy still matters for camera files.

### 4.4 Gondola DTE survival hours (D8 #78, 1.0 AU)

| Product | 70 m, 6.38 bps (B, 1 W) | 70 m, 12.76 bps (B, 2 W) | 70 m, 31.91 bps (C, 5 W) | 34 m, 0.75 bps | 34 m, 1.49 bps | 34 m, 3.73 bps |
|---|---:|---:|---:|---:|---:|---:|
| Health 0.05 MB | 17.42 h | 8.71 h | 3.48 h | 148.15 h | 74.57 h | 29.79 h |
| Science day 1.40 MB | 487.6 h | 243.8 h | 97.5 h | 4,148.1 h | 2,088.0 h | 834.1 h |
| Sensor non-image + health 2.00 MB | 696.6 h | 348.3 h | 139.3 h | 5,925.9 h | 2,982.9 h | 1,191.5 h |
| All sensor data + health 18.00 MB | 6,269.6 h | 3,134.8 h | 1,253.5 h | 53,333.3 h | 26,845.6 h | 10,723.9 h |

- Health hours on the 70 m reproduce D8 #78 (17.41 / 8.71 / 3.48 h).
- One health packet per day already needs 3.48–17.42 h of 70 m time on D8 B/C. D8 A (relay-only) has no DTE path.
- A survival telemetry subset therefore has to be far smaller than the 50 kB health day, or the survival beacon must be scheduled for multi-hour 70 m passes. No survival subset is defined in the schema.

## 5. Schema and traceability cross-check

| Need | Source | In AETHER-G3/1? | Note |
|---|---|---|---|
| Timestamp | Gate 3 exit; AV-4 | Yes (ts, UTC) | No mission elapsed time or time-sync quality flag |
| Sequence | — | Yes (seq) | Monotonic; gap detection possible |
| MET.T, MET.P | met | Yes | Units degC and hPa; Earth-like values (24.1 degC, 1012.4 hPa) in the example, not Venus 55 km (29.15 °C, 531.4 hPa, D6) |
| Wind | met (T / P / wind) | **No** | met channel incomplete |
| AFN | afn | **No** | Also the MS event trigger |
| TLS | tls | **No** | |
| MS | ms | **No** | |
| Camera frames | cam_env, cam_deck | Files, not packets (by design) | No frame metadata record (time, camera ID, size) defined |
| RING (cyan ring) | Gate 3 mock | Yes | Ground-mock power-on flag; no flight counterpart (orphaned for flight) |
| Balloon differential pressure / superpressure | CONOPS Phase 6; D6 (#73/#76) | **No** | D6 limits: 1 mil FEP yield 184.7 Pa; option caps 1,500–3,000 Pa; 1 K ≈ 175.8 Pa |
| Envelope / gas temperature | D6 thermal swing | **No** | |
| Leak-rate proxy | FLT-8; CONOPS Phase 6 | **No** | Derivable from differential pressure trend only if logged |
| Battery SOC, voltage, current | CONOPS Phase 6; D5 | **No** | |
| Battery / PA / gondola temperatures, heater state | D8 (#77/#78) | **No** | Needed to verify 0–45 °C battery limits and heater duty |
| Altitude or ambient-pressure altitude | D6/D7 50–60 km band | **No** | MET.P gives ambient pressure only |
| Entry / inflation events | D7 (#74/#75) | **No** | Separate high-rate phase; not in scope of the float schema |
| Ranges, precision, cadence, encoding | DATA-2 | **No** | Only field meanings are given |

Coverage: of the six suite instruments, only met is partly represented (T and P, not wind). None of the housekeeping channels that D5, D6, and D8 depend on is defined.

## 6. D9 decision table (for a later D9 options PR or baseline update, after D3–D8 picks)

| Priority | Item | Proposed correction | Depends on |
|---|---|---|---|
| 1 | Science day-average | Use **2.94 W** everywhere; fix stored 3.04 W; doc "≈ 3.0 W" → 2.94 W | #64 merge |
| 2 | Data budget reconciliation | Reconcile sensor non-image 1,950 kB/day + health 50 kB = 2.00 MB/day with the 1.40 MB science day and chem_day 1.2 MB; state the "kb" unit | D3 A/B/C |
| 3 | Contingency rounding | Sensor doc contingency 8–15 kg → 8.4–15.4 kg | none |
| 4 | Flight telemetry schema v2 | Add wind, AFN, TLS, MS channels; BAL.DP (superpressure), gas temperature, battery SOC / V / I / T, PA and heater state, altitude; frame metadata for cameras; ranges, precision, cadence | D6, D8 picks |
| 5 | Cadence and encoding | Set flight packet cadence and encoding; mock 15 s JSON stream is 1.00–1.73 MB/day | Item 2 |
| 6 | Overhead | State framing / FEC / header overhead in the link budget | D3, D8 |
| 7 | Survival subset | Define a small survival telemetry set sized for 3.48–17.42 h of 70 m DTE per day, or accept none for D8 A | D8 A/B/C |
| 8 | Night telemetry | Define night data rates (AFN keep-alive, met low-rate) for storage and night energy | D5 |
| 9 | Peak power | Add a peak / concurrent-load rule so science peaks (21.3 W v0; 57.3 W AFN 40 W + ORIGIN) do not overlap TX bursts | D1, D8 |
| 10 | Science mass cases | Carry 14.7 / 18.1 kg published-class cases into the gondola line and D4 floating mass | D1, D4, D6 |
| 11 | Storage | Set DATA-1 size and overwrite policy (≤ 378 MB for 21 days of all data) | D3 |

## 7. Self-audit checklist

- [x] Instrument masses sum to 7,600 g; science day average 2.94 W; night science 0.44 W.
- [x] Contingency: 7.6 + 24 + 8.4 = 40.0 kg and 7.6 + 32 + 15.4 = 55.0 kg; doc 8–15 kg gives 39.6 / 54.6 kg.
- [x] Packet sizes counted in bytes from the schema example (300 printed, 174 compact).
- [x] UHF time = bytes × 8 / 8,000 bps; hop capacity 8,000 × 1,440 / 8 = 1.44 MB/day.
- [x] DTE hours = bytes × 8 / rate / 3,600; health on 70 m reproduces D8 #78.
- [x] Night storage = daily volume × night hours / 24.
- [x] No external URLs cited.

## 8. Verification

- All arithmetic above was recomputed in Python from the repository files on main at 926ecd7 and the audited notes of PR #63/#64 and #66–#78.
- cd site && pnpm run ci (validate:content, check:mass, check:power, typecheck, lint, build): see PR.
- Files changed: research/notes/2026-12-18-sensor-telemetry-cross-audit.md only. No site/content/data/*.json, docs/, or protected path is touched.
