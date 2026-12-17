# Comms-link v1: corrective baseline options (A / B / C)

**Date:** 2026-12-17
**Author:** Grok (agent). Proposal only; the founder picks, and the founder merges.
**Builds on:** the comms-link v0 review in PR #66 (\`research/notes/2026-12-17-comms-link-review.md\`, branch \`grok/comms-link-review\`).
**Scope:** decision options for \`site/content/data/comms-link.json\` (v0.1, 2026-11-16) and \`docs/comms-link-v0.md\` on \`main\`.
**Status:** Options note. **No baseline JSON or doc changed in this PR.** This file is deliberately the only change, so it cannot conflict with PR #66, which edits \`docs/comms-link-v0.md\`. Not a closed link budget. No ground network, partner, or hardware is selected or claimed. No NASA affiliation.

## 1. Sources (accessed 2026-12-17)

| Ref | Source | What was checked |
|-----|--------|------------------|
| [C1] | Kobayashi, Shihabi, Taylor, *Mars Cube One Telecommunications Subsystem Design*, DESCANSO Design and Performance Summary Series, Article 18, JPL, Sept 2021. https://descanso.jpl.nasa.gov/DPSummary/DESCANSO18_MarCO.pdf | Table 5-4 (p. 58–59): HGA 29.2 dB, 36.6 dBm RF, 1.07 AU (160 × 10⁶ km); HGA → 34 m at 1000 bps with 4.3 dB above the 3 dB threshold; HGA → 70 m at 8000 bps with 2.4 dB above threshold; 34 m gain 68.3 dBi, 70 m 74.3 dBi. Table 3-9: telecom 2,591 g, HGA + feed 998 g. Table 3-10: Tx-only 25.2–26.5 W, bent-pipe 27.4–29.0 W. §3.1.5.3: HGA "three times the largest side of a 6 U CubeSat". p. 25: 16 kbps "when pointing geometries and link conditions permitted". §1: "6U CubeSat with a total wet mass of approximately 14 kg". Rate table: 16 kbps flown with turbo-1/3. |
| [C2] | Sagdeev et al., *An Overview of the Soviet Vega Balloon Experiment…*, NASA TM-88516, May 1986. https://ntrs.nasa.gov/api/citations/19870009888/downloads/19870009888.pdf | "instead of the broadcast relay, a direct transmission of all telemetry data to the Earth was established"; carrier 1667.9 MHz; 4 bit/s for 840 bits then 1 bit/s for 60 bits; received by 70 m antennas at Evpatoriya and Ussuriysk and 64 m antennas at Goldstone, Madrid and Canberra; power toward Earth 2–4.5 W. |
| [C3] | Urech et al., "The Venus Balloon Project Telemetry Processing," *TDA Progress Report 42-85*. https://ntrs.nasa.gov/api/citations/19860018821/downloads/19860018821.pdf | 1.67 GHz; 4 bits/sec for 210 s, 1 bit/sec for 60 s; 900-bit frame. |
| [C4] | DSN 810-005 Module 101, Rev. H, 70-m subnet, released 2025-03-06. https://deepspace.jpl.nasa.gov/dsndocs/810-005/101/101H.pdf | 70 m X-band (8420 MHz) receive gain 74.19–74.66 dBi. |
| [C5] | DSN 810-005 Module 104, Rev. Q, 34-m BWG, released 2026-07-29. https://deepspace.jpl.nasa.gov/dsndocs/810-005/104/104Q.pdf | 34 m BWG X-band receive gain 68.16–68.24 dBi by mode. |
| [C6] | NASA NSSDC, *Venus Fact Sheet*, updated 2024-01-11. https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html | Earth–Venus distance 38.2–261.0 × 10⁶ km = 0.255–1.745 AU. |

## 2. Method and recomputation

- Daily volume: \`MB/day = rate_kbps × minutes × 60 / 8 / 1000\` (decimal MB), as in the JSON.
- Rate ceiling: scale the [C1] Table 5-4 reference case by \`(1.07 AU / d)²\`, and convert margin above the 3 dB threshold into rate (turbo-1/6 assumed). Ceilings above 8 kbps are slightly optimistic because 16 kbps flew with turbo-1/3 [C1].
- End-to-end return = min(Earth leg, UHF hop). UHF hop at typical values: 8 kbps × 3 contacts × 8 min = **1.44 MB/day**.
- Every figure below was recomputed in Python (\`/workspace/nephelis-comms-v1/calc.txt\` on the agent box).

**Rate ceilings from [C1] Table 5-4, MarCO 29.2 dB HGA:**

| Geometry | AU | 34 m ceiling, kbps | 70 m ceiling, kbps | JSON rate, kbps |
|----------|---:|-------------------:|-------------------:|----------------:|
| Close | 0.3 | 34.2 | 177 | 32 |
| Typical | 1.0 | 3.08 | 15.9 | 8 |
| Far | 1.7 | 1.07 | 5.5 | 2 |

**Reconciliation with PR #66.** PR #66 gives 33.7 / 3.0 / 1.05 kbps on 34 m and 10.1 / 0.68 / 0.16 MB/day. Scaling directly from the tabulated 1.07 AU reference gives 34.2 / 3.08 / 1.07 kbps and 10.27 / 0.69 / 0.16 MB/day, about 0.1 dB higher. The 70 m figures agree (177 / 15.9 / 5.5 kbps). The difference does not change any option or ranking below. This note uses the direct scaling and shows PR #66's value in brackets where they differ.

## 3. Option A: 34 m ground station + 6U MarCO-class relay, keep the JSON pass times

Keeps the ground segment the JSON names ("34 m class") and the JSON passes (40 / 30 / 20 min). Moves the relay to the flown MarCO class: **6U, ~14 kg wet**, telecom subsystem 2.59 kg including the 998 g HGA, telecom **25.2–26.5 W DC** in transmit [C1]. The baseline relay is **3U, 4–6 kg**.

| Geometry | Pass, min | Earth leg, 34 m ceiling, MB/day | UHF hop, MB/day | **End-to-end, MB/day** | JSON, MB/day | Bottleneck |
|----------|----------:|--------------------------------:|----------------:|-----------------------:|-------------:|------------|
| Close | 40 | 10.27 [10.1] | 1.44 | **1.44** | 9.6 | UHF hop |
| Typical | 30 | 0.69 [0.68] | 1.44 | **0.69** | 1.8 | Earth leg |
| Far | 20 | 0.16 | 1.44 | **0.16** | 0.3 | Earth leg |

- Typical return falls to about **38%** of the JSON's 1.8 MB/day; far to about **53%** of 0.3.
- Close range is capped by the UHF hop at 1.44 MB/day, 6.7× below 9.6. Even if the Earth link is limited to MarCO's top flown rate of 16 kbps, the Earth leg still carries 4.8 MB in 40 min, above the UHF cap.
- The 1.40 MB science day (health 0.05 + met 0.15 + chemistry 1.2) needs ~61 min of 34 m downlink at 1.0 AU, about twice the 30 min pass.
- Mass/power impact: relay grows from 3U / 4–6 kg to 6U / ~14 kg, roughly 2.3–3.5× the baseline mass. The relay's own power budget is not in the repo; 25–27 W DC in transmit is the MarCO reference, not a Nephelis design.

## 4. Option B: keep ~1.8 MB/day typical, by ground aperture or by pass time

Two routes keep the typical Earth leg at or above 1.8 MB/day. **Neither preserves 1.8 MB/day end-to-end unless the UHF hop also rises**, because the typical UHF hop carries 1.44 MB/day.

| Route | What changes | Earth leg, typical, MB/day | End-to-end with UHF unchanged | End-to-end with UHF ≥ 1.8 MB/day |
|-------|--------------|---------------------------:|------------------------------:|---------------------------------:|
| B1: 70 m-class aperture + 6U relay, JSON passes | Ground segment becomes 70 m class (~7.0 dB Pt/N0 (G/T) advantage over 34 m, a ~5× rate factor; antenna gain alone is 6.0 dB, 74.3 vs 68.3 dBi, and the 70 m also has lower system noise temperature; [C1] Table 5-4, [C4], [C5]) | 3.58 | **1.44** | 1.80 |
| B2: 34 m + 6U relay, longer typical pass | Typical pass 30 → **~78 min/day** [PR #66: ~79] | 1.80 | **1.44** | 1.80 |

Full end-to-end picture for each route:

| Geometry | B1 Earth, 70 m, MB/day | B1 end-to-end, UHF 1.44 | B2 Earth, 34 m, MB/day | B2 end-to-end, UHF 1.44 |
|----------|-----------------------:|------------------------:|-----------------------:|------------------------:|
| Close | 53.1 (40 min) | 1.44 | 10.27 (40 min) | 1.44 |
| Typical | 3.58 (30 min) | 1.44 | 1.80 (~78 min) | 1.44 |
| Far | 0.83 (20 min) | 0.83 | 0.16 (20 min) | 0.16 |

Far range on B2 would need ~38 min/day on 34 m to keep 0.3 MB/day.

**UHF hop changes needed (hop volume = rate × total contact minutes):**

| Target | kbps × min needed | At 8 kbps | At 16 kbps (top of JSON UHF range) | Rate needed over the current 24 min/day |
|--------|------------------:|----------:|-----------------------------------:|----------------------------------------:|
| Current typical | 192 | 24 min/day | 12 min/day | 8 kbps |
| 1.8 MB/day (keep typical JSON figure) | 240 | **30 min/day** (e.g. 3 × 10 min) | 15 min/day | **10 kbps** |
| 1.40 MB/day science day | 187 | 23.3 min/day | 11.7 min/day | 7.8 kbps (fits today) |
| 9.6 MB/day (keep close JSON figure) | 1,280 | **160 min/day** | **80 min/day** | **53 kbps** (above the JSON range) |

So keeping 1.8 MB/day typical needs a modest UHF change (+6 min/day at 8 kbps, or 10 kbps). Keeping 9.6 MB/day at close range needs a large change in UHF contact time or a UHF rate above the JSON's 4–16 kbps range. Whether the orbiter geometry allows more or longer contacts is not analysed here.

## 5. Option C: keep the 3U / 4–6 kg relay, conservative lower-EIRP baseline

The ceilings in §2 assume the MarCO 29.2 dB HGA. That antenna was a 998 g deployable reflectarray "three times the largest side of a 6 U CubeSat" [C1]. The cited sources do not give a 3U antenna gain, RF power, or DC power, and this note does not invent one. Instead, Option C is shown as a **sensitivity to an EIRP shortfall** Δ (dB) relative to the MarCO HGA, from a smaller antenna, lower RF power, or both. Rate scales by \`10^(−Δ/10)\`. Δ is a placeholder until a 3U antenna and radio are chosen.

34 m ground station, JSON passes, UHF hop 1.44 MB/day:

| Δ (EIRP shortfall) | Rate factor | Close: Earth / **end-to-end**, MB/day | Typical: Earth = **end-to-end** | Far: Earth = **end-to-end** | 34 m pass for 1.40 MB science day at 1.0 AU |
|-------------------:|------------:|--------------------------------------:|--------------------------------:|----------------------------:|--------------------------------------------:|
| 0 dB (MarCO HGA, = Option A) | 1.00 | 10.27 / **1.44** | **0.69** | **0.16** | ~61 min |
| 3 dB | 0.50 | 5.15 / **1.44** | **0.35** | **0.08** | ~121 min |
| 6 dB | 0.25 | 2.58 / **1.44** | **0.17** | **0.04** | ~241 min |
| 9 dB | 0.13 | 1.29 / **1.29** | **0.09** | **0.02** | ~482 min |

- At 9 dB shortfall the close-range Earth leg (1.29 MB) drops below the UHF hop, so the Earth leg becomes the bottleneck at every geometry.
- On a 70 m station the same shortfalls give typical end-to-end 1.44 MB (Δ = 3 dB, UHF-capped) and 0.90 MB (Δ = 6 dB).
- Honest summary: keeping 3U makes the MarCO-based ceilings upper bounds, and the return falls in proportion to the EIRP shortfall. Gate 6 should set Δ from a real 3U antenna/radio trade.

## 6. Heritage and copy fixes required for every option

1. \`probe_to_relay.heritage\`: replace "**VEGA balloon-to-orbiter UHF**". The VEGA balloons did not relay through an orbiter; they transmitted **direct to Earth** at **1667.9 MHz** (L-band), **1–4 bit/s**, to **64–70 m** ground antennas [C2, C3]. One 900-bit frame is ~0.001–0.005 MB/day at one frame every 0.5–2 h. Proposed text: "VEGA balloons (1985): direct-to-Earth L-band, 1–4 bit/s, 64–70 m ground antennas. Relay hop: modern UHF proximity links (e.g. MarCO–InSight UHF at 8 kbps)."
2. \`daily_return_mb.notes\` and \`docs/comms-link-v0.md\` "Why Earth is the bottleneck": replace "Earth downlink is the bottleneck" and "several megabytes a day — enough". The UHF hop carries 1.44 MB/day at typical values. Proposed text: "The bottleneck moves: the UHF hop at close range, the Earth leg at typical and far range on 34 m."
3. Report the Earth leg and the UHF hop separately, and give end-to-end return as the minimum of the two.
4. \`docs/comms-link-v0.md\` architecture line "Typical return is **about two megabytes a day**" holds only for a 70 m-class station with the UHF hop raised, or it should be restated for the chosen option.

## 7. Proposed JSON delta (for founder approval only; not applied in this PR)

Current values are from \`site/content/data/comms-link.json\` v0.1 on \`main\`. Daily returns are close / typical / far in MB/day.

| Field | Current | Option A | Option B1 (70 m) | Option B2 (34 m, longer pass) | Option C (3U, Δ dB shortfall) |
|-------|---------|----------|------------------|-------------------------------|-------------------------------|
| \`architecture.cubesat.form\` | 3U | 6U | 6U | 6U | 3U |
| \`architecture.cubesat.mass_kg_min\` / \`mass_kg_max\` | 4 / 6 | ~14 (MarCO wet mass, reference) | ~14 | ~14 | 4 / 6 |
| \`relay_to_earth.ground\` | "34 m class (DSN or commercial equivalent)…" | unchanged | "70 m class" | unchanged, pass time raised | unchanged |
| \`relay_to_earth.rate_kbps_close\` / \`typical\` / \`far\` | 32 / 8 / 2 | 32 / 3.08 / 1.07 (ceilings) | 32 / 15.9 / 5.5 (ceilings; 32 kbps exceeds MarCO's 16 kbps top flown rate) | 32 / 3.08 / 1.07 | × 10^(−Δ/10) of Option A |
| \`relay_to_earth.pass_min_typical\` | 30 | 30 | 30 | ~78 | 30 |
| \`probe_to_relay\` contact time or rate | 3 × 8 min, 8 kbps | unchanged | 30 min/day at 8 kbps, or 10 kbps | same as B1 | unchanged |
| \`probe_to_relay.heritage\` | "VEGA balloon-to-orbiter UHF; …" | §6 fix 1 | §6 fix 1 | §6 fix 1 | §6 fix 1 |
| \`daily_return_mb\` close / typical / far | 9.6 / 1.8 / 0.3 | **1.44 / 0.69 / 0.16** | **1.80 / 1.80 / 0.83** (with UHF raised); 1.44 / 1.44 / 0.83 without | same as B1 for typical; far 0.16 unless far pass ~38 min | close min(UHF, Earth); typical/far = 0.69 / 0.16 × 10^(−Δ/10) |
| \`daily_return_mb.notes\` | "Earth downlink is the bottleneck." | §6 fix 2 | §6 fix 2 | §6 fix 2 | §6 fix 2 |
| New (optional) | — | \`earth_leg_mb\`, \`uhf_hop_mb\` fields so both legs are stored | same | same | same |

B1 close is shown as 1.80 only if the UHF hop is also raised above 1.8 MB/day; with the UHF hop unchanged it stays 1.44. Close range cannot reach 9.6 MB/day in any option without the UHF changes in §4.

## 8. Decision for the founder

- **A** is the lowest-change honest baseline for a 34 m station: accept ~0.69 / 0.16 MB/day at typical / far and 1.44 at close, with a 6U relay.
- **B** keeps ~1.8 MB/day typical, but needs a 70 m-class station or ~78 min/day on 34 m, **and** a UHF hop of at least 1.8 MB/day, **and** a 6U relay.
- **C** keeps the 3U relay, with return reduced by the EIRP shortfall Δ, which is not yet known.
- The §6 heritage and copy fixes apply whichever option is chosen.

## 9. Verification

- Python recomputation of rate ceilings, daily volumes, pass minutes, UHF contact requirements, EIRP-penalty scaling and VEGA frame volume.
- Primary sources re-downloaded and checked on 2026-12-17 (DESCANSO 18 Tables 3-9, 3-10, 5-4; DSN 810-005 101H and 104Q gain tables; NASA TM-88516; TDA 42-85; Venus fact sheet).
- \`cd site && pnpm run ci\`: all six gates (see PR).
- Only \`research/notes/2026-12-17-comms-link-v1-options.md\` is added. No \`site/content/data/*.json\`, no \`docs/\`, and no protected paths (\`.github/\`, \`AGENTS.md\`, lockfiles, \`.env*\`) changed.
