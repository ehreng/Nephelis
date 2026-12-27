# Sensor suite baseline v0.1

**Status:** Architecture estimates — **not** selected flight hardware  
**Date:** 2026-11-16  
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

| ID | Class | g | W | Day duty | kb/day | TRL guess |
|----|-------|--:|--:|---------:|-------:|----------:|
| `afn` | AFN-class nephelometer | 1800 | 4.0 | 25% | 400 | 6 |
| `tls` | Compact TLS / MEMS gas | 1200 | 3.5 | 20% | 800 | 5 |
| `ms` | Aerosol / organics MS | 3500 | 8.0 | 8% (event) | 600 | 4 |
| `met` | T / P / wind | 400 | 0.8 | 50% | 150 | 7 |
| `cam_env` | Envelope 4K (up) | 350 | 2.5 | 4% | 8000 queued | 6 |
| `cam_deck` | Deck 4K (out) | 350 | 2.5 | 4% | 8000 queued | 6 |

TRL is a **class guess**, not a flight unit. Image kilobytes are produced; they sit behind science in the downlink queue (`comms-link.json`).

Science day-average load = **2.94 W** (`1.00 + 0.70 + 0.64 + 0.40 + 0.10 + 0.10`). Full float-day bus (avionics + UHF + thermal + margin + science) = **8.04 W**. See power v1.

## What this is not

- Not a vendor down-select.
- Not NASA instruments. Class names only (VLF AFN, compact TDLAS, VEGA met, ORIGIN-class LDMS).
- Not VenDI. We do not image the surface.
- Not Gate 3 hardware. Gate 3 is a black-bay mockup that emits a real packet (`docs/gate3-telemetry-schema.md`).

## Next

1. Founder selection among Issue #47 closure options (duty caps, thermal redesign, MEMS-A descope, or larger polar patch).
2. Named sensor lab still TBD (`partners.json` `p-sensor-lab`).
3. Gate 3 mock: one camera + one T/P channel + cyan ring + one stored packet.

## Independent review (2026-12-16, Issue #47)

A cited review and cross-check are in [`research/notes/2026-12-16-sensor-suite-review.md`](../research/notes/2026-12-16-sensor-suite-review.md). The v0 mass/watt rows above are unchanged pending a founder decision (only the `3.04 → 2.94 W` derived-power typo and heritage scope strings were corrected). Headline findings:

| ID | v0 g / W | Published class reference | Review |
|----|---------:|---------------------------|--------|
| `afn` | 1800 / 4.0 | AFN ~800 g, **40 W operating** (Seager et al. 2022, *Aerospace* 9:733; Baumgardner et al. 2022, *Aerospace* 9:492) | Power understated ~10× and exceeds 28 W peak solar; closing dayside energy requires day duty `≤6%` (at v0 MS) or `≤5%` with night shed (`0%`) alongside ORIGIN |
| `tls` | 1200 / 3.5 | Mini TLS 4.6 kg, 14 W avg (Seager et al. 2022); single-channel TLS 0.2–5 kg, 1–10 W (Webster et al. 2023) | Valid only if scoped as single-channel compact TDLAS (1–2 co-located lines) |
| `ms` | 3500 / 8.0 | ORIGIN-VLF base 11.6 kg, 36 W (Ligterink et al. 2022, *Aerospace* 9:312) | Mass ~3.3× and power ~4.5× understated for ORIGIN-class; exceeds 28 W peak solar and must run non-simultaneously with AFN; 14.7 kg science cuts min bay contingency to 1.3 kg |
| `met` | 400 / 0.8 | VLF weather suite <100 g, <1 W (Seager et al. 2022); VEGA whole gondola 6.9 kg / ~5 W (Sagdeev et al. 1986, *Science* 231:1407) | Conservative; sound |
| `cam_*` | 350 / 2.5 each | Space 4K camera 140–250 g incl. lens (Redwire ARGUS flysheet, 2023) | Mass conservative; 2.5 W active power remains a placeholder until a datasheet with watts is cited |

A closed published-class option (`AFN 40 W @ 5% day / 0% night` + `ORIGIN 36 W @ 2% day`, non-simultaneous) draws **4.02 W** science avg (**9.12 W** float-day bus, **3.40 W** night, **~13.46 W** dayside demand incl. peak battery round-trip loss `≤ 14.0 W`). TRL values remain class guesses.
