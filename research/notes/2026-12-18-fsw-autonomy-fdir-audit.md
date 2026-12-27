# D10 cross-consistency audit: flight software, autonomy, watchdog/safe-mode FDIR, and Tier 0 survival beacon failover

**Date:** 2026-12-18  
**Author:** Grok agent audit (read-only against baseline docs and JSON)  
**Scope:** `docs/requirements-baseline-v0.9.md` (§4, §7, §8, §9), `docs/conops-v0.9.md` (Phases 0–8), `docs/gate3-telemetry-schema.md`, `site/content/data/power-budget.json`, `site/content/data/comms-link.json`, and `site/content/data/sensor-suite.json`, cross-checked against the audited D4–D9 envelopes in PRs #66/#67 (D3), #68/#69 (D4), #71/#72 (D5), #73/#76 (D6), #74/#75 (D7), #77/#78 (D8), and #79/#80 (D9).  
**Status:** Audit note only. **No baseline JSON or doc is changed in this PR.** This file is deliberately the only file changed so it cannot conflict with any other open PR. No OBC, MCU, RTOS, watchdog IC, or vendor is selected; no flight heritage is claimed for AETHER; no NASA affiliation; founder decides and merges.

---

## 0. Executive summary

Every number below was independently computed in Python from the baseline JSON/docs on `main` (`926ecd7`) and the anchored D4–D9 constants. Seven concrete FSW, autonomy, FDIR, and survival-failover gaps emerge:

1. **No Safe / Survival mode exists in `power-budget.json`.** `AV-2` ("Safe modes for cruise + float") and `FSW-1` ("Mode machine: Explicit modes matching CONOPS phases") are `REQ`, and `docs/conops-v0.9.md` defines **9 phases** (Phases 0–8), yet `power-budget.json` models only **4 modes**: `cruise` (**2.51 W**), `float_day` (**8.04 W**), `float_night` (**3.60 W**), and `entry_sequence` (**10.50 W**). There is no float safe/survival mode, no load-shedding ladder, and no SoC or temperature entry/exit thresholds.
2. **Survival endurance drops below 1 Venus night on `400 Wh` under cold-night heater load.** On the VEGA-speed equatorial night (**73.20–76.35 h**, PR #71/#72), bare avionics idle (**1.50 W**) survives **2.79–2.91 nights** on `400 Wh` at 80% DoD and **3.68–4.01 nights** on `527–550 Wh`. Adding a 1 W heater + Tier 0 survival beacon (**2.589–2.857 W** at PAE 25%) gives **1.93–2.10 nights** on `527–550 Wh` at 80% DoD. Under a 60 km cold-night **3.0 W** heater + Tier 0 beacon (**4.857 W**), `400 Wh` at 80% DoD lasts only **65.9 h** (**0.86–0.90 nights** — fails to clear one night), while `527–550 Wh` at 80% DoD lasts **86.8–90.6 h** (**1.14–1.24 nights**).
3. **Ground-in-the-loop EDL / inflation is physically impossible even at closest approach.** At Venus–Earth distances of **0.28 / 1.00 / 1.72 AU**, exact one-way light time (`d/c`) is **2.33 / 8.32 / 14.30 min** and round-trip light time is **4.66 / 16.63 / 28.61 min**. A heritage **300 s (5.00 min)** inflation window (PR #74/#75) — or a bare-body fall losing **7.53–12.57 km** in 300 s — finishes before Earth could even receive a fault flag and return a command. `EDI-5` and `AV-3` require a fully deterministic onboard EDL/inflation sequencer with triple-voted barometric/inertial triggers and hardware no-return interlocks.
4. **Unscheduled peak loads violate the D8/D9 `<=20 W` bus cap by up to 5.49x.** Baseline v0 science all-on (**21.3 W**) plus avionics (**2.5 W**), UHF (**8.0 W**), and thermal (**2.0 W**) reaches **33.8 W** (**1.69x** the 20 W bus cap). Published-class science all-on (**85.3 W**, PR #80: AFN 40 W + TLS 3.5 W + ORIGIN 36 W + met 0.8 W + 2x cams 5.0 W) plus bus loads reaches **97.8 W** (with 8 W UHF) or **109.8 W** (with 20 W 5 W-RF S-band at PAE 25%, **5.49x** the 20 W cap). FSW must enforce a hard power-token scheduler plus hardware current limiting and strict UHF vs. S-band TX mutual exclusion.
5. **50 km hot-sink excursions leave under 1 hour before Li-ion ceiling breach.** At 50 km (**77.35 °C** ambient, PR #77), a 10 kg gondola (`C = 9,000 J/K`) starting at 35 °C reaches the **60 °C** Li-ion discharge ceiling in **0.64–2.23 h** (**38.2–133.9 min**) at zero internal dissipation, shrinking to **0.59–1.71 h** (**35.2–102.8 min**) if `float_day` (**8.04 W**) stays powered. FSW must autonomously shed science and RF within minutes of a `MET.P` / `GON.T` excursion toward 50 km, and enforce a **0 °C** charge-inhibit interlock at 60 km (**−10.35 °C** ambient).
6. **Tier 0 S-band survival beacon energy is small and RF-power-invariant per bit.** Because DSN 70 m bitrate scales linearly with RF power (**6.38 / 12.76 / 31.91 bps** for **1 / 2 / 5 W** RF, PR #78/#80), transmitting **1,536 B/day** (64 B every 60 min) costs **1.34–2.14 Wh/day** (**0.056–0.089 W** average; **0.24–0.41%/day** DoD on `527–550 Wh`) at PAE **40%–25%**, and **6,144 B/day** (128 B every 30 min) costs **5.35–8.56 Wh/day** (**0.223–0.357 W** average; **0.97–1.62%/day** DoD) regardless of 1 W vs. 2 W vs. 5 W RF — only peak DC draw (**2.50–4.00 W**, **5.00–8.00 W**, **12.50–20.00 W**) and TX duration (**0.535–2.140 h/day** at 1 W vs. **0.268–1.070 h/day** at 2 W) change.
7. **FSW observability and ring-buffer policy are still unspecified.** `AETHER-G3/1` defines only `MET.T`, `MET.P`, and `RING`. Even the proposed 37-byte `AETHER-G3/2` frame (PR #80, packed `6 x 37 = 222 B <= 223 B` RS(255,223) block with **1 B** spare) has no explicit `FSW.MODE`, `FSW.RST` (reset count/cause), `FSW.WDT` (watchdog trips), `FSW.SLOT` (active boot image), or `CMD.AGE` (uplink-loss timer) fields. Onboard storage (`DATA-1` "TBD GB") lacks a formal priority ring-buffer policy to protect Tier 0/1 health inside PR #80's **448.49–475.40 MB** 21-day envelope.

---

## 1. Baseline FSW, autonomy, and FDIR coverage audit

| Requirement / doc | Current baseline statement | Audit finding (gap vs. D4–D9 envelopes) |
|---|---|---|
| `AV-1` Flight computer | "Selected stack with radiation strategy" (`TBD`) | No OBC class, rad-tolerance/SEU scrubbing target, or single- vs. dual-string architecture defined. |
| `AV-2` Fault protection | "Safe modes for cruise + float" (`REQ`) | `power-budget.json` has **no** `safe` or `survival` mode; no entry/exit triggers (SoC, `BAT.T`, `GON.T`, `BAL.DP`, uplink loss). |
| `AV-3`, `EDI-5` Autonomy | "Entry + inflate without ground" (`REQ`) | No sensor voting rule (baro + IMU + timer), no backup timer ladder, no no-return pyro/valve arming interlocks. |
| `AV-4` Timekeeping | "Mission elapsed + wall-clock sync when linked" (`REQ`) | No oscillator drift bound over 146 d cruise + 21 d conjunction, nor RTC persistence across WDT resets. |
| `FSW-1` Mode machine | "Explicit modes matching CONOPS phases" (`REQ`) | CONOPS has **9 phases** (0–8); `power-budget.json` has **4 modes** (`cruise`, `float_day`, `float_night`, `entry_sequence`). Missing: `SAFE_CRUISE`, `APPROACH_ARM`, `INFLATION`, `SAFE_FLOAT`, `SURVIVAL_BEACON`, `EOM`. |
| `FSW-2` Config management | "Frozen load before ship" (`REQ`) | CONOPS §5 allows "in-flight software patch (cruise)" without specifying A/B image slots, CRC/signature check, or automatic rollback on boot failure. |
| `FSW-3` Watchdog | "Hardware/software watchdog" (`REQ`) | No dual-tier timeout hierarchy, no independent hardware power-cycle supervisor, no reset-loop breaker / golden-image fallback. |
| `COM-2`, `DATA-1` Storage | "Store data across outages"; `>= TBD GB` with overwrite policy | No priority ring-buffer rule protecting Tier 0/1 health over raw 4K camera files (PR #80 21-day envelope: **448.49–475.40 MB** with +25% margin). |
| `COM-5`, `COM-6` Uplink | "Authenticated commanding if uplink enabled" (`REQ`) | No command-loss failover timer (autonomous entry into `SAFE_FLOAT` + Tier 0 S-band beacon), no replay/nonce counter, no hardware-enforced safe-command subset. |
| `gate3-telemetry-schema.md` | `AETHER-G3/1` JSON mock (`MET.T`, `MET.P`, `RING`) | Explicitly not flight OS. Even proposed `AETHER-G3/2` (37 B, PR #80) omits explicit `FSW.MODE`, `FSW.RST`, `FSW.WDT`, `FSW.SLOT`, and `CMD.AGE`. |

---

## 2. Power-bus and safe-mode survival energy audit (vs. D5 #71/#72, D8 #77/#78, D9 #80)

### 2.1 Mode-average verification (`power-budget.json`)

Exact sum of `power_w * duty` across the four stored modes:

| Mode ID | Sum of loads (Python-verified) | Stored `derived_avg_w` | Gap for FSW / FDIR |
|---|---:|---:|---|
| `cruise` | `1.50 + 0.75 + 0.16 + 0.10 = 2.51 W` | `2.51 W` | Only low-power proxy; includes 0.10 W instrument keep-alive and 0.16 W RF. |
| `float_day` | `2.50 + 1.00 + 0.70 + 0.64 + 0.40 + 0.10 + 0.10 + 0.80 + 0.30 + 1.50 = 8.04 W` | `8.04 W` | Science lines sum to 2.94 W (PR #64/#79); no peak-bus cap enforced. |
| `float_night` | `1.50 + 0.24 + 0.20 + 0.16 + 1.00 + 0.50 = 3.60 W` | `3.60 W` | Includes 0.20 W AFN keep-alive and 0.50 W margin; not a true survival mode. |
| `entry_sequence` | `5.00 + 3.00 + 2.50 = 10.50 W` | `10.50 W` | Averaged over 0.1 d (2.4 h); does not bound peak actuator/pyro current spikes. |
| `safe_float` / `survival` | **Not defined** | **Missing** | Required by `AV-2` and `FSW-1`. |

### 2.2 Survival endurance across battery packs and DoD limits

Using the VEGA-speed solar-relative equatorial night of **73.20–76.35 h** (PR #71/#72), the Tier 0 S-band survival beacon average DC draw at PAE 25% (**0.089 W** for 64 B / 60 min; **0.357 W** for 128 B / 30 min; see §4.2), and the four battery capacities from baseline / D5 (**400 / 527 / 550 / 600 Wh**):

| Survival profile | Avg load | Pack | 80% DoD usable | 80% DoD endurance (h / nights) | 90% DoD usable | 90% DoD endurance (h / nights) |
|---|---:|---:|---:|---|---:|---|
| **S0:** Avionics idle only | 1.500 W | 400 Wh | 320.0 Wh | 213.3 h (2.79–2.91 nights) | 360.0 Wh | 240.0 h (3.14–3.28 nights) |
| **S0:** Avionics idle only | 1.500 W | 527 Wh | 421.6 Wh | 281.1 h (3.68–3.84 nights) | 474.3 Wh | 316.2 h (4.14–4.32 nights) |
| **S0:** Avionics idle only | 1.500 W | 550 Wh | 440.0 Wh | 293.3 h (3.84–4.01 nights) | 495.0 Wh | 330.0 h (4.32–4.51 nights) |
| **S1:** `cruise` proxy | 2.510 W | 400 Wh | 320.0 Wh | 127.5 h (1.67–1.74 nights) | 360.0 Wh | 143.4 h (1.88–1.96 nights) |
| **S1:** `cruise` proxy | 2.510 W | 527 Wh | 421.6 Wh | 168.0 h (2.20–2.29 nights) | 474.3 Wh | 189.0 h (2.47–2.58 nights) |
| **S1:** `cruise` proxy | 2.510 W | 550 Wh | 440.0 Wh | 175.3 h (2.30–2.39 nights) | 495.0 Wh | 197.2 h (2.58–2.69 nights) |
| **S2:** Safe + 1 W htr + 64 B/60 m beacon (PAE 25%) | 2.589 W | 527 Wh | 421.6 Wh | 162.8 h (2.13–2.22 nights) | 474.3 Wh | 183.2 h (2.40–2.50 nights) |
| **S2:** Safe + 1 W htr + 64 B/60 m beacon (PAE 25%) | 2.589 W | 550 Wh | 440.0 Wh | 169.9 h (2.23–2.32 nights) | 495.0 Wh | 191.2 h (2.50–2.61 nights) |
| **S3:** Safe + 1 W htr + 128 B/30 m beacon (PAE 25%) | 2.857 W | 400 Wh | 320.0 Wh | 112.0 h (1.47–1.53 nights) | 360.0 Wh | 126.0 h (1.65–1.72 nights) |
| **S3:** Safe + 1 W htr + 128 B/30 m beacon (PAE 25%) | 2.857 W | 527 Wh | 421.6 Wh | 147.6 h (1.93–2.02 nights) | 474.3 Wh | 166.0 h (2.17–2.27 nights) |
| **S3:** Safe + 1 W htr + 128 B/30 m beacon (PAE 25%) | 2.857 W | 550 Wh | 440.0 Wh | 154.0 h (2.02–2.10 nights) | 495.0 Wh | 173.3 h (2.27–2.37 nights) |
| **S4:** `float_night` baseline | 3.600 W | 527 Wh | 421.6 Wh | 117.1 h (1.53–1.60 nights) | 474.3 Wh | 131.8 h (1.73–1.80 nights) |
| **S4:** `float_night` baseline | 3.600 W | 550 Wh | 440.0 Wh | 122.2 h (1.60–1.67 nights) | 495.0 Wh | 137.5 h (1.80–1.88 nights) |
| **S5:** 60 km cold night (1.5 + 3.0 W htr + 128 B/30 m PAE 25%) | 4.857 W | 400 Wh | 320.0 Wh | **65.9 h (0.86–0.90 nights)** | 360.0 Wh | 74.1 h (0.97–1.01 nights) |
| **S5:** 60 km cold night (1.5 + 3.0 W htr + 128 B/30 m PAE 25%) | 4.857 W | 527 Wh | 421.6 Wh | **86.8 h (1.14–1.19 nights)** | 474.3 Wh | 97.7 h (1.28–1.33 nights) |
| **S5:** 60 km cold night (1.5 + 3.0 W htr + 128 B/30 m PAE 25%) | 4.857 W | 550 Wh | 440.0 Wh | **90.6 h (1.19–1.24 nights)** | 495.0 Wh | 101.9 h (1.33–1.39 nights) |
| **S5:** 60 km cold night (1.5 + 3.0 W htr + 128 B/30 m PAE 25%) | 4.857 W | 600 Wh | 480.0 Wh | 98.8 h (1.29–1.35 nights) | 540.0 Wh | 111.2 h (1.46–1.52 nights) |

**Key takeaway:** On `527–550 Wh`, a defined `SAFE_FLOAT` mode (**2.59–2.86 W** with 1 W heater + Tier 0 beacon) survives **~2.0–2.3 full Venus nights** at 80% DoD (leaving 20% emergency reserve for dawn recovery). However, if the aerostat drifts to 60 km (**−10.35 °C**) and requires **3.0 W** continuous battery heating (PR #80), `400 Wh` cannot survive a single night at 80% DoD (**0.86–0.90 nights**), and even `527–550 Wh` clears only **1.14–1.24 nights** — making FSW thermal-shedding and SoC-gated beacon duty-cycling mandatory.

### 2.3 Required FSW load-shedding ladder

| Level | Trigger (with hysteresis) | Shed actions | Active loads retained |
|---|---|---|---|
| **L0 Nominal** | `SoC >= 50%`, `0 °C <= BAT.T <= 45 °C`, `GON.T <= 45 °C` | None (normal token scheduler `<=20 W`) | Full scheduled science + UHF relay + met |
| **L1 Science Shed** | `SoC < 45%` (or `GON.T > 45 °C` / `BAT.T > 42 °C`) | Inhibit ORIGIN, AFN, TLS, cameras; cap UHF TX burst | Avionics + met + UHF housekeeping + thermal |
| **L2 Safe Float** | `SoC < 30%` or uplink loss `> 72 h` or repeated WDT trip | Power off all science rails + cameras + UHF PA | Avionics idle (1.5 W) + met low-rate + thermostatic heater + Tier 0 S-band beacon (64 B / 60 min) |
| **L3 Deep Survival** | `SoC < 20%` (80% DoD reached) | Drop beacon to 64 B / 2–4 h (or dawn-only); inhibit non-critical heaters except battery `-15 °C` survival floor | Avionics sleep/idle + RTC + hardware WDT + dawn solar-wake comparator |
| **Thermal Charge Inhibit** | `BAT.T < 0 °C` or `BAT.T > 45 °C` | Hardware/FSW open solar charge FET immediately; if `BAT.T < 0 °C` and `SoC > 25%`, route solar/bus to battery heater until `BAT.T >= +5 °C` | Prevents Li-ion lithium plating (<0 °C) and thermal runaway (>45 °C charge / >60 °C discharge) |

---

## 3. Autonomy and fault-timeline audit (vs. D6 #73/#76, D7 #74/#75, D8 #77/#78)

### 3.1 Light-time barrier vs. EDL and mid-air inflation (D7 #74/#75)

Using exact IAU `1 AU = 149,597,870.7 km` and `c = 299,792.458 km/s` (**499.0048 s/AU** = **8.3167 min/AU**):

| Venus–Earth separation | One-way light time (OWLT) | Round-trip light time (RTLT) | Vs. 300 s (5.00 min) heritage inflation window |
|---|---:|---:|---|
| Closest approach (~0.28 AU) | **139.7 s (2.33 min)** | **279.4 s (4.66 min)** | RTLT ≈ entire inflation window; zero real-time ground loop |
| Nominal (1.00 AU) | **499.0 s (8.32 min)** | **998.0 s (16.63 min)** | **3.33x** longer than inflation window |
| Max / superior conjunction (~1.72 AU) | **858.3 s (14.30 min)** | **1,716.6 s (28.61 min)** | **5.72x** longer + solar conjunction RF blackout |

**EDL/inflation autonomy requirements missing from v0.9:**
- **Entry-interface & chute triggers:** Peak deceleration (**61.3–161.6 g** for EFPA `-8.5°` to `-18°`, PR #74) occurs at **77–89 km**. FSW must detect entry via 3-axis accelerometer g-switch + integration (not time-from-launch alone) and trigger drogue/main parachute deployment using voted Mach/dynamic-pressure + barometric pressure + backup elapsed-time timers.
- **Inflation window & no-return interlocks:** A bare body loses **7.53–12.57 km** in 300 s (falling to **43.43–48.47 km**, below 50 km), whereas a 5 m/s parachute loses only **1.44 km** (56 → 54.56 km, PR #74). FSW must enforce sequential hardware-interlocked steps: (1) heatshield jettison confirmed -> (2) envelope unstow -> (3) inflation valve open (monitored by `BAL.DP` and tank P/T) -> (4) positive buoyancy / descent-rate arrest verified before descent-train cutaway, with a hard altitude-floor failsafe (`MET.P` approaching 50 km / ~1.066 bar) to prevent dragging the balloon into the lethal 50 km thermal zone.

### 3.2 Envelope superpressure and altitude-excursion FDIR (D6 #73/#76, D8 #77)

- **Superpressure (`BAL.DP`) monitoring:** At 55 km, **1 K** of lifting-gas heating adds **175.8 Pa** (PR #73/#76). Operating caps are **1,500–2,500 Pa** (D6 Option A), **2,500–3,000 Pa** (Option B, proof 3,500 Pa), or **<=1,500 Pa** (Option C, proof 2,500 Pa). Because mechanical pressure-relief valves (PRVs) are primary overpressure protection, FSW must sample `BAL.DP` and `BAL.GT` continuously, flag sustained `BAL.DP > 90%` of PRV crack pressure or rapid leak (`d(BAL.DP)/dt < 0` exceeding the **0.031–0.183%/day** 30–90 d retention bounds, PR #76), and inhibit any gondola heat-rejection mode that heats the envelope.
- **50 km hot-sink transient (`77.35 °C` ambient, PR #77):** Recomputing the lumped thermal transient for a 10 kg gondola (`C = 9,000 J/K`) from `35 °C` to the **60 °C** Li-ion discharge ceiling (`T(t) = T_eq - (T_eq - T_0) exp(-t/tau)`, `T_eq = T_amb + Q/UA`):

| Gondola conductance `UA` | Time constant `tau` | `Q = 0 W` (PR #77) | `Q = 1.50 W` (idle) | `Q = 3.60 W` (`float_night`) | `Q = 8.04 W` (`float_day`) |
|---:|---:|---:|---:|---:|---:|
| 1.0 W/K | 2.50 h | 2.23 h (133.9 min) | 2.11 h (126.6 min) | 1.96 h (117.8 min) | 1.71 h (102.8 min) |
| 2.0 W/K | 1.25 h | 1.12 h (66.9 min) | 1.08 h (65.1 min) | 1.04 h (62.6 min) | 0.97 h (58.1 min) |
| 3.5 W/K | 0.71 h | 0.64 h (38.2 min) | 0.63 h (37.6 min) | 0.61 h (36.8 min) | 0.59 h (35.2 min) |

Active dissipation cuts 50 km survival margin by up to **31.1 min** (at `UA = 1.0 W/K`), and at `UA = 3.5 W/K` the gondola breaches 60 °C in **35.2–38.2 min**. FSW must trigger immediate `L1/L2` load shedding if `MET.P > 0.85 bar` (~51.8 km) or `GON.T > 45 °C`.

### 3.3 Peak-power and RF-PA mutual-exclusion interlock (D8 #78, D9 #80)

| Load combination | Total bus draw | Ratio to 20 W D8/D9 cap | Required FSW / HW interlock |
|---|---:|---:|---|
| Baseline v0 science all-on (21.3 W) + avionics (2.5 W) + UHF (8.0 W) + thermal (2.0 W) | **33.8 W** | **1.69x** | Non-concurrent science token scheduler + UHF TX inhibit of high-draw instruments |
| Published-class science all-on (85.3 W, PR #80) + avionics (2.5 W) + UHF (8.0 W) + thermal (2.0 W) | **97.8 W** | **4.89x** | Hard mutual exclusion: AFN (40 W) and ORIGIN (36 W) never concurrent (Option C supercap or Option B `<=20 W` cap) |
| Published-class science all-on (85.3 W) + avionics (2.5 W) + 5 W S-band PAE 25% (20.0 W) + thermal (2.0 W) | **109.8 W** | **5.49x** | **Hardware + FSW RF mutual exclusion:** UHF PA and S-band PA can never key simultaneously; S-band 5 W burst inhibits all science |

---

## 4. Watchdog, reboot recovery, and Tier 0 survival beacon failover audit

### 4.1 Single-point-of-failure risks in the OBC / watchdog / power-switch chain

`FSW-3` requires a "Hardware/software watchdog", but leaves the architecture undefined. For a 146-day cruise + 30–90 day autonomous Venus float:
- **Dual-tier watchdog hierarchy:**
  1. *Software task watchdog* (seconds-scale): monitors C&DH, scheduler, telemetry, and thermal/power tasks; restarts individual tasks before escalating.
  2. *Independent hardware watchdog timer (HW WDT)* (minutes-scale, e.g., 5–15 min, clocked by an independent RC/crystal oscillator outside the OBC): if not kicked via an alternating GPIO/SPI heartbeat, asserts hard OBC reset and, on consecutive failures, executes a **full power-cycle** of the OBC + radio rails via a latch-up-clearing load switch (essential for SEE/SEL recovery in interplanetary cruise).
- **Safe-boot counter & A/B golden-image fallback:** Non-volatile boot counter increments before loading the primary/patched FSW slot (`Slot B`) and clears only after healthy initialization (e.g., 5 min uptime + sensor bus OK). After `N = 3` consecutive WDT resets, bootloader reverts automatically to the write-protected **Golden Image (`Slot A`)** and enters `SAFE_FLOAT` (or `SAFE_CRUISE`).
- **Command-loss / relay-loss failover timer:** If no valid authenticated uplink (or relay-ack) is received for **72 h** (configurable; e.g., 3–9 missed nominal UHF passes at 3 passes/day), FSW autonomously transitions to `SAFE_FLOAT` + enables the **Tier 0 S-band survival beacon** (D8 Option B / D9 Option B), returning to nominal mode automatically upon either valid uplink or verified UHF relay-ack recovery.

### 4.2 Tier 0 S-band survival beacon energy and daily DoD impact (DSN 70 m)

Recomputing exact TX durations, DC power (`RF / PAE`), daily energy (`Wh/day`), average power (`W`), and daily DoD impact on **527 Wh** and **550 Wh** (PR #71/#72) across D8/D9 bitrates (**6.38 bps** at 1 W RF, **12.76 bps** at 2 W RF, **31.91 bps** at 5 W RF):

| Beacon config | Bytes/day (bits/day) | RF power (bitrate) | TX h/day | PA DC draw (PAE 40%–25%) | Energy Wh/day (PAE 40%–25%) | Avg W (PAE 40%–25%) | DoD/day on 527 Wh | DoD/day on 550 Wh |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| 64 B / 60 min | 1,536 B (12,288 b) | 1 W (6.38 bps) | **0.5350 h** | 2.50–4.00 W | **1.34–2.14 Wh** | 0.056–0.089 W | **0.25–0.41%** | **0.24–0.39%** |
| 64 B / 60 min | 1,536 B (12,288 b) | 2 W (12.76 bps) | **0.2675 h** | 5.00–8.00 W | **1.34–2.14 Wh** | 0.056–0.089 W | **0.25–0.41%** | **0.24–0.39%** |
| 64 B / 30 min or 128 B / 60 min | 3,072 B (24,576 b) | 1 W (6.38 bps) | **1.0700 h** | 2.50–4.00 W | **2.68–4.28 Wh** | 0.111–0.178 W | **0.51–0.81%** | **0.49–0.78%** |
| 64 B / 30 min or 128 B / 60 min | 3,072 B (24,576 b) | 2 W (12.76 bps) | **0.5350 h** | 5.00–8.00 W | **2.68–4.28 Wh** | 0.111–0.178 W | **0.51–0.81%** | **0.49–0.78%** |
| 128 B / 30 min | 6,144 B (49,152 b) | 1 W (6.38 bps) | **2.1400 h** | 2.50–4.00 W | **5.35–8.56 Wh** | 0.223–0.357 W | **1.02–1.62%** | **0.97–1.56%** |
| 128 B / 30 min | 6,144 B (49,152 b) | 2 W (12.76 bps) | **1.0700 h** | 5.00–8.00 W | **5.35–8.56 Wh** | 0.223–0.357 W | **1.02–1.62%** | **0.97–1.56%** |
| 128 B / 30 min | 6,144 B (49,152 b) | 5 W (31.91 bps) | **0.4279 h** | 12.50–20.00 W | **5.35–8.56 Wh** | 0.223–0.357 W | **1.01–1.62%** | **0.97–1.56%** |

**Engineering insight:** Daily beacon energy is **RF-power-invariant** for fixed PAE and byte volume because bitrate scales linearly with RF power. Choosing **1 W RF** (2.50–4.00 W DC) over **5 W RF** (12.50–20.00 W DC) keeps total gondola survival power well under the 20 W bus cap and avoids the **47.9–56.5 °C** PA thermal spike identified in PR #77, at the modest cost of **0.535–2.140 h/day** TX duty (2.2%–8.9% of the day).

### 4.3 Storage ring-buffer policy, SEU/CRC integrity, and `AETHER-G3/2` FSW gap

- **Priority ring-buffer policy (vs. PR #80 21-day storage envelope of `448.49 / 454.93 / 475.40 MB` with raw cameras + 25% margin):** Partition non-volatile flash (e.g., >=2–4 GB radiation-tolerant/ECC NAND or MRAM+flash) into four strict overwrite tiers:
  1. **Protected Ring 0 (never overwritten by lower tiers):** Boot logs, FDIR event log, Tier 0 survival frames (**<=0.13 MB** over 21 d).
  2. **Protected Ring 1:** Tier 1 `AETHER-G3/2` housekeeping + met (**0.28 MB** over 21 d at 5 min cadence).
  3. **Ring 2 (FIFO science):** Chemistry spectra + compressed thumbnails (**27.94–55.40 MB** over 21 d with +25% margin).
  4. **Ring 3 (first-to-overwrite):** Raw 4K camera files (**~336 MB** over 21 d) — overwritten oldest-first whenever total usage exceeds 85%.
- **SEU scrubbing & CRC integrity:** `AETHER-G3/2` includes `CRC16` per 37-byte frame and RS(255,223) block FEC (+16.67% on air). FSW must also scrub program/parameter memory periodically (EDAC or periodic CRC32 verification against golden flash) and store critical mission-elapsed-time (`MET_S`), sequence (`SEQ`), and boot-counter state in TMR (triple-modular-redundant) FRAM/MRAM or wear-leveled NOR.
- **`AETHER-G3/2` FSW observability gap:** Because `6 x 37 = 222 B <= 223 B` RS(255,223) leaves only **1 byte** spare per 6-frame block, FSW mode/reset/watchdog telemetry (`FSW.MODE`, `FSW.RST`, `FSW.WDT`, `FSW.SLOT`, `CMD.AGE`) should either be emitted via dedicated `TYPE = 2` event/boot frames (zero change to the 37 B Tier 1 cadence) or folded into a 4-byte FSW health block (41 B frame, `5 x 41 = 205 B` per RS block).

---

## 5. Prioritized D10 decision items (inputs for future D10 v1 options PR)

| # | Decision item | Why it blocks PDR-lite / FSW v1 | Depends on |
|---:|---|---|---|
| 1 | **Formal FSW mode machine & `SAFE_FLOAT` power mode** | Closes `AV-2` / `FSW-1` gap; adds explicit `SAFE_FLOAT` (**~2.59–2.86 W**) and `DEEP_SURVIVAL` modes to `power-budget.json`. | D5, D8 |
| 2 | **Load-shedding thresholds & thermal interlocks** | Freezes SoC ladder (45% / 30% / 20%), **0 °C** charge-inhibit FET, **45 °C** charge / **60 °C** discharge cutoffs, and 50 km rapid-shed trigger. | D5, D8 |
| 3 | **Peak-power token scheduler & RF mutual-exclusion interlock** | Prevents 33.8–109.8 W all-on bus violations against the `<=20 W` cap (or `<=40/60 W` Option C); hardware-locks UHF vs. S-band TX. | D8, D9 |
| 4 | **Autonomous EDL / inflation sequencer & voting logic** | Closes `EDI-5` / `AV-3` under 4.66–28.61 min RTLT; freezes baro/IMU/timer voting, inflation-to-cutaway interlock, and 50 km altitude-floor failsafe. | D6, D7 |
| 5 | **Dual-tier watchdog & A/B golden-image boot architecture** | Closes `FSW-2` / `FSW-3`; specifies independent HW WDT power-cycle supervisor, `N = 3` reset-loop breaker, and write-protected Slot A rollback. | D8 |
| 6 | **Command-loss failover timer & Tier 0 beacon policy** | Freezes uplink-loss timer (e.g., 72 h), 1 W vs. 2 W S-band Tier 0 cadence (64 B/60 m vs. 128 B/30 m = **1.34–8.56 Wh/day**), and authenticated commanding (`COM-6`). | D3, D8, D9 |
| 7 | **Priority storage ring buffer & FSW health telemetry fields** | Closes `DATA-1`; freezes 4-tier overwrite policy protecting Tier 0/1 inside 448.49–475.40 MB, TMR state persistence, and `FSW.MODE`/`RST`/`WDT`/`SLOT`/`CMD.AGE` in `TYPE = 2` or G3/2. | D9 |

---

## 6. Verification & hygiene checklist

- [x] Every mode average, light time, Tier 0 beacon TX duration/energy/DoD, survival endurance (400 / 527 / 550 / 600 Wh at 80% / 90% DoD), 50 km thermal transient, and peak-bus ratio independently computed in Python with 0 mismatches.
- [x] Single file added: `research/notes/2026-12-18-fsw-autonomy-fdir-audit.md` only; zero changes to `site/content/data/`, `docs/`, or any other path.
- [x] Zero private/personal info, zero local filesystem paths, zero escaped backticks, zero external broken links.
- [x] `pnpm run ci` in `site/` exits 0 (all 6 gates).
