# Sensor suite baseline v0.1

**Status:** Architecture estimates — **not** selected flight hardware  
**Date:** 2026-12-27 (v0 instrument rows frozen from 2026-11-16; hygiene synced)  
**Source of truth:** `site/content/data/sensor-suite.json`  
**Task:** `sensor-suite-baseline` (closed at v0)  
**Power:** `docs/power-budget-v1.md` · **Comms:** `docs/comms-link-v0.md`

Closes the honesty gap on `/#bay`. Public class names (AFN, TLS, aerosol MS, met, 4K cameras) now have grams, watts, duty, data rate, and a TRL guess.

## Gondola

| Slice | Mass |
|-------|------|
| Science instruments | **7.6 kg** |
| Structure / thermal / UHF / harness | 24–32 kg |
| Contingency | 8.4–15.4 kg |
| **Bay total** | **40–55 kg** (mass-budget gondola line) |

The bay is the gondola. It is not a 1 kg pod.

## Instruments

| ID | Class | g | W | Day duty | kB/day | TRL guess |
|----|-------|--:|--:|---------:|-------:|----------:|
| `afn` | AFN-class nephelometer | 1800 | 4.0 | 25% | 400 | 6 |
| `tls` | Compact TLS / MEMS gas | 1200 | 3.5 | 20% | 800 | 5 |
| `ms` | Aerosol / organics MS | 3500 | 8.0 | 8% (event) | 600 | 4 |
| `met` | T / P / wind | 400 | 0.8 | 50% | 150 | 7 |
| `cam_env` | Envelope 4K (up) | 350 | 2.5 | 4% | 8000 queued | 6 |
| `cam_deck` | Deck 4K (out) | 350 | 2.5 | 4% | 8000 queued | 6 |

TRL is a **class guess**, not a flight unit. The JSON key `data_kb_day_est` stores **kilobytes per day (`kB/day`)**, matching `comms-link.json` (`met_day = 0.15 MB`, two 4K stills = `8 MB` queued). Non-image science sums to `1950 kB/day` (`1800 kB/day` AFN+TLS+MS vs `1.2 MB/day` typical `chem_day` slice; Issue #47 Option P capped duties bring chemistry back toward `1.2 MB/day`). Image kilobytes sit behind science in the downlink queue (`comms-link.json`).

Science day-average load = **2.94 W** (`1.00 + 0.70 + 0.64 + 0.40 + 0.10 + 0.10`). Full float-day bus (science + avionics + UHF + thermal + margin) = **8.04 W**. See power v1.

## What this is not

- Not a vendor down-select.
- Not NASA instruments. Class names only (VLF AFN, DAVINCI VTLS/VASI, ORIGIN-class LDMS).
- Not VenDI. We do not image the surface.
- Not Gate 3 hardware. Gate 3 is a black-bay mockup that emits a real packet (`docs/gate3-telemetry-schema.md`).

## Next

1. Founder review of the Issue #47 provisional closure default in `research/notes/2026-12-16-sensor-power-closure-trade.md`. v0 instrument rows stay frozen until that decision.
2. Named sensor lab still TBD (`partners.json` `p-sensor-lab`).
3. Gate 3 mock: one camera + one T/P channel + cyan ring + one stored packet.

## Independent review (2026-12-16, Issue #47)

A cited review is in [`research/notes/2026-12-16-sensor-suite-review.md`](../research/notes/2026-12-16-sensor-suite-review.md). The closed-form trade and provisional default are in [`research/notes/2026-12-16-sensor-power-closure-trade.md`](../research/notes/2026-12-16-sensor-power-closure-trade.md). The v0 instrument grams/watts/duties above are unchanged. Headline findings:

| ID | v0 g / W | Published class reference | Review |
|----|---------:|---------------------------|--------|
| `afn` | 1800 / 4.0 | AFN ~800 g, **40 W operating** (Seager et al. 2022, *Aerospace* 9:733; Baumgardner et al. 2022, *Aerospace* 9:492) | Power understated ~10×; at 25% day duty the float-day budget does not close |
| `tls` | 1200 / 3.5 | Mini TLS 4.6 kg, 14 W avg (Seager et al. 2022); single-channel TLS 0.2–5 kg, 1–10 W (Webster et al. 2023) | OK only if scoped as single-channel compact TLS |
| `ms` | 3500 / 8.0 | ORIGIN-VLF base 11.6 kg, 36 W (Ligterink et al. 2022, *Aerospace* 9:312) | Mass ~3.3× and power ~4.5× understated for ORIGIN-class |
| `met` | 400 / 0.8 | VLF weather suite <100 g, <1 W (Seager et al. 2022) | Conservative; fine |
| `cam_*` | 350 / 2.5 each | Space 4K camera 140–250 g incl. lens (Redwire ARGUS flysheet, 2023) | Mass conservative; power unverified (4% of a 55 h dayside slice = 2.2 h powered — placeholder covering capture plus any window heater until a datasheet with watts is cited) |

TRL values remain class guesses.

**Provisional default (proposal only):** keep organics LDMS and AFN; cap AFN at 5% day / 0% night and ORIGIN at 2% day; never run them together; hold the 28 W patch and 40–55 kg gondola until ground tests say otherwise. Change-course criteria are in the trade note.
