# Power budget v1

**Status:** Architecture estimates — **not flight**  
**Date:** 2026-11-16  
**Source of truth:** `site/content/data/power-budget.json`  
**Task:** `power-budget-v1` (closed at v1)  
**Sensors:** `docs/sensor-suite-baseline.md`

v0 left generation and storage `null`. v1 fills them from the sensor baseline and a Venus-night fact: at 55 km the balloon circumnavigates in ~4–5 Earth days, so **night is ~50–60 hours**, not 12.

## Averages (`Σ power × duty`)

| Mode | Avg load | Notes |
|------|--------:|-------|
| Cruise | **2.51 W** | Idle + sparse contacts |
| Float day | **8.04 W** | Science (2.94 W) + avionics/UHF/thermal/margin (5.10 W) |
| Float night | **3.60 W** | Shed science; met + survival |
| Entry + inflate | **10.5 W** | Short, battery-driven |

## Generation / storage

| Item | v1 | Notes |
|------|---:|-------|
| Polar patch peak | **28 W** | ~0.25 m² gross, IMM-class, ~200 W/m² cloud-deck electrical derated ~0.56× for packing/curvature/cover (~112 W/m² patch-level) |
| Dayside average | **~14 W** | Cosine ~0.5 on the peak |
| Cruise body-mount peak | **12 W** | Entry stack |
| Battery | **400 Wh** | 50% DoD. Night 55 h × 3.6 W ≈ 198 Wh usable |

Day need: 8.04 W load + ~4.24 W to recharge the night (`198 Wh / 55 h / 0.85`) ≈ **12.28 W**. Closes against ~14 W average with **thin margin (+1.72 W)**. Acid, packing, and pointing are the next knobs — not a prettier homepage.

JPL IMM cells have been reported at 34 mW/cm² at 51.5 km in a lab spectrum. That is an **upper literature point**. This budget uses a more conservative ~200 W/m² electrical at 55 km (further derated to 28 W peak over the ~0.25 m² curved polar patch).

## Design implications

1. Night duration, not noon flux, sizes the battery.
2. Mass-spec stays event-driven or the day load blows the patch.
3. 4K cameras are burst (4% duty). Continuous video does not close power **or** the link.
4. Polar patch area is a visual-lock item (bible) and a power item. Do not shrink it in art.

## Independent review caveat (Issue #47)

The cited sensor review (`research/notes/2026-12-16-sensor-suite-review.md`) found published operating power for AFN (**40 W**, Seager et al. 2022; Baumgardner et al. 2022) and ORIGIN-class LDMS (**36 W**, Ligterink et al. 2022) exceeds both v1 instrument assumptions (`4.0 W` / `8.0 W`) and the **28 W** solar peak. v1 loads remain unchanged pending founder trade selection, with three constraints flagged for v2 / PDR-lite:

1. **Dayside closure:** Published AFN/ORIGIN watts close against `~14 W` average generation only with strict duty caps (e.g., AFN `≤5%` day / `0%` night + ORIGIN `≤2%` day → `9.12 W` day bus + `4.00 W` night recharge + `~0.34 W` daytime battery round-trip loss ≈ `13.46 W ≤ 14.0 W`), an AFN thermal redesign, an LDMS→MEMS-A descope, or a larger polar patch.
2. **Peak-load battery buffering:** Any 36–40 W instrument burst discharges the battery even at solar noon (`38.5–42.5 W` with active avionics vs. `28 W` peak solar); PDU and thermal hardware must be sized accordingly.
3. **Non-simultaneous scheduling:** AFN and MS must not run concurrently (`~78.5 W` combined load with avionics); AFN flags fluorescence, pauses, and hands off to MS.

`pnpm check:power` in `site/` recomputes averages, enforces 1-to-1 parity with `sensor-suite.json` float-day loads, and requires generation/storage once `version` is `1.x`.
