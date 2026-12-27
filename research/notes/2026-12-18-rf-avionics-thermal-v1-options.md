# D8 RF telecom link budget and gondola avionics thermal / power interface v1: corrective baseline options (A / B / C)

**Date:** 2026-12-18
**Author:** Grok (agent). Proposal only; the founder picks, and the founder merges.
**Builds on:** the RF telecom link budget and gondola avionics thermal / power interface audit in PR #77 (research/notes/2026-12-18-rf-avionics-thermal-interface-audit.md, branch grok/rf-avionics-thermal-interface-audit, head 11ba67d), using its link-budget equations, PA efficiency range, gondola thermal model, VIRA 50 / 55 / 60 km states, and Li-ion limits.
**Scope:** decision options for the gondola RF transmitter and the gondola avionics thermal and power-bus interface in site/content/data/comms-link.json (v0.1), site/content/data/power-budget.json (v1.0), docs/requirements-baseline-v0.9.md (COM-1 to COM-4, PWR-4, THM-1), and docs/conops-v0.9.md. Coupling to D3 comms-link (PR #66/#67), D5 power budget (PR #71/#72), D6 envelope (PR #73/#76), and D7 entry, descent, and inflation (PR #74/#75).
**Status:** Options note and independent architecture/baseline proposal only. **No baseline JSON or doc changed in this PR.** No radio, PA, antenna, battery, thermal hardware, or avionics vendor is selected; no flight heritage is claimed for AETHER; no NASA affiliation. The founder decides and merges. This file is deliberately the only change, so it cannot conflict with PR #77 or any other open PR.

Every number below was recomputed in Python from the PR #77 constants, equations, and thermal model. Shared constants are identical to PR #77 and the earlier notes: VIRA 55 km = 302.3 K (29.15 °C), 0.5314 bar, 0.9207 kg/m³; 50 km = 350.5 K (77.35 °C); 60 km = 262.8 K (−10.35 °C); mode averages 2.51 / 8.04 / 3.60 / 10.50 W; science share of float day 2.94 W (#64); UHF hop 1.44 MB/day (#66/#67); battery 400 Wh baseline, 527–550 Wh for a 50% DoD VEGA-speed night, 550–600 Wh in D5 #72 Options A/C; Li-ion charge 0–45 °C, discharge −20–60 °C [R9].

## 0. Executive summary

- PR #77 found that the baseline states no gondola RF power, PA efficiency, gondola DTE link, or relay slant-range budget, and has no gondola thermal model. Gondola DTE at 1–5 W RF with a 1 dBi LGA is a bits-per-second link; the UHF 8 kbps relay hop closes inside ~10,000 km at 1–2 W RF; 1–5 W RF at 25–40% PAE draws 2.50–20.00 W DC and leaves 1.50–15.00 W waste heat; a 20 W DC TX burst puts strapped PA / battery at 47.9–56.5 °C at 55 km, above the 45 °C charge ceiling; 50 km ambient (77.35 °C) is already above the 60 °C discharge ceiling; and a battery strapped to the shell sits at −5.4 to −7.4 °C on a 60 km night, below the 0 °C charge floor.
- **Option A, minimum-mass / relay-only low-power UHF gondola:** 1–2 W RF UHF (400 MHz), **2.50–8.00 W DC** and **1.50–6.00 W** waste heat at 25–40% PAE; 8 kbps relay, Eb/N0 **11.44–14.45 dB** at 10,000 km (margin **+5.44 to +8.45 dB** over the 6 dB requirement); **no DTE fallback**. Passive thermal: PA and avionics shell-strapped, strapped PA **39.75–44.95 °C** during the 8 W DC TX burst at 55 km (≤ 45 °C); battery in an insulated box at ≤ 0.25 W/K, **5.18–7.23 °C** on a 60 km night if 3.6 W reaches the battery node. TX energy **1.00–3.20 Wh/day** over 24 min.
- **Option B, recommended balanced dual-mode / thermally decoupled gondola:** primary 2 W RF UHF relay (5.00–8.00 W DC) plus a 1–2 W RF S-band survival beacon / DTE giving **6.38–12.76 bps** to a DSN 70 m at 1.0 AU (0.75–1.49 bps on 34 m). Split thermal architecture: PA on the outer shell / radiator (0.10 m² plate rises 4.28–8.07 K for 3–6 W waste), battery in an insulated inner bay (≤ 0.25 W/K) with a thermally switched warm path and a thermostatic 1–3 W survival heater. 28 V bus peak ≤ 20 W if UHF and S-band do not transmit together, battery current ≤ 0.840 A, ≤ 0.0446 C on 527–550 Wh.
- **Option C, high-margin autonomous DTE-capable + PCM-buffered gondola:** 5 W RF S-band DTE, **12.50–20.00 W DC**, **7.50–15.00 W** waste heat, **31.91 bps** to a 70 m at 1.0 AU (3.73 bps on 34 m), alongside the UHF relay. Needs a dedicated PA plate of ≥ 0.1173 m² (25% PAE) or ≥ 0.0586 m² (40% PAE) to stay ≤ 45 °C, no simultaneous UHF + S-band TX, and a PCM / thermal buffer.
- **Two findings change how PR #77 reads.** (1) With the PR #77 assumption that the 3.6 W night dissipation reaches the battery node, a fixed passive conductance cannot both hold +5 °C at 60 km (needs ≤ 0.253–0.296 W/K) and keep the battery ≤ 45 °C at 55 km night (needs ≥ 0.239–0.263 W/K at 3.6 W shell dissipation, ≥ 0.253–0.319 W/K at 8.04 W). At ≤ 0.20 W/K the 55 km battery reaches **47.91–51.71 °C**. A passive Option A therefore holds the 0 °C charge floor at 60 km (**2.78–4.83 °C** at 0.30 W/K) but not +5 °C, and needs the battery-node heat measured. A thermal switch (Option B / C) removes the conflict. (2) A 1–3 W heater running through the full 73.20–76.35 h night adds **73.2–229.0 Wh**, taking a 527–550 Wh pack to **61.2–95.6% DoD**; heaters must be conductance-limited and thermostatic, or the night battery must grow.
- **50 km:** an insulated battery (2.67–4.00 kg) reaches 60 °C in **1.84–5.07 h**, longer than the 0.64–2.23 h lumped 10 kg gondola of PR #77, but still hours. Holding the battery at 60 °C leaks **4.52–6.28 W** through 0.25–0.30 W/K, so a PCM buffer is sized in Wh per hour of excursion.

## 1. Sources (same 11 primary sources as PR #77; all returned HTTP 200 again on 2026-12-18)

| Ref | Source | What was taken |
|-----|--------|----------------|
| [R1] | VIRA low-latitude table (mirror). https://dennou-k.gfd-dennou.org/library/dcrtm/related-data/Venus/VIRA1.txt | 50 km 350.5 K; 55 km 302.3 K, 0.5314 bar, 0.9207 kg/m³, g 8.71 m/s²; 60 km 262.8 K |
| [R2] | NASA NSSDC, Venus Fact Sheet. https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html | Earth–Venus distance 38.2–261.0 × 10⁶ km |
| [R3] | DSN 810-005, Module 101, Rev. H, 70-m subnet. https://deepspace.jpl.nasa.gov/dsndocs/810-005/101/101H.pdf | 70 m S-band gain 63.59 dBi; Top 16.90 K |
| [R4] | DSN 810-005, Module 104, Rev. Q, 34-m BWG subnet. https://deepspace.jpl.nasa.gov/dsndocs/810-005/104/104Q.pdf | 34 m S-band gain 56.87 dBi; Top 30.78 K |
| [R5] | DSN 810-005, Module 201, Rev. D. https://deepspace.jpl.nasa.gov/dsndocs/810-005/201/201D.pdf | Deep-space S-band downlink 2290–2300 MHz; not available at Madrid |
| [R6] | Sagdeev et al., Soviet Vega Balloon Experiment overview, NASA TM-88516. https://ntrs.nasa.gov/api/citations/19870009888/downloads/19870009888.pdf | VEGA balloon DTE 1667.9 MHz, ~4.5 W, 70 m / 64 m |
| [R7] | Urech et al., Venus Balloon Project Telemetry Processing, TDA 42-85. https://ntrs.nasa.gov/api/citations/19860018821/downloads/19860018821.pdf | VEGA 4 bit/s then 1 bit/s |
| [R8] | NASA Venus Flagship Mission Study, Final Report (2009). https://www.lpi.usra.edu/vexag/documents/reports/Venus-STDT-Report-0409.pdf | Table 4.46 balloon-to-orbiter S-band relay; balloon DTE carrier for Doppler / VLBI only; S-band atmospheric attenuation 0.00 dB |
| [R9] | NASA State-of-the-Art of Small Spacecraft Technology, NASA/TP-20250000142, Table 3-6. https://ntrs.nasa.gov/api/citations/20250000142/downloads/SOA%202025_Final.pdf | Li-ion charge 0 to 45 °C; discharge −20 to 60 °C |
| [R10] | EaglePicher LP33099 60 Ah aerospace cell datasheet. https://eaglepicher.com/sites/default/files/LP33099%2060Ah%20Space%20Cell%20%200325_0.pdf | Operating temperature −20 to 40 °C; 150 Wh/kg |
| [R11] | MarCO Telecommunications Subsystem Design, DESCANSO 18. https://descanso.jpl.nasa.gov/DPSummary/DESCANSO18_MarCO.pdf | Relay reference: ~4.57 W RF, 25.2–26.5 W DC in transmit |

Internal references: PR #77 audit (11ba67d); PR #66/#67 comms-link review and options (D3); PR #71/#72 power-budget audit and options (D5); PR #73/#76 envelope audit and options (D6); PR #74/#75 entry, descent, and inflation audit and options (D7). No new URL is cited.

## 2. Anchored inputs (PR #77 at 11ba67d)

**Link anchors.** DSN G/T: 34 m BWG S-band **41.99 dB/K**, 70 m S-band **51.31 dB/K**. Gondola LGA 1 dBi, losses 3.7 dB, required Eb/N0 6 dB. Relay terminals as in Flagship Table 4.46 (reproduced: C/N0 33.52, Eb/N0 6.09, margin 3.09 dB). UHF relay rows keep the Flagship S-band terminal gains (equal-gain comparison), as in PR #77.

**PA DC input and waste heat** (DC = RF / PAE; waste = DC − RF):

| RF output | PAE 40%: DC / waste | PAE 25%: DC / waste |
|----------:|--------------------:|--------------------:|
| 1 W | 2.50 / 1.50 W | 4.00 / 3.00 W |
| 2 W | 5.00 / 3.00 W | 8.00 / 6.00 W |
| 5 W | 12.50 / 7.50 W | 20.00 / 15.00 W |

**Thermal model.** Steady state Q = h·A·(Ts − Ta) + ε·σ·A·(Ts⁴ − Ta⁴), natural convection of CO₂ (Churchill–Chu, L = 0.3 m), ε = 0.85, as in PR #77. Strapped components sit at Ts + 0.5 K/W × Q, with Q the gondola total. TX-burst total = float-day average 8.04 − UHF average 0.80 + PA DC. Shell areas A = 0.25 / 0.5 / 0.75 m². Solar and IR cloud fluxes are not included.

**Battery node.** Insulated battery temperature = shell temperature + Qb / UA_b, where Qb is the heat delivered to the battery node and UA_b the battery-to-shell conductance. PR #77 sized the 60 km night with Qb = 3.6 W (night average). No cited source gives the share of dissipation that actually reaches the battery, so Qb is carried as a sensitivity (0.5 / 1.0 / 3.6 W). Gondola thermal mass uses 900 J/kgK as in PR #77; battery mass 2.67 kg (400 Wh) to 4.00 kg (600 Wh) at 150 Wh/kg [R10].

**Conductance conflict at Qb = 3.6 W.**

| Requirement | A 0.25 m² | A 0.5 m² | A 0.75 m² |
|---|---:|---:|---:|
| 60 km night: UA_b max to hold battery ≥ +5 °C | 0.296 W/K | 0.263 W/K | 0.253 W/K |
| 60 km night: UA_b max to hold battery ≥ 0 °C | 0.502 W/K | 0.414 W/K | 0.390 W/K |
| 55 km night (3.6 W shell): UA_b **min** to keep battery ≤ 45 °C | 0.263 W/K | 0.244 W/K | 0.239 W/K |
| 55 km float day (8.04 W shell): UA_b **min** to keep battery ≤ 45 °C | 0.319 W/K | 0.267 W/K | 0.253 W/K |

The 60 km +5 °C upper bound and the 55 km 45 °C lower bound leave only a narrow window, and none at all for the float-day case on A 0.25 m². This is why Options B and C use a thermally switched path instead of one fixed conductance.

## 3. Option A: minimum-mass / relay-only low-power UHF gondola

**RF.** 1–2 W RF at UHF 400 MHz, PAE 25–40%: **2.50–8.00 W DC**, **1.50–6.00 W** waste heat. The 8.0 W baseline UHF line covers the top of this range. Relay at 8 kbps:

| Gondola RF | 1,000 km Eb/N0 (margin) | 3,000 km | 10,000 km | 30,000 km |
|---:|---:|---:|---:|---:|
| 1 W | 31.44 dB (+25.44) | 21.90 dB (+15.90) | 11.44 dB (+5.44) | 1.90 dB (−4.10) |
| 2 W | 34.45 dB (+28.45) | 24.91 dB (+18.91) | 14.45 dB (+8.45) | 4.91 dB (−1.09) |

The hop closes inside ~10,000 km and carries 1.44 MB/day over 3 × 8 min contacts. TX energy is **1.00–3.20 Wh/day**, inside the 19.2 Wh/day baseline UHF day allocation. **No DTE link:** if the relay orbiter fails, the gondola has no direct-to-Earth survival or Doppler path.

**Thermal, 55 km.** PA and avionics strapped to the shell:

| TX burst | Total Q | Shell, A 0.25 / 0.5 / 0.75 m² | Strapped PA (R 0.5) |
|---|---:|---|---|
| 1 W RF, 40% (2.5 W DC) | 9.74 W | 34.59 / 32.01 / 31.11 °C | 39.46 / 36.88 / 35.98 °C |
| 1 W RF, 25% (4.0 W DC) | 11.24 W | 35.35 / 32.42 / 31.39 °C | 40.97 / 38.04 / 37.01 °C |
| 2 W RF, 40% (5.0 W DC) | 12.24 W | 35.86 / 32.69 / 31.57 °C | 41.98 / 38.81 / 37.69 °C |
| 2 W RF, 25% (8.0 W DC) | 15.24 W | 37.33 / 33.49 / 32.13 °C | **44.95 / 41.11 / 39.75 °C** |

The strapped PA stays ≤ 45 °C in every A case; the 0.25 m² shell at 8 W DC is within 0.05 K of the ceiling, so A needs either ≥ 0.5 m² shell area at 25% PAE or PAE ≥ 40% on the small shell.

**Battery box.** Passive insulation, UA_b ≤ 0.25–0.30 W/K, no heater:

| Case, Qb = 3.6 W | UA_b 0.25 W/K, A 0.25 / 0.5 / 0.75 m² | UA_b 0.30 W/K |
|---|---|---|
| 60 km night (shell −7.17 / −8.69 / −9.22 °C) | **7.23 / 5.71 / 5.18 °C** | 4.83 / 3.31 / 2.78 °C |
| 55 km night (shell 3.6 W) | 45.70 / 44.67 / 44.31 °C | 43.30 / 42.27 / 41.91 °C |
| 55 km float day (shell 8.04 W) | 48.11 / 45.94 / 45.18 °C | 45.71 / 43.54 / 42.78 °C |

- 60 km: +5 °C holds at 0.25 W/K only if Qb = 3.6 W. If Qb is 1.0 W, the 60 km battery falls to **−5.22 to −3.17 °C** at 0.25 W/K.
- 55 km: with Qb = 3.6 W the passively insulated battery reaches 44.31–45.70 °C at night and 45.18–48.11 °C on the float day, at or above the charge ceiling on the small shell. Short TX bursts barely move it: the battery time constant at 0.25–0.30 W/K is **2.23–4.00 h** (2.67–4.00 kg), so an 8 min contact passes only 3.3–5.8% of a shell temperature step.
- Practical A setting: UA_b ≈ 0.30 W/K with Qb = 3.6 W gives 60 km **2.78–4.83 °C** (above the 0 °C charge floor, below the +5 °C target) and 55 km night 41.91–43.30 °C. Charging at 60 km is then allowed above 0 °C but colder than the +5 °C target.

**50 km.** Ambient 77.35 °C. The lumped 10 kg gondola reaches 60 °C in **0.64–2.23 h** (PR #77). The insulated battery (2.67–4.00 kg, UA_b 0.25–0.30 W/K) reaches 60 °C in **1.84–5.07 h** and 45 °C in **0.79–2.20 h**, for gondola UA 1.0–3.5 W/K and Qb 0.5–3.6 W. A has no PCM, so a 50 km stay beyond a few hours is outside its envelope.

**Power bus.** TX DC ≤ 8.0 W: 0.286 A on 28 V; battery current 0.317–0.336 A through 90–85% DC-DC; 0.0222–0.0235 C on 400 Wh.

**Best for:** lowest mass and power, paired with D3 Option A/B (#67) and D5 Option A/B (#72), if loss of the relay is an acceptable mission loss and 50 km excursions are short.

## 4. Option B: recommended balanced dual-mode / thermally decoupled gondola

**RF.** Primary 2 W RF UHF, 8 kbps orbiter relay (Eb/N0 14.45 dB at 10,000 km, margin +8.45 dB), 5.00–8.00 W DC, 3.00–6.00 W waste. Survival S-band beacon / DTE, 1–2 W RF, 2.50–8.00 W DC, 1.50–6.00 W waste, used for health and Doppler if the relay drops:

| S-band RF | 34 m, 1.0 AU | 70 m, 1.0 AU | 70 m, 0.28 AU | 70 m, 1.72 AU | 0.05 MB health at 70 m, 1.0 AU |
|---:|---:|---:|---:|---:|---:|
| 1 W | 0.75 bps | **6.38 bps** | 81.40 bps | 2.16 bps | 17.41 h |
| 2 W | 1.49 bps | **12.76 bps** | 162.79 bps | 4.31 bps | 8.71 h |

At 1.0 AU the 1.40 MB science day would still take 243.8–487.5 h on a 70 m, so the beacon is housekeeping / Doppler only, consistent with the Flagship balloon DTE use [R8]. Deep-space S-band is not available at Madrid [R5].

**Split thermal architecture, 55 km.**

- **PA path.** The RF PA is strapped to the acid-resistant outer shell or a dedicated plate that rejects only the PA waste heat:

| PA waste | 0.05 m² plate | 0.10 m² plate | 0.20 m² plate | Min plate for rise < 10 K |
|---:|---|---|---|---:|
| 3.0 W | 37.22 °C (+8.07 K) | 33.43 °C (+4.28 K) | 31.39 °C (+2.24 K) | 0.0394 m² |
| 6.0 W | 44.14 °C (+14.99 K) | 37.22 °C (+8.07 K) | 33.43 °C (+4.28 K) | 0.0788 m² |

  A 0.10 m² plate keeps 3–6 W waste within **4.28–8.07 K** of the 29.15 °C ambient. If the PA is instead strapped to the gondola shell, the strapped PA is **39.75–44.95 °C** during the 8 W DC UHF burst (same as A).
- **Battery path.** The Li-ion pack sits in an insulated inner bay at UA_b ≤ 0.25 W/K for cold nights, with a thermally switched warm path (UA_b 1.0–2.0 W/K when warm) and a thermostatic 1–3 W survival heater.

| Battery state, Qb 3.6 W | A 0.25 m² | A 0.5 m² | A 0.75 m² |
|---|---:|---:|---:|
| 60 km night, insulated 0.25 W/K | 7.23 °C | 5.71 °C | 5.18 °C |
| 55 km night, switched 1.0 W/K | 34.90 °C | 33.87 °C | 33.51 °C |
| 55 km float day, switched 1.0 W/K | 37.31 °C | 35.14 °C | 34.38 °C |
| 55 km UHF TX burst (8 W DC), switched 1.0 W/K | 40.93 °C | 37.09 °C | 35.73 °C |
| 55 km UHF TX burst (8 W DC), insulated 0.25 W/K, steady state | 51.73 °C | 47.89 °C | 46.53 °C |

The switched path holds the battery at **33.51–40.93 °C** across 55 km night, day, and UHF burst, below the 45 °C charge ceiling, while the insulated cold state holds **5.18–7.23 °C** at 60 km. The last row shows why the switch matters: left insulated, the steady-state battery would exceed 45 °C during a sustained burst; the insulated battery's 2.23–4.00 h time constant limits the rise during 8 min contacts, but not during long DTE passes.

**Heater.** Heat needed at the battery node to hold +5 °C on a 60 km night:

| Shell dissipation | A 0.25 m² | A 0.5 m² | A 0.75 m² |
|---|---:|---:|---:|
| 3.6 W (night average), UA_b 0.20 / 0.25 W/K | 2.43 / 3.04 W | 2.74 / 3.42 W | 2.84 / 3.55 W |
| 2.51 W (night mode average), UA_b 0.20 / 0.25 W/K | 2.62 / 3.27 W | 2.83 / 3.54 W | 2.91 / 3.64 W |

If Qb = 3.6 W the heater is not needed; if Qb = 1.0 W the heater supplies **1.43–2.55 W**; if Qb = 0 it supplies 2.43–3.55 W, so 3 W covers UA_b 0.20 W/K but not every 0.25 W/K case. Energy caveat: a heater running for the whole 73.20–76.35 h night uses **73.2–229.0 Wh** at 1–3 W. Night energy at 3.6 W + heater:

| Night load | Night energy, 73.20 → 76.35 h | DoD on 527 Wh | DoD on 550 Wh | DoD on 600 Wh |
|---|---:|---:|---:|---:|
| 3.6 W (no heater) | 263.5 → 274.9 Wh | 50.0 → 52.2% | 47.9 → 50.0% | 43.9 → 45.8% |
| 4.6 W (+1 W) | 336.7 → 351.2 Wh | 63.9 → 66.6% | 61.2 → 63.9% | 56.1 → 58.5% |
| 5.6 W (+2 W) | 409.9 → 427.6 Wh | 77.8 → 81.1% | 74.5 → 77.7% | 68.3 → 71.3% |
| 6.6 W (+3 W) | 483.1 → 503.9 Wh | 91.7 → 95.6% | 87.8 → 91.6% | 80.5 → 84.0% |

The heater must therefore be thermostatic and used only when the gondola is near 60 km and Qb is low, and its duty must be booked in D5.

**50 km.** Insulated battery reaches 60 °C in 1.84–5.07 h. Optional PCM on the battery: holding it at 60 °C leaks **4.52–5.24 W** at 0.25 W/K and **5.43–6.28 W** at 0.30 W/K (surroundings 78.09–80.95 °C); holding 45 °C leaks 8.27–10.78 W. A 6 h hold at 60 °C needs **27.1–37.7 Wh** of buffer.

**Power bus, 28 V.**

| Peak load | Bus current | Battery current (90–85%) | C-rate, 527 Wh | C-rate, 550 Wh |
|---:|---:|---:|---:|---:|
| 8 W (UHF 2 W at 25%) | 0.286 A | 0.317–0.336 A | 0.0169–0.0179 | 0.0162–0.0171 |
| 16 W (UHF 2 W + S 2 W, both 25%, simultaneous) | 0.571 A | 0.635–0.672 A | 0.0337–0.0357 | 0.0323–0.0342 |
| 20 W (bound) | 0.714 A | 0.794–0.840 A | 0.0422–0.0446 | 0.0404–0.0428 |

Simultaneous UHF + S-band TX at 25% PAE raises the gondola total to 23.24 W and the strapped temperature to **45.18–52.73 °C**, above 45 °C. B therefore schedules the S-band beacon outside UHF contacts; the TX peak stays ≤ 8 W DC per transmitter, and the ≤ 15–20 W bound covers TX plus other simultaneous loads.

**Best for:** the baseline relay mission with a survival path if the orbiter is lost, and a battery that stays inside 0–45 °C at both ends of the 50–60 km band when the thermal switch works.

## 5. Option C: high-margin / autonomous DTE-capable + PCM-buffered gondola

**RF.** 5 W RF S-band DTE, **12.50–20.00 W DC**, **7.50–15.00 W** waste heat, plus the UHF relay.

| S-band 5 W | 0.28 AU | 0.70 AU | 1.00 AU | 1.72 AU | 0.05 MB health, 1.0 AU | 1.40 MB science day, 1.0 AU |
|---|---:|---:|---:|---:|---:|---:|
| 34 m | 47.55 bps | 7.61 bps | 3.73 bps | 1.26 bps | 29.80 h | 834.5 h |
| 70 m | 406.98 bps | 65.12 bps | **31.91 bps** | 10.79 bps | 3.48 h | 97.5 h |

C gives autonomy from the relay for housekeeping and Doppler, and returns about 0.1149 MB per hour of 70 m contact at 1.0 AU, but it is still not a science-return link.

**Thermal, 55 km.**

| TX case | Total Q | Strapped PA on shell, A 0.25 / 0.5 / 0.75 m² |
|---|---:|---|
| S-band 5 W, 40% (12.5 W DC) | 19.74 W | 49.35 / 44.53 / 42.81 °C |
| S-band 5 W, 25% (20.0 W DC) | 27.24 W | **56.53 / 50.16 / 47.87 °C** |
| UHF 2 W + S-band 5 W simultaneous, both 25% | 35.24 W | 64.03 / 56.10 / 53.23 °C |

Shell-strapped PA exceeds 45 °C in most C cases, so C puts the PA on a dedicated external plate:

| PA waste | 0.10 m² plate | 0.20 m² plate | 0.30 m² plate | Min plate for plate ≤ 45 °C | Min plate for rise < 10 K |
|---:|---|---|---|---:|---:|
| 7.5 W (40% PAE) | 39.02 °C (+9.87 K) | 34.40 °C (+5.25 K) | 32.76 °C (+3.61 K) | 0.0586 m² | 0.0985 m² |
| 15.0 W (25% PAE) | 47.36 °C (+18.21 K) | 39.02 °C (+9.87 K) | 35.99 °C (+6.84 K) | 0.1173 m² | 0.1970 m² |

The plate temperature is the rejection surface; the PA sits above it by its strap resistance. C also requires TX duty cycling and no simultaneous UHF + S-band TX. The battery uses the Option B switched insulated bay; with the warm path at 1.0 W/K it stays at 37.85–40.14 °C during a 20 W DC burst on A 0.5–0.75 m², but reaches 46.51 °C on A 0.25 m², so C needs ≥ 0.5 m² shell or a 2.0 W/K warm path (44.71 °C on A 0.25 m²).

**50–60 km survival.** C adds PCM / thermal mass on the battery bay. Buffer leak at 50 km with the battery held at 60 °C is 4.52–6.28 W through 0.25–0.30 W/K, i.e. **13.6–18.9 Wh for 3 h**, **27.1–37.7 Wh for 6 h**, and **54.3–75.4 Wh for 12 h**. No cited source gives a PCM latent heat, so PCM mass is not computed here; it is a test item.

**Energy and mass trade.** S-band DTE energy: 12.5–20.0 W DC uses **5.00–8.00 Wh** per 24 min, **12.5–20.0 Wh per hour**, and **100.0–160.0 Wh per 8 h**, against 275–300 Wh usable at 50% DoD on 550–600 Wh (#72). Long DTE passes must be duty-limited or booked against D5 dayside margin. Added hardware (S-band radio, PA plate, thermal switch, PCM) has no cited mass; against D6 (#76), the ≥30%-margin remainder leaves **17.18 kg** (D6 B) or **16.86 kg** (D6 C) above the 90 kg top of the gondola + avionics band, but **−19.80 kg** for D6 A.

**Best for:** missions that need a relay-independent gondola link and longer 50 km survival, at higher DC power, plate area, DTE energy, and thermal hardware mass.

## 6. Comparison

| | Baseline | **A: relay-only UHF, passive** | **B: dual-mode, split thermal** | **C: 5 W S-band DTE, PCM** |
|---|---|---|---|---|
| Gondola RF | UHF 8.0 W DC, RF power not stated | 1–2 W RF UHF | 2 W RF UHF + 1–2 W RF S-band beacon | 5 W RF S-band + UHF relay |
| PA DC / waste | 8.0 W line | 2.50–8.00 W / 1.50–6.00 W | UHF 5.00–8.00 W / 3.00–6.00 W; S 2.50–8.00 W / 1.50–6.00 W | 12.50–20.00 W / 7.50–15.00 W |
| Relay 8 kbps at 10,000 km | not budgeted | Eb/N0 11.44–14.45 dB | Eb/N0 14.45 dB | UHF as B |
| DTE, 70 m, 1.0 AU | DTE hybrid descope | none | 6.38–12.76 bps | 31.91 bps |
| Relay-loss survival | none stated | none | health / Doppler beacon | autonomous DTE housekeeping |
| 55 km PA in TX | — | strapped 39.75–44.95 °C | plate 0.10 m²: +4.28 to +8.07 K | plate ≥ 0.1173 m² for ≤ 45 °C |
| 60 km night battery | strapped −5.4 to −7.4 °C | 5.18–7.23 °C at 0.25 W/K if Qb 3.6 W; 2.78–4.83 °C at 0.30 W/K | insulated + heater, +5 °C target | insulated + heater, +5 °C target |
| 55 km battery | — | 41.91–45.70 °C night at Qb 3.6 W; conductance conflict | switched 33.51–40.93 °C | switched; needs ≥ 0.5 m² shell or 2.0 W/K path |
| 50 km battery to 60 °C | lumped 10 kg 0.64–2.23 h | insulated 1.84–5.07 h | insulated 1.84–5.07 h; optional PCM | PCM sized 27.1–37.7 Wh per 6 h at 60 °C |
| 28 V peak | entry 25 W (#77) | ≤ 8 W TX | ≤ 20 W bound; no simultaneous TX | 12.5–20 W S-band DC; no simultaneous TX |
| TX / DTE energy | 19.2 Wh/day UHF day allocation | 1.00–3.20 Wh/day | UHF 2.00–3.20 Wh/day + beacon 2.5–8.0 Wh per hour | 12.5–20.0 Wh per DTE hour |
| Main dependency | — | relay reliability; Qb measurement | thermal switch; heater duty vs D5 | D5 energy; D6 B/C lift margin; PCM test |

## 7. Cross-coupling: D8 to D3, D5, D6, and D7

| D8 option | D3 comms-link (#66/#67) | D5 power budget (#71/#72) | D6 envelope (#73/#76) | D7 entry / inflation (#74/#75) |
|---|---|---|---|---|
| **A** | Keeps relay primary; UHF hop 1.44 MB/day unchanged; pairs with D3 A/B; no DTE if relay lost | TX 1.00–3.20 Wh/day fits the 19.2 Wh/day UHF allocation; pairs with D5 A/B | No thermal hardware beyond insulation; D6 A is 19.80 kg short of ≥30% margin at the 90 kg top of the gondola + avionics band | 50 km inflation undershoot (#74) gives only hours of battery margin |
| **B** | Relay primary plus S-band survival DTE; D3 end-to-end volumes unchanged | Heater duty must be booked; continuous 1–3 W over the night breaks 50% DoD | Thermal switch, insulation, optional PCM add unquantified mass; D6 B leaves 17.18 kg above 90 kg | Same 50 km exposure; insulated battery buys 1.84–5.07 h |
| **C** | DTE housekeeping independent of relay; science still returns by relay | DTE 12.5–20.0 Wh per hour plus heater; needs D5 A/C dayside margin | Needs D6 B/C lift margin; D6 A is short by 19.80 kg at the top of the band | PCM extends 50 km survival; D7 B/C keep larger inflation-altitude margins |

## 8. Proposed baseline deltas (reference only; JSON and docs untouched)

| # | Field | Baseline | Option A | Option B | Option C |
|---|---|---|---|---|---|
| 1 | COM-1 architecture | relay and/or DTE hybrid TBD | relay only, no gondola DTE | relay primary + S-band survival DTE | relay + 5 W S-band DTE housekeeping |
| 2 | Gondola RF power / PAE | not stated | 1–2 W RF UHF, PAE ≥ 25% | 2 W RF UHF + 1–2 W RF S-band, PAE ≥ 25% | 5 W RF S-band, PAE ≥ 25%, duty-cycled |
| 3 | Relay slant-range limit | not stated | ~10,000 km at 8 kbps | ~10,000 km at 8 kbps | ~10,000 km at 8 kbps |
| 4 | PA thermal path | not stated | shell-strapped, ≥ 0.5 m² at 25% PAE | outer shell / plate ≥ 0.10 m² | dedicated plate ≥ 0.1173 m² |
| 5 | Battery thermal | not stated | insulated box ≤ 0.25–0.30 W/K; ≥ 0 °C at 60 km | insulated ≤ 0.25 W/K + thermal switch + 1–3 W thermostatic heater | as B + PCM buffer |
| 6 | THM-1 / PWR-4 | qualitative | charge 0–45 °C, discharge −20–60 °C | same, +5 °C charge target | same, +5 °C charge target |
| 7 | 50 km design case | not stated | not a design case; hours only | optional PCM | PCM buffer sized per excursion hour |
| 8 | Power bus | not stated | 28 V, TX ≤ 8 W DC | 28 V, peak ≤ 20 W, no simultaneous TX | 28 V, S-band TX 12.5–20 W DC, no simultaneous TX |

## 9. Recommendation (agent view, not a decision)

Option B resolves the PR #77 findings with the smallest change to the relay baseline: it keeps the UHF hop, adds a low-rate S-band survival path, and uses a thermal switch so the battery can be insulated for 60 km nights without overheating at 55 km. Option A is the lightest, but it has no link if the relay fails, and a fixed passive conductance cannot meet both the +5 °C cold target and the 45 °C warm ceiling if 3.6 W reaches the battery node. Option C adds relay independence and PCM survival at higher DC power, plate area, and energy. All options need the battery-node heat Qb and the heater duty measured, and every 50 km case remains a transient.

## 10. Self-audit checklist

- [x] §1 lists the same **11** primary sources as PR #77; all 11 URLs re-checked: HTTP 200 on 2026-12-18.
- [x] G/T, Flagship Table 4.46 reproduction, PA DC / waste, UHF relay Eb/N0, DTE rates, shell and strapped temperatures, 60 km conductance limits, and 50 km lumped times reproduce PR #77.
- [x] TX-burst totals use float-day average 8.04 − UHF average 0.80 + PA DC; strapped = shell + 0.5 K/W × total.
- [x] Battery node = shell + Qb / UA_b; Qb sensitivity stated because no source gives the battery-node heat share.
- [x] DTE rates shown to two decimals (6.38, 12.76, 31.91 bps); PR #77 rounds these to 6.4, 12.8, 31.9 bps.
- [x] No PCM latent heat or thermal-hardware mass is cited, so none is computed.
- [x] Range endpoints ordered low → high consistently.

## 11. Verification

- All arithmetic above was recomputed in Python from the PR #77 (11ba67d) constants, link-budget equations, and thermal model.
- cd site && pnpm run ci (validate:content, check:mass, check:power, typecheck, lint, build): see PR.
- Files changed: research/notes/2026-12-18-rf-avionics-thermal-v1-options.md only. No site/content/data/*.json, docs/, or protected path is touched.
