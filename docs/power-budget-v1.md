# Power budget v1

**Status:** Architecture estimates — **not flight**  
**Date:** 2026-12-27 (v1 numbers frozen from 2026-11-16; hygiene synced)  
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
| Polar patch peak | **28 W** | ~0.25 m², IMM-class, ~200 W/m² electrical cloud-deck derate (`50 W` nominal vs frozen `28 W` peak; implied residual ratio **~0.56**, split unmeasured) |
| Dayside average | **~14 W** | Cosine ~0.5 on the peak |
| Cruise body-mount peak | **12 W** | Entry stack |
| Battery | **400 Wh** | 50% DoD (200 Wh usable). Design night 55 h × 3.6 W ≈ 198 Wh |

Day need: 8.04 W load + 4.24 W to recharge the night (`198 Wh / 55 h / 0.85`) = **12.28 W**. Closes against ~14 W average with **thin margin (+1.72 W)**. Usable battery is 200 Wh against a 198 Wh night, so only **2 Wh** remains at dusk on the v1 night load. Acid, packing, and pointing are the next knobs — not a prettier homepage.

JPL IMM cells have been reported at 34 mW/cm² at 51.5 km in a lab spectrum. That is an **upper literature point**. This budget uses a more conservative ~200 W/m² electrical at 55 km: `0.25 m² × 200 W/m² = 50 W` nominal versus the frozen `28 W` peak leaves an implied residual ratio of **~0.56** (`28 / 50`) whose split across cover, seams, and extra cloud derate is unmeasured (a `0.25 m²` cap on a Ø 6.6 m sphere has <1% curvature cosine loss). Measure and separate those losses before any future patch-sizing trade rather than assuming a fixed geometric factor.

## Design implications

1. Night duration, not noon flux, sizes the battery.
2. Mass-spec stays event-driven (8% day duty) or the day load blows the patch.
3. 4K cameras are burst (4% dayside duty, 2.2 h across a 55 h dayside slice; 0.10 W average each). Continuous video does not close power **or** the link.
4. Polar patch area is a visual-lock item (bible) and a power item. Do not shrink it in art.

## Independent review caveat (Issue #47)

The cited sensor review found published AFN operating power **40 W** and ORIGIN-class LDMS **36 W**, both above the 28 W solar peak and the v0 placeholders. v1 JSON loads stay unchanged. Average-power closure is not enough: a 40 W burst at dusk draws from the same 200 Wh usable pack that must then cover the night.

**Provisional default (proposal, not a baseline change):** AFN 40 W at 5% day / 0% night, ORIGIN 36 W at 2% day, compact TLS kept, AFN and LDMS never simultaneous, high-power bursts only in the high-sun window. Estimated dayside demand ≈ 13.5 W against 14.0 W average generation. Ground-test AFN/LDMS watts and dusk state-of-charge before changing solar, battery, or the public instrument rows. Full arithmetic: [`research/notes/2026-12-16-sensor-power-closure-trade.md`](../research/notes/2026-12-16-sensor-power-closure-trade.md).

`pnpm check:power` in `site/` recomputes averages, checks 1-to-1 parity with `sensor-suite.json` float-day loads, and requires generation/storage once `version` is `1.x`. `pnpm validate:content` checks derived sensor sums and gondola slice totals.
