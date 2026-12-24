# Sensor suite baseline v0.1 — independent review

**Status:** review note for issue #47. Architecture targets stand. No vendor selected.  
**Date:** 2026-12-24  
**Reviewed:** `site/content/data/sensor-suite.json` (version 0.1) and `docs/sensor-suite-baseline.md`  
**Decision:** do **not** replace the public grams/watts with the published flight-concept numbers. Those figures do not fit the 40–55 kg bay or the ~8 W float-day bus. Label the gap instead.

TRL stays a class guess.

## Arithmetic

`derived.science_avg_w_float_day` was **3.04**. The file’s own formula, `sum(power_w * duty_float_day)`, is:

| ID | W | Day duty | W avg |
|----|--:|---------:|------:|
| afn | 4.0 | 0.25 | 1.00 |
| tls | 3.5 | 0.20 | 0.70 |
| ms | 8.0 | 0.08 | 0.64 |
| met | 0.8 | 0.50 | 0.40 |
| cam_env | 2.5 | 0.04 | 0.10 |
| cam_deck | 2.5 | 0.04 | 0.10 |
| **Sum** | | | **2.94** |

Mass sum 1800+1200+3500+400+350+350 = **7600 g**. Science-only data 400+800+600+150 = **1950 kb/day**. Those two derived fields were already right. Float-day bus in `power-budget.json` still sums to **8.04 W**; it does not read the 3.04 field. This review corrects only the stale 3.04.

Gondola rollup is consistent: 7.6 + 24 + 8.4 = 40 kg, and 7.6 + 32 + 15.4 = 55 kg. The markdown “8–15 kg contingency” is the rounded form of 8.4–15.4.

## Published anchors

Numbers below are the cited instrument concepts, not Nephelis hardware.

| Class | Published anchor | Mass | Power | Their TRL |
|-------|------------------|-----:|------:|----------:|
| AFN | Seager et al. 2022, Table 4; text says ~800 g and 40 W, temperature stabilization dominates. Baumgardner et al. 2022: a little under 1 kg and under 50 W. | 0.80 kg | 40 W average | 3 |
| Compact TLS | Same Table 4, “Mini tunable laser spectrometer.” Three-channel DAVINCI VTLS is a larger SAM-heritage instrument, not this row. | 4.60 kg | 14 W average | 4 |
| LDMS | Ligterink et al. 2022, Table 1. ORIGIN base system includes 20% margin. Sample collection is another 8 W while it runs. | 11.6 kg | 36 W | prototype |
| Met | Same Table 4, “Weather Instruments Suite.” | 0.10 kg | 1.0 W average | 4 |
| Camera | Same Table 4, “Imaging unit.” | 0.15 kg | 0.5 W average | 4 |

Sources:

- Seager, S. et al. Venus Life Finder Habitability Mission: Motivation, Science Objectives, and Instrumentation. *Aerospace* **2022**, *9*, 733. https://doi.org/10.3390/aerospace9110733
- Baumgardner, D. et al. Deducing the Composition of Venus Cloud Particles with the Autofluorescence Nephelometer (AFN). *Aerospace* **2022**, *9*, 492. https://doi.org/10.3390/aerospace9090492
- Ligterink, N.F.W. et al. The ORIGIN Space Instrument for Detecting Biosignatures and Habitability Indicators on a Venus Life Finder Mission. *Aerospace* **2022**, *9*, 312. https://doi.org/10.3390/aerospace9060312

## Where the baseline sits against those anchors

| ID | Baseline | Versus the anchor | Read |
|----|----------|-------------------|------|
| afn | 1.8 kg, 4.0 W peak, 25% day, TRL 6 | Mass about 2×. Peak power about 10× **below** the published 40 W average. TRL 6 is above their 3. | 4 W is a derated target, not the Baumgardner AFN. A 40 W instrument at 25% duty is 10 W average and does not fit the 8 W bus. |
| tls | 1.2 kg, 3.5 W peak, TRL 5 | Published mini-TLS is 4.6 kg and 14 W average, TRL 4. | “Compact / MEMS” is doing the derate. Do not cite this row as DAVINCI VTLS. |
| ms | 3.5 kg, 8.0 W peak, 8% day, TRL 4 | ORIGIN base is 11.6 kg and 36 W. | 3.5 kg / 8 W is a descoped class, not the published base system. TRL 4 matches a lab prototype, not a Venus package. Duty at 8% is what keeps the day average at 0.64 W. |
| met | 0.40 kg, 0.8 W peak, 50% day, TRL 7 | WIS is 0.10 kg and 1 W average, TRL 4. | Power is in family. Mass is heavier, which is reasonable if the row includes a Venus housing. TRL 7 is fair for Earth T/P sensors and high for an acid-facing package. |
| cam_env, cam_deck | 0.35 kg and 2.5 W each, 4% day, 8000 kb/day, TRL 6 | Imaging unit is 0.15 kg and 0.5 W, TRL 4. | 8 MB/day is about one compressed 4K still per camera, which matches “stills first.” 4% of a day is ~58 minutes powered, which is a lot for one still unless a window heater sits in that line. The acid window, not the CMOS, sets the TRL. |

## Deltas not applied

Applying the published peaks would put science mass near **0.8 + 4.6 + 11.6 + 0.1 + 0.15 ≈ 17 kg** before two cameras and housings, and the day-average power would leave the ~8 W bus. That is a different gondola.

Keep v0.1 as the architecture target. The next honest edit, when someone chooses it, is a heritage clause on each row: “derated from <citation>, not that flight concept.” No vendor name. No NASA instrument claim.

## What still blocks hardware

Gate 0 film RFQ and the US ship-to (#45, #50) are unchanged by this review. A named sensor lab is still empty in `partners.json`.
