# RF telecom link budget and gondola avionics thermal / power interface audit

**Date:** 2026-12-18
**Reviewer:** Grok (agent). Independent architecture/engineering audit only; proposal only; the founder decides and merges.
**Scope:** the gondola-side RF link budget (direct-to-Earth and orbiter relay), PA efficiency and waste heat, and the gondola avionics thermal and power-bus interface. Baseline inputs: `site/content/data/comms-link.json` (v0.1), `site/content/data/power-budget.json` (v1.0), `site/content/data/sensor-suite.json` (v0.1), `docs/requirements-baseline-v0.9.md` (PWR-4, THM-1, COM-1 to COM-4), and `docs/conops-v0.9.md`, all on `main`.
**Cross-checks:** PR #66 / #67 (comms-link review and options), PR #71 / #72 (power-budget audit and options), PR #73 / #76 (envelope thermal environment, VIRA 55 km), PR #74 (inflation undershoot to ~50 km), PR #63 / #64 (sensor-suite loads).
**Status:** Audit note. **No baseline numbers changed** in this PR. No radio, PA, antenna, battery, or avionics vendor is selected; no flight heritage is claimed for AETHER; no NASA affiliation. The founder decides and merges.

Every number below was recomputed in Python from the baseline JSON, the prior review notes, and the published figures cited in §1. Shared constants are kept identical to the earlier notes: VIRA 55 km = 302.3 K (29.15 °C), 0.5314 bar, 0.9207 kg/m³; 50 km = 350.5 K (77.35 °C); 60 km = 262.8 K (−10.35 °C); mode averages 2.51 / 8.04 / 3.60 / 10.50 W; science share of float day 2.94 W (#64); UHF hop 1.44 MB/day (#66/#67); battery 400 Wh baseline, 527–550 Wh for a 50% DoD VEGA-speed night (#71/#72).

## 0. Executive summary

- **What was not yet audited.** #66/#67 audited the relay-to-Earth X-band leg and the UHF hop volume, but not the gondola transmitter itself: no gondola RF power, PA efficiency, gondola DTE link, or relay slant-range link budget exists in the baseline. No note has audited gondola thermal behavior (THM-1) or the power-bus peak interface.
- **Gondola DTE is a bits-per-second link.** With a 1 dBi gondola antenna, 1–5 W RF at S-band gives **0.7–3.7 bps** to a 34 m station and **6.4–31.9 bps** to a 70 m at 1.0 AU (required Eb/N0 6 dB). The 1.40 MB science day would take **834.5 h** (5 W, 34 m, 1.0 AU) or **97.5 h** (5 W, 70 m, 1.0 AU). This confirms the relay baseline (#66/#67) and matches VEGA heritage (1–4 bps, L-band, 70 m / 64 m).
- **Relay hop closes easily at short slant ranges.** Reproducing the Venus Flagship balloon-to-orbiter S-band design table (5 W, 2100 MHz, 30,000 km) gives C/N0 33.52 dB-Hz and Eb/N0 6.09 dB, identical to the published table. At 1,000–10,000 km the same terminals support the baseline UHF 4–16 kbps with margin; S-band relay at 8 kbps fails at 10,000 km with 1 W RF (Eb/N0 −3.73 dB).
- **Atmosphere at 55 km:** the Flagship balloon-to-orbiter S-band table carries **0.00 dB** atmospheric attenuation, and the study states X-band atmospheric losses are about **10 dB worse** than S-band; X-band also has **11.29 dB** more free-space loss. S-band / UHF is the right band class for the gondola hop.
- **PA waste heat:** 1–5 W RF at 25–40% PA efficiency draws **2.50–20.00 W DC** and leaves **1.50–15.00 W** of waste heat inside the gondola.
- **Thermal coupling:** at 55 km the gondola shell sits only **0.76–4.56 K** above ambient for 3.60–8.04 W, and strapped avionics stay at **33.0–37.8 °C** for 5.44 W. A 20 W DC TX burst (27.24 W gondola total) puts strapped avionics / PA at **47.9–56.5 °C**, above the 45 °C Li-ion charge ceiling and inside or above the 45–55 °C band. At 50 km ambient is already **77.35 °C**, above the 60 °C Li-ion discharge ceiling, and a 10 kg gondola reaches 60 °C in **0.64–2.23 h**. At 60 km night (−10.35 °C) a battery strapped to the shell sits at **−5.4 to −7.4 °C**, below the 0 °C charge floor; holding +5 °C (ΔT ≥ 15.35 K) needs the battery isolated to **≤ 0.25–0.30 W/K** from the shell at 3.6 W.
- **Power bus:** peak loads of 10.5–25 W on a 28 V bus draw **0.42–1.05 A**, **0.019–0.074 C** on 400–600 Wh. C-rate is not the constraint; peak simultaneity, converter efficiency, and TX burst energy (5.0–8.0 Wh/day) are small but unmodeled.

## 1. Sources (all returned HTTP 200 on 2026-12-18)

| Ref | Source | What was taken |
|-----|--------|----------------|
| [R1] | VIRA low-latitude table (mirror). https://dennou-k.gfd-dennou.org/library/dcrtm/related-data/Venus/VIRA1.txt | 50 km: 350.5 K, 1.0660 bar, 1.5940 kg/m³; 55 km: 302.3 K, 0.5314 bar, 0.9207 kg/m³, g 8.71 m/s²; 60 km: 262.8 K, 0.2357 bar, 0.4694 kg/m³ |
| [R2] | NASA NSSDC, Venus Fact Sheet. https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html | Earth–Venus distance 38.2–261.0 × 10⁶ km |
| [R3] | DSN 810-005, Module 101, Rev. H, 70-m subnet. https://deepspace.jpl.nasa.gov/dsndocs/810-005/101/101H.pdf | Table 2: 70 m receive gain L-band (1668 MHz) 61.04 dBi, S-band (2295 MHz) 63.59 dBi; Table 4: S-band Top 16.90 K (DSS-14 SPD, non-diplexed), 20.54 K diplexed; L-band Top 31.46 K |
| [R4] | DSN 810-005, Module 104, Rev. Q, 34-m BWG subnet. https://deepspace.jpl.nasa.gov/dsndocs/810-005/104/104Q.pdf | Table A-1: S-band receive vacuum gain 56.56–56.87 dBi; Table 9: S-band Top 30.78 K (DSS-24 non-diplexed), 22.3 K (DSS-26 non-diplexed) |
| [R5] | DSN 810-005, Module 201, Rev. D, Frequency and Channel Assignments. https://deepspace.jpl.nasa.gov/dsndocs/810-005/201/201D.pdf | Deep-space S-band downlink 2290–2300 MHz, channel center 2295 MHz; deep-space S-band not available at Madrid |
| [R6] | Sagdeev et al., An Overview of the Soviet Vega Balloon Experiment and Studies of the Atmosphere of Venus, NASA TM-88516. https://ntrs.nasa.gov/api/citations/19870009888/downloads/19870009888.pdf | Balloon DTE 1667.9 MHz, transmitter ~4.5 W, power toward Earth 2–4.5 W; 70 m (Evpatoriya, Ussuriysk) and 64 m antennas; international network |
| [R7] | Urech et al., The Venus Balloon Project Telemetry Processing, TDA Progress Report 42-85. https://ntrs.nasa.gov/api/citations/19860018821/downloads/19860018821.pdf | 4 bit/s then 1 bit/s, 900-bit frame |
| [R8] | NASA Venus Flagship Mission Study, Final Report (STDT, 2009). https://www.lpi.usra.edu/vexag/documents/reports/Venus-STDT-Report-0409.pdf | §3.2.2.1 relay vs DTE trades; §4.5.4.5 balloon S-band telecom, LGA, Table 4.46 balloon-to-orbiter relay link (5 W, 2100 MHz, 30,000 km, 500 bps, atmospheric attenuation 0.00 dB); "X-band atmospheric losses are approximately 10 dB worse"; balloon thermal §4.5.4.6 |
| [R9] | NASA State-of-the-Art of Small Spacecraft Technology, NASA/TP-20250000142, Table 3-6. https://ntrs.nasa.gov/api/citations/20250000142/downloads/SOA%202025_Final.pdf | Li-ion charge temperature 0 to 45 °C; discharge −20 to 60 °C |
| [R10] | EaglePicher LP33099 60 Ah aerospace cell datasheet. https://eaglepicher.com/sites/default/files/LP33099%2060Ah%20Space%20Cell%20%200325_0.pdf | Qualified for operation −20 to 60 °C; operating temperature −20 to 40 °C; 150 Wh/kg |
| [R11] | Kobayashi, Shihabi, Taylor, Mars Cube One Telecommunications Subsystem Design, DESCANSO 18. https://descanso.jpl.nasa.gov/DPSummary/DESCANSO18_MarCO.pdf | Iris ~4.57 W RF (36.6 dBm); telecom 25.2–26.5 W DC in transmit (relay reference) |

## 2. Baseline inputs and what earlier notes settled

| Item | Baseline value | Prior finding |
|------|----------------|---------------|
| Probe → relay hop | UHF, 8 kbps typical (4–16), 3 contacts/day × 8 min | 1.44 MB/day; caps close-range return (#66/#67) |
| Relay → Earth | X-band, 34 m class, 2 / 8 / 32 kbps | 8 kbps typical is a 70 m figure; 34 m ceilings ~0.69 / 0.16 MB/day typical / far (#66/#67) |
| VEGA heritage line | "VEGA balloon-to-orbiter UHF" | VEGA was DTE L-band 1667.9 MHz, 1–4 bps (#66) |
| Gondola comms load | UHF 8.0 W × 0.10 day, × 0.02 night; cruise RF 8.0 W × 0.02; beacon 5.0 W × 0.5 | UHF allocation already ~6× scheduled contact time (#71) |
| Battery | 400 Wh, 50% DoD | 527–550 Wh needed for 50% DoD on a 73–76 h night (#71); #72 options 550–600 Wh |
| Gondola thermal | THM-1 "instruments within cal range during float", PWR-4 "survive design cold/hot float cases" | Environment labels audited in #73; no gondola thermal model |

The baseline gives no gondola RF output power, PA efficiency, gondola antenna gain, relay slant range, or gondola thermal limits. Those are the gaps audited here.

## 3. Free-space path loss

FSPL (dB) = 20 log10(4 π d / λ). 0.28 AU = 41,887,404 km; 1.72 AU = 257,308,338 km. The model reproduces the Flagship Table 4.46 space loss of 188.43 dB at 2100 MHz and 30,000 km.

| Path | UHF 400 MHz | L 1667.9 MHz | S 2295 MHz | X 8415 MHz |
|------|------------:|-------------:|-----------:|-----------:|
| Inferior conjunction, 0.28 AU | 236.93 | 249.33 | 252.11 | 263.39 |
| 0.30 AU | 237.53 | 249.93 | 252.70 | 263.99 |
| 0.70 AU | 244.89 | 257.29 | 260.06 | 271.35 |
| 1.00 AU | 247.99 | 260.39 | 263.16 | 274.45 |
| 1.70 AU | 252.60 | 265.00 | 267.77 | 279.06 |
| Superior conjunction, 1.72 AU | 252.70 | 265.10 | 267.87 | 279.16 |
| Relay 1,000 km | 144.49 | 156.89 | 159.66 | 170.95 |
| Relay 3,000 km | 154.03 | 166.43 | 169.21 | 180.49 |
| Relay 10,000 km | 164.49 | 176.89 | 179.66 | 190.95 |
| Relay 30,000 km | 174.03 | 186.43 | 189.21 | 200.49 |

X-band has **11.29 dB** more FSPL than S-band, and S-band **15.17 dB** more than UHF, for equal antenna gains at both ends. Conjunction geometry adds a blackout independent of FSPL (baseline note).

## 4. Gondola direct-to-Earth link

Assumptions (stated, not a design): gondola LGA **1 dBi** and circuit loss **1.7 dB** as in the Flagship balloon DCT [R8], plus a **2.0 dB** allowance for pointing, atmosphere, and implementation (3.7 dB total). Required Eb/N0 **6 dB** = 3 dB threshold (Flagship Table 4.46, RS + rate-1/2) + 3 dB margin.

Ground G/T from DSN 810-005 [R3, R4]:
- 34 m BWG S-band, DSS-24 non-diplexed: 56.87 − 10 log10(30.78) = **41.99 dB/K** (DSS-26: 43.08 dB/K).
- 70 m S-band, DSS-14 SPD non-diplexed: 63.59 − 10 log10(16.90) = **51.31 dB/K** (diplexed 50.46).
- 70 m L-band: 61.04 − 10 log10(31.46) = **46.06 dB/K**.
- The 70 m advantage at S-band is **9.32 dB**. Deep-space S-band downlink is not available at Madrid [R5], which limits 70 m S-band scheduling.

| Gondola RF | Station | 0.28 AU C/N0 / bps | 0.70 AU | 1.00 AU | 1.72 AU |
|-----------:|---------|--------------------|---------|---------|---------|
| 1 W | 34 m | 15.78 / 9.5 | 7.82 / 1.5 | 4.73 / 0.7 | 0.01 / 0.3 |
| 1 W | 70 m | 25.11 / 81.4 | 17.15 / 13.0 | 14.05 / 6.4 | 9.34 / 2.2 |
| 2 W | 34 m | 18.79 / 19.0 | 10.83 / 3.0 | 7.74 / 1.5 | 3.03 / 0.5 |
| 2 W | 70 m | 28.12 / 162.8 | 20.16 / 26.0 | 17.06 / 12.8 | 12.35 / 4.3 |
| 5 W | 34 m | 22.77 / 47.6 | 14.81 / 7.6 | 11.72 / 3.7 | 7.00 / 1.3 |
| 5 W | 70 m | 32.10 / 407.0 | 24.14 / 65.1 | 21.04 / 31.9 | 16.33 / 10.8 |

- At 1.0 AU, 1–5 W RF gives **0.7–3.7 bps** on 34 m and **6.4–31.9 bps** on 70 m. Even 8 h/day of contact at 5 W to a 70 m returns only **0.115 MB/day** at 1.0 AU.
- Time to return the 1.40 MB science day at 5 W: **7.6 h** (70 m, 0.28 AU), **97.5 h** (70 m, 1.0 AU), **288.5 h** (70 m, 1.72 AU), **834.5 h** (34 m, 1.0 AU).
- VEGA check: 4.5 W at 1667.9 MHz to a 70 m L-band station gives C/N0 **29.16 / 21.20 / 18.10 / 13.39 dB-Hz** at 0.28 / 0.70 / 1.00 / 1.72 AU, so Eb/N0 at 4 bps is **23.14 / 15.18 / 12.08 / 7.37 dB**. The VEGA 1–4 bps rate [R6, R7] is consistent with this link, including the drop to 1 bps as geometry worsened.
- Conclusion: a DTE-only gondola is a housekeeping / Doppler link, not a science-return link, unless the gondola carries a directional antenna and higher RF power. The Flagship study reached the same conclusion and kept the balloon DTE carrier for Doppler / VLBI only [R8].

## 5. Orbiter-relay link

Anchor: Flagship Table 4.46, balloon-to-orbiter S-band relay link [R8]: balloon 36.99 dBm (5 W), circuit −1.7 dB, LGA 1 dBi, atmospheric attenuation 0.00 dB ("balloon will not see any"), space loss −188.43 dB at 30,000 km, orbiter 0.7 m HGA 21.15 dBi, circuit −2.3 dB, pointing −3.15 dB, Tsys 730.63 K, 500 bps, threshold Eb/N0 3 dB, margin 3.09 dB. The model reproduces C/N0 **33.52**, Pd/N0 **33.08**, Eb/N0 **6.09**, margin **3.09** dB exactly.

| Band, gondola RF | 1,000 km C/N0 / kbps | 3,000 km | 10,000 km | 30,000 km |
|------------------|----------------------|----------|-----------|-----------|
| UHF 400 MHz, 1 W | 70.47 / 2,801.59 | 60.93 / 311.29 | 50.47 / 28.02 | 40.93 / 3.11 |
| UHF 400 MHz, 5 W | 77.46 / 14,007.94 | 67.92 / 1,556.44 | 57.46 / 140.08 | 47.92 / 15.56 |
| S 2295 MHz, 1 W | 55.30 / 85.11 | 45.76 / 9.46 | 35.30 / 0.85 | 25.76 / 0.09 |
| S 2295 MHz, 5 W | 62.29 / 425.53 | 52.75 / 47.28 | 42.29 / 4.26 | 32.75 / 0.47 |

Rates are at required Eb/N0 6 dB. The UHF rows keep the Flagship S-band terminal gains, so they are an equal-gain comparison; a real UHF proximity antenna will differ.

- Baseline UHF 8 kbps, Eb/N0: 1 W RF gives **31.44 dB** at 1,000 km, **11.44 dB** at 10,000 km, **1.90 dB** at 30,000 km; 2 W gives 34.45 / 14.45 / 4.91 dB. The baseline 4–16 kbps UHF hop closes inside ~10,000 km at 1–2 W RF.
- S-band relay at 8 kbps: 1 W gives **−3.73 dB** at 10,000 km; 5 W gives **3.26 dB** at 10,000 km and **−6.28 dB** at 30,000 km. The Flagship S-band design used 500 bps at up to 30,000 km.
- Volume: Flagship planned 500 bps for 41,000 s over 30 days = **2.5625 MB**, a **1.58%** duty cycle. The baseline UHF schedule gives 1.44 MB/day, consistent with #66/#67.

## 6. Atmosphere at 55 km and band choice

- The Flagship balloon floats in the same cloud layer and its S-band balloon-to-orbiter table carries atmospheric attenuation **0.00 dB** [R8]. The baseline statement "atmosphere at 55 km is radio-transparent at UHF" is consistent with that.
- The same study states that atmospheric attenuation makes X- or Ka-band unusable for in situ links and that S-band must be used, and that "X-band atmospheric losses are approximately 10 dB worse" than S-band [R8]. That statement is made for the in situ relay links, including the lander path; the balloon-only figure at 55 km is not tabulated separately.
- Combined with the **11.29 dB** FSPL penalty, an X-band gondola hop would lose roughly 11 dB from spreading plus any atmospheric term, for no benefit at relay ranges. S-band (Flagship balloon) or UHF (baseline hop) is the appropriate class. No primary source checked here gives a numeric 55 km CO₂ / H₂SO₄ attenuation at X-band, so no such number is claimed.

## 7. PA efficiency, DC draw, and waste heat

| RF output | PAE 40%: DC / waste | PAE 25%: DC / waste |
|----------:|--------------------:|--------------------:|
| 1 W | 2.50 / 1.50 W | 4.00 / 3.00 W |
| 2 W | 5.00 / 3.00 W | 8.00 / 6.00 W |
| 5 W | 12.50 / 7.50 W | 20.00 / 15.00 W |

- Range: **2.50–20.00 W DC** input and **1.50–15.00 W** waste heat in the gondola during transmit.
- The baseline UHF line is **8.0 W** DC. It fits a ~2–3 W RF transmitter at 25–40% PAE plus receiver and baseband, but the split is not stated. A 5 W RF DTE or relay transmitter at 25% PAE (20 W DC) would exceed the 8 W line by 12 W during bursts.
- For scale, MarCO telecom drew 25.2–26.5 W DC in transmit for ~4.57 W RF [R11]; that is the relay spacecraft, not the gondola.

## 8. Gondola thermal model

Steady state: Q = h·A·(Ts − Ta) + ε·σ·A·(Ts⁴ − Ta⁴), which is the requested form Ts = Ta + Q / ((h + 4·ε·σ·T³)·A) with the radiation term kept exact. External convection is natural convection of CO₂ on a vertical plate (Churchill–Chu, L = 0.3 m), with CO₂ viscosity from Sutherland's law, Pr 0.765, and VIRA gravity 8.71 m/s²; ε = 0.85. Internal electronics sit above the shell by Q × R, with R = 0.5 K/W for a strapped mounting and R = 1.0 K/W for a weaker path. Solar and IR cloud fluxes are not included, so these are dissipation-only rises.

Heat-transfer coefficients at ΔT ≈ 5 K: 55 km h_conv **1.65**, h_rad **5.33** W/m²K; 50 km **2.35** / **8.30**; 60 km **1.09** / **3.50**. Radiation dominates at all three altitudes.

Dissipation cases from `power-budget.json`: night average 3.60 W; science + avionics 2.94 + 2.5 = 5.44 W; float-day average 8.04 W; entry + inflate average 10.5 W; TX burst = float-day average − UHF average 0.80 + PA DC 12.50 = **19.74 W**, or + PA DC 20.00 = **27.24 W**; all float-day loads on = 35.3 W.

### 8.1 55 km (ambient 29.15 °C)

| Case | Q (W) | Shell, A 0.25 / 0.5 / 0.75 m² (°C) | Strapped (R 0.5), A 0.25 / 0.5 / 0.75 m² (°C) | R 1.0, A 0.25 / 0.5 / 0.75 m² (°C) |
|------|------:|-----------------------------------|----------------------------------------------|-----------------------------------|
| Night average | 3.60 | 31.30 / 30.27 / 29.91 | 33.10 / 32.07 / 31.71 | 34.90 / 33.87 / 33.51 |
| Science + avionics | 5.44 | 32.32 / 30.80 / 30.28 | 35.04 / 33.52 / 33.00 | 37.76 / 36.24 / 35.72 |
| Float-day average | 8.04 | 33.71 / 31.54 / 30.78 | 37.73 / 35.56 / 34.80 | 41.75 / 39.58 / 38.82 |
| Entry + inflate average | 10.50 | 34.98 / 32.22 / 31.25 | 40.23 / 37.47 / 36.50 | 45.48 / 42.72 / 41.75 |
| TX burst, 12.5 W DC | 19.74 | 39.48 / 34.66 / 32.94 | 49.35 / 44.53 / 42.81 | 59.22 / 54.40 / 52.68 |
| TX burst, 20 W DC | 27.24 | 42.91 / 36.54 / 34.25 | 56.53 / 50.16 / 47.87 | 70.15 / 63.78 / 61.49 |
| All float-day loads on | 35.30 | 46.43 / 38.50 / 35.62 | 64.08 / 56.15 / 53.27 | 81.73 / 73.80 / 70.92 |

- Science at 5.44 W: strapped avionics **33.0–35.0 °C**; with R 1.0, **35.7–37.8 °C**. Passive rejection keeps avionics in the ~35–45 °C band.
- TX burst at 20 W DC (27.24 W total): strapped **47.9–56.5 °C**, above the 45 °C Li-ion charge ceiling [R9]; with a weaker path **61.5–70.2 °C**, above the 60 °C discharge ceiling. The PA and battery need a thermal strap to the shell, a larger radiating area, or burst duty cycling.
- TX burst at 12.5 W DC (19.74 W total): strapped **42.8–49.4 °C**, marginal against 45 °C for the small shell.

### 8.2 50 km (ambient 77.35 °C)

| Case | Q (W) | Shell, A 0.25 / 0.5 / 0.75 m² (°C) | Strapped, A 0.25 / 0.5 / 0.75 m² (°C) |
|------|------:|-----------------------------------|--------------------------------------|
| Night average | 3.60 | 78.79 / 78.09 / 77.85 | 80.59 / 79.89 / 79.65 |
| Float-day average | 8.04 | 80.43 / 78.95 / 78.44 | 84.45 / 82.97 / 82.46 |
| TX burst, 20 W DC | 27.24 | 86.84 / 82.38 / 80.80 | 100.46 / 96.00 / 94.42 |

- Ambient alone is **17.35 K** above the 60 °C Li-ion discharge ceiling [R9] and **37.35 K** above the 40 °C operating temperature on the aerospace cell datasheet [R10]. No passive rejection to ambient can bring the battery below ambient.
- A 50 km excursion can occur during an inflation undershoot (VEGA fell to ~50 km while inflating, #74) or a downdraft. Transient response from 35 °C toward 77.35 °C, time to reach 60 °C (no internal dissipation):

| Gondola thermal mass | UA 1.0 W/K | UA 2.0 W/K | UA 3.5 W/K |
|---------------------:|-----------:|-----------:|-----------:|
| 5 kg | 1.12 h | 0.56 h | 0.32 h |
| 10 kg | 2.23 h | 1.12 h | 0.64 h |
| 20 kg | 4.46 h | 2.23 h | 1.27 h |

- Insulation and thermal mass only buy **0.3–4.5 h**. A sustained stay near 50 km needs a phase-change buffer sized for the excursion duration, or cells qualified above 77 °C.

### 8.3 60 km night (ambient −10.35 °C)

| Case | Q (W) | Shell, A 0.25 / 0.5 / 0.75 m² (°C) | Strapped, A 0.25 / 0.5 / 0.75 m² (°C) |
|------|------:|-----------------------------------|--------------------------------------|
| Night average | 3.60 | −7.17 / −8.69 / −9.22 | −5.37 / −6.89 / −7.42 |

- A battery strapped to the shell sits near **−5.4 to −7.4 °C**, below the **0 °C** Li-ion charge floor [R9]. Charging is blocked at the cold end of the 50–60 km band unless the battery is kept warmer.
- Holding the battery at **+5 °C** needs ΔT ≥ **15.35 K** above ambient (10.35 K to reach 0 °C). With 3.6 W of internal dissipation delivered to the battery node, the battery-to-shell conductance must be ≤ **0.296 / 0.263 / 0.253 W/K** (A 0.25 / 0.5 / 0.75 m²); at 3.0 W, ≤ 0.237 / 0.215 / 0.208 W/K; at 6.0 W, ≤ 0.586 / 0.474 / 0.444 W/K.
- At a battery-to-shell conductance of 0.20 W/K and 3.6 W, the battery sits at **10.83 / 9.31 / 8.78 °C**; at 0.25 W/K, **7.23 / 5.71 / 5.18 °C**.
- Heating the whole shell to +5 °C would take **20.41 / 40.81 / 61.22 W**, far above the night budget. Battery isolation, not whole-gondola heating, is the practical route. The baseline night heater line (4.0 W × 0.25 = 1.0 W average) is not sized against this case.

## 9. Power-bus, battery C-rate, and peak loads

Assumed 28 V nominal bus (not in the baseline). DC-DC efficiency 85–90%. Peak cases: entry + inflate average 10.5 W; entry peak if sequencer 5 W + actuator 15 W + beacon 5 W overlap = **25 W**; TX burst DC 12.5–20 W.

| Load | Battery power (90–85%) | Current at 28 V | C-rate, 400 Wh | C-rate, 527 Wh | C-rate, 550 Wh | C-rate, 600 Wh |
|-----:|-----------------------:|----------------:|---------------:|---------------:|---------------:|---------------:|
| 10.5 W | 11.67–12.35 W | 0.417–0.441 A | 0.0292–0.0309 | 0.0221–0.0234 | 0.0212–0.0225 | 0.0194–0.0206 |
| 15 W | 16.67–17.65 W | 0.595–0.630 A | 0.0417–0.0441 | 0.0316–0.0335 | 0.0303–0.0321 | 0.0278–0.0294 |
| 20 W | 22.22–23.53 W | 0.794–0.840 A | 0.0556–0.0588 | 0.0422–0.0446 | 0.0404–0.0428 | 0.0370–0.0392 |
| 25 W | 27.78–29.41 W | 0.992–1.050 A | 0.0694–0.0735 | 0.0527–0.0558 | 0.0505–0.0535 | 0.0463–0.0490 |

- Peak C-rates stay below **0.074 C**, so C-rate and voltage droop are not sizing constraints for 400–600 Wh packs. Cold or hot cell impedance could raise droop; not modeled.
- Energy: a 20 W DC TX for 24 min/day uses **8.0 Wh/day**; 12.5 W DC uses **5.0 Wh/day**. The baseline UHF allocation is 8 W × 0.10 × 24 h = **19.2 Wh/day** by day, so TX burst energy fits inside it unless RF power or contact time grows.
- Unmodeled peaks: actuator / pyro peak current (the 15 W line is "averaged"), simultaneous TX + science + actuator operation, and converter inrush.

## 10. D8 founder decisions

1. **RF architecture (COM-1):** confirm relay as primary and DTE as a housekeeping / Doppler descope. Gondola DTE at 1–5 W with an LGA gives only 0.7–3.7 bps (34 m) or 6.4–31.9 bps (70 m) at 1.0 AU.
2. **Gondola hop band:** keep UHF (baseline) or S-band (Flagship balloon); do not baseline X-band for the gondola hop (11.29 dB FSPL penalty plus higher atmospheric loss).
3. **Gondola RF power and PA efficiency:** set gondola RF output (1–5 W class) and a minimum PAE, and state whether the 8.0 W UHF line includes a 5 W RF transmitter (20 W DC at 25% PAE).
4. **Relay slant-range limit:** set the maximum relay range for the baseline 4–16 kbps UHF hop (closes inside ~10,000 km at 1–2 W RF with Flagship-like terminals).
5. **PA / avionics thermal path:** require thermal strapping of the PA and battery to the gondola shell, a minimum radiating area, or TX burst duty limits, so TX bursts stay below the battery charge ceiling (45 °C).
6. **Hot excursion (50 km):** decide whether 50 km is a design case (inflation undershoot, #74). If so, add a phase-change or thermal-mass buffer sized for the excursion time, since insulation alone buys 0.3–4.5 h.
7. **Cold night (60 km):** set a battery charge-temperature floor (≥ 0 °C, target +5 °C) and require battery isolation ≤ ~0.25 W/K from the shell, or restrict charging to warmer parts of the float.
8. **Battery temperature qualification:** adopt cell limits (Li-ion charge 0–45 °C, discharge −20–60 °C [R9]) as THM-1 / PWR-4 numeric criteria.
9. **Power bus:** record bus voltage, DC-DC efficiency, and peak simultaneous loads (entry 25 W peak, TX burst 12.5–20 W DC) in the power budget.

## 11. Proposed baseline deltas (reference only; not applied)

| # | File / field | Baseline | Proposed (reference only) | Why |
|---|--------------|----------|---------------------------|-----|
| 1 | `comms-link.json` architecture | Relay baseline; DTE hybrid descope | Add "gondola DTE: LGA, 1–5 W RF, ~1–30 bps at 1.0 AU; housekeeping / Doppler only" | §4 |
| 2 | `comms-link.json` `probe_to_relay` | UHF 4–16 kbps | Add gondola RF power, relay slant-range limit (~10,000 km), band rationale (S / UHF, not X) | §5, §6 |
| 3 | `comms-link.json` `probe_to_relay.heritage` | "VEGA balloon-to-orbiter UHF" | Use #66 wording; add Flagship balloon S-band relay (5 W, 500 bps) as relay reference | §5 |
| 4 | `power-budget.json` UHF lines | 8.0 W × duty | State RF output and PAE; add TX burst DC 12.5–20 W if 5 W RF | §7 |
| 5 | `power-budget.json` thermal lines | heaters 2–5 W, duty-cycled | Size against 60 km night battery floor and 50 km hot excursion | §8.2, §8.3 |
| 6 | Requirements THM-1 / PWR-4 | Qualitative | Numeric battery limits: charge 0–45 °C, discharge −20–60 °C | §8, [R9] |
| 7 | Requirements COM-4 | Daily volume TBD | Use #67 end-to-end values (1.44 / 0.69 / 0.16 MB/day on 34 m) | #66/#67 |

## 12. Verification

- All arithmetic above was recomputed in Python from the baseline JSON, the prior review notes, and the cited figures. The model reproduces the Flagship Table 4.46 link (space loss 188.43 dB, C/N0 33.52, Eb/N0 6.09, margin 3.09 dB).
- All 11 source URLs in §1 returned HTTP 200 on 2026-12-18.
- `cd site && pnpm run ci`: all six gates exit 0 (see PR).
- This PR adds only `research/notes/2026-12-18-rf-avionics-thermal-interface-audit.md`. No `site/content/data/*.json`, `docs/`, or protected path is changed.
