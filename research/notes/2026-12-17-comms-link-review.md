# Comms-link v0 review: X-band rates, the UHF hop, and the VEGA heritage line

**Date:** 2026-12-17
**Reviewer:** Grok (agent). Independent review, proposal only; the founder merges.
**Scope:** `site/content/data/comms-link.json` (v0.1, 2026-11-16) and `docs/comms-link-v0.md` (there is no `comms-link-v1.md`). Coupling to `power-budget.json` (UHF load) and `mass-budget.json` (3U relay, 4–6 kg).
**Status:** Review note. **No baseline numbers changed** in this PR, matching PR #63 and PR #65. Not a closed link budget, and no ground network, partner, or hardware is selected or claimed. No NASA affiliation.

Every number below was recomputed in Python from the published link-budget tables cited in §1. Nothing here is a vendor selection.

## 1. Sources (accessed 2026-12-17)

| Ref | Source | Date | What was taken |
|-----|--------|------|----------------|
| [C1] | Kobayashi, Shihabi, Taylor, *Mars Cube One Telecommunications Subsystem Design*, DESCANSO Design and Performance Summary Series, Article 18, JPL. https://descanso.jpl.nasa.gov/DPSummary/DESCANSO18_MarCO.pdf | September 2021 | Table 5-4 X-band downlink link budget (p. 57–58); Figure 5-5 HGA 8 kbps margin (p. 61); cruise rates (p. 25); Table 3-1; Table 3-9 mass; Table 3-10 power; downlink rate table (62.5 bps … 16 kbps); HGA 29.2 dBic |
| [C2] | Sagdeev et al., *An Overview of the Soviet Vega Balloon Experiment and Studies of the Atmosphere of Venus*, NASA TM-88516 (translation of Pis'ma Astron. Zh. 12, 1986). https://ntrs.nasa.gov/api/citations/19870009888/downloads/19870009888.pdf | May 1986 (NASA TM) | Balloon direct-to-Earth transmission, 1667.9 MHz, ~4.5 W, 4 bit/s then 1 bit/s, 70 m / 64 m ground antennas |
| [C3] | Urech et al., "The Venus Balloon Project Telemetry Processing," *TDA Progress Report 42-85*, Madrid DSCC. https://ntrs.nasa.gov/api/citations/19860018821/downloads/19860018821.pdf | Jan–Mar 1986 | 330 s emissions at 1.67 GHz; 4 bits/sec for 210 s, 1 bit/sec for 60 s; 900-bit frame |
| [C4] | DSN 810-005, Module 101, Rev. H, *70-m Subnet Telecommunications Interfaces*. https://deepspace.jpl.nasa.gov/dsndocs/810-005/101/101H.pdf | Released 2025-03-06 | 70 m X-band (8420 MHz) receive gain 74.19–74.66 dBi |
| [C5] | DSN 810-005, Module 104, Rev. Q, *34-m BWG Stations Telecommunications Interfaces*. https://deepspace.jpl.nasa.gov/dsndocs/810-005/104/104Q.pdf | Released 2026-07-29 | 34 m BWG X-band receive gain ~68.2 dBi |
| [C6] | NASA NSSDC, *Venus Fact Sheet*. https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html | Last updated 2024-01-11 | Earth–Venus distance min 38.2 × 10⁶ km, max 261.0 × 10⁶ km |

## 2. What checks out

| Check | Result |
|-------|--------|
| Daily-return formula `rate_kbps × pass_min × 60 / 8 / 1000` | Far 2 kbps × 20 min = **0.30 MB**; typical 8 × 30 = **1.80 MB**; close 32 × 40 = **9.60 MB**. Arithmetic is correct (decimal MB). |
| Download-time table in `docs/comms-link-v0.md` | Consistent with the stated rates (e.g. 1.2 MB at 8 kbps = 20 min; at 2 kbps = 80 min). |
| Range labels | [C6] gives 0.255–1.745 AU. The JSON's 0.3 / 1.0 / 1.7 AU are reasonable roundings. |
| Free-space path loss | Recomputed FSPL at 8414 MHz matches [C1] Table 5-4 to 0.1 dB (254.47 vs 254.4; 268.43 vs 268.4; 275.03 vs 275.0 dB). |
| Heritage description of MarCO rates | "~`1 kbps` cruise typical to a 34 m; 8 kbps at Mars to a 70 m; 16 kbps when geometry allowed" matches [C1] p. 25. |
| "~4 W RF" Iris class | [C1] Table 5-4 lists 36.6 dBm = **4.57 W** RF; SSPA "approximately 5 watts". OK. |

## 3. Finding 1: the typical and far X-band rates do not fit the stated 34 m ground station

The JSON names the ground segment as "**34 m class** (DSN or commercial equivalent)". [C1] Table 5-4 gives the MarCO HGA (29.2 dBic) link budget:

| Case in [C1] Table 5-4 | Range | Rate in table | Channel margin | Above 3 dB threshold |
|---|---:|---:|---:|---:|
| HGA → 34 m | 1.07 AU | 1 kbps | 7.3 dB | 4.3 dB |
| HGA → 70 m | 1.07 AU | 8 kbps | 5.4 dB | 2.4 dB |

Scaling received Pt/N0 by 1/d² and turning margin above the 3 dB threshold into data rate gives the **rate ceiling** below (turbo-1/6 assumed; [C1] notes 16 kbps flew with turbo-1/3, which has less coding gain, so ceilings above 8 kbps are slightly optimistic):

| Geometry | AU | JSON rate | Ceiling, HGA → 34 m | JSON ÷ 34 m ceiling | Ceiling, HGA → 70 m | Margin at JSON rate on 34 m |
|----------|---:|----------:|--------------------:|--------------------:|--------------------:|----------------------------:|
| Close | 0.3 | 32 kbps | 33.7 kbps | 0.95× | 177 kbps | +3.2 dB (link OK, see Finding 2) |
| Typical | 1.0 | 8 kbps | **3.0 kbps** | **2.6×** | 16.0 kbps | **−1.2 dB (does not close)** |
| Far | 1.7 | 2 kbps | **1.05 kbps** | **1.9×** | 5.5 kbps | **+0.2 dB (below 3 dB)** |

Figure 5-5 in [C1] shows the same thing: the 8 kbps HGA → 34 m boresight margin falls through the 3 dB threshold at about 0.85–0.9 AU.

The 70 m gain advantage is 74.3 − 68.3 = 6.0 dB in [C1] (about 4× in rate); the factor of ~5 in rate comes from the ~7.0 dB Pt/N0 (G/T) advantage of the 70 m over the 34 m in Table 5-4 (45.2 vs 38.2 dB-Hz at 1.07 AU), which also reflects the 70 m's lower system noise temperature (current DSN values: 70 m 74.19–74.66 dBi [C4]; 34 m BWG ~68.2 dBi [C5]). **The JSON's typical 8 kbps at ~1 AU is the 70 m figure, not the 34 m figure.**

Daily volume at the JSON's own pass minutes, using the 34 m ceiling:

| Geometry | JSON MB/day | 34 m ceiling MB/day | 70 m ceiling MB/day |
|----------|------------:|--------------------:|--------------------:|
| Close | 9.6 | 10.1 (capped by Finding 2) | 53.2 |
| Typical | 1.8 | **0.68** | 3.59 |
| Far | 0.3 | **0.16** | 0.83 |

The JSON volumes can be kept **only if** the ground segment is a 70 m-class aperture, **or** the pass time grows. On a 34 m, the JSON's typical 1.8 MB/day needs about **79 min/day** of downlink instead of 30, and the far 0.3 MB/day needs about **38 min/day** instead of 20.

## 4. Finding 2: "Earth downlink is the bottleneck" is not true at close range

The probe → relay hop in the JSON is UHF, 8 kbps typical (4–16 kbps), 3 contacts/day × 8 min:

- Typical: 8 kbps × 24 min = **1.44 MB/day** (range 0.72–2.88 MB/day).

`docs/comms-link-v0.md` says this hop is "several megabytes a day — enough." It is **1.44 MB/day** at the typical values.

End-to-end daily return is the smaller of the UHF hop and the Earth downlink:

| Geometry | JSON MB/day | UHF hop (typ) | Earth, 34 m ceiling | **End-to-end, 34 m** | Earth, 70 m ceiling | **End-to-end, 70 m** |
|----------|------------:|--------------:|--------------------:|---------------------:|--------------------:|---------------------:|
| Close | 9.6 | 1.44 | 10.1 | **1.44** | 53.2 | **1.44** |
| Typical | 1.8 | 1.44 | 0.68 | **0.68** | 3.59 | **1.44** |
| Far | 0.3 | 1.44 | 0.16 | **0.16** | 0.83 | **0.83** |

- At close range the UHF hop caps the return at ~1.44 MB/day, about **6.7× below** the JSON's 9.6 MB/day, whatever the Earth antenna.
- Separately, the highest downlink rate MarCO's Iris flew was **16 kbps** [C1 rate table, Turbo-1/3]. 32 kbps at close range is a link-margin possibility on 34 m, but it is above the flown radio's top rate.
- Science day (health 0.05 + met 0.15 + chemistry 1.2 = **1.40 MB**) needs ~62 min of 34 m downlink at 1.0 AU, or ~12 min on 70 m. It also needs the UHF hop raised above 1.40 MB/day (more contacts, longer contacts, or a higher UHF rate).

## 5. Finding 3: the VEGA heritage line is wrong

`probe_to_relay.heritage` says "**VEGA balloon-to-orbiter UHF**". The VEGA balloons did not relay through an orbiter. On Sagdeev and Linkin's proposal, "instead of the broadcast relay, a direct transmission of all telemetry data to the Earth was established by using a low power transmitter and high sensitivity reception centers" [C2]. Details:

- Carrier **1667.9 MHz** (L-band, not UHF), transmitter ~**4.5 W**, received by 70 m (Evpatoriya, Ussuriysk) and 64 m (DSN Goldstone, Madrid, Canberra) antennas [C2].
- **4 bit/s** for 210 s then **1 bit/s** for 60 s, 900 bits per frame [C2, C3].
- At one frame every 0.5–2 h that is about **0.001–0.005 MB/day**, three orders of magnitude below the JSON's relay figures.

So VEGA is heritage for a **direct-to-Earth** Venus balloon link at a few bits per second, and it shows why the baseline chose a relay. It is not heritage for a UHF balloon-to-orbiter hop. Proposed wording for founder review: "VEGA balloons (1985): direct-to-Earth L-band, 1–4 bit/s, 64–70 m ground antennas [C2, C3]. Relay hop: modern UHF proximity links (e.g. MarCO–InSight UHF at 8 kbps [C1])."

## 6. Finding 4: form factor and power of the relay

- The JSON baselines a **3U, 4–6 kg** relay carrying an "Iris / MarCO X-band" radio. MarCO itself was a **6U, ~14 kg wet** spacecraft; its telecom subsystem alone was **2.59 kg**, including a **998 g** deployable reflectarray HGA [C1 Table 3-9]. The HGA aperture was "three times the largest side of a 6U CubeSat" [C1 §3.1.5.3]. A 3U could carry a smaller antenna, but the 29 dBi HGA gain assumed in §3 is not shown to fit a 3U. Treat the §3 ceilings as upper bounds for a 3U.
- MarCO telecom drew **~25–27 W DC** in transmit and ~27–29 W in bent-pipe [C1 Table 3-10]. The relay's own power budget is not in the repo. This does not change the probe budget, where UHF is 8 W at 0.1 duty.

## 7. Proposed changes (for founder review, not made here)

1. Keep 0.3 / 1.8 / 9.6 MB/day only as a **70 m-class** case, or relabel the ground segment. For a 34 m-class station at the JSON pass times, the Earth-leg figures are ~10.1 / 0.68 / 0.16 MB/day before the UHF cap.
2. Add the UHF hop capacity (1.44 MB/day typical) and report end-to-end return as the minimum of the two legs: ~1.44 / 0.68 / 0.16 MB/day on 34 m.
3. Replace "Earth downlink is the bottleneck" with "the bottleneck moves: UHF hop at close range, Earth leg at typical and far range on 34 m."
4. Replace the VEGA heritage line as in §5.
5. Note 3U vs 6U HGA packaging and relay DC power as open items for Gate 6.

None of these change a gate, a cost, or the public site copy beyond what the founder chooses.

## 8. Verification

- Python recomputation: daily-return formula, UHF hop volume, download times, FSPL, range in AU, link scaling from [C1] Table 5-4, pass minutes, and VEGA frame volume.
- `cd site && pnpm run ci`: all six gates (see PR).
- No `site/content/data/*.json` changed. No protected paths touched (`.github/`, `AGENTS.md`, lockfiles, `.env*`).
