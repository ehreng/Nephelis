# Power budget v1

**Status:** Architecture estimates — **not flight**  
**Date:** 2026-11-16 (Issue #47 closure note added 2026-12-16)  
**Source of truth:** `site/content/data/power-budget.json`  
**Task:** `power-budget-v1` (closed at v1)  
**Sensors:** `docs/sensor-suite-baseline.md`

v0 left generation and storage `null`. v1 fills them from the sensor baseline and a Venus-night fact: at 55 km the balloon circumnavigates in ~4–5 Earth days, so **night is ~50–60 hours**, not 12.

## Averages (`Σ power × duty`)

| Mode | Avg load | Notes |
|------|--------:|-------|
| Cruise | **2.51 W** | Idle + sparse contacts |
| Float day | **8.04 W** | Science (2.94 W) + non-science bus/UHF/margin (5.10 W) |
| Float night | **3.60 W** | Shed science; met + survival |
| Entry + inflate | **10.5 W** | Short, battery-driven |

## Generation / storage

| Item | v1 | Notes |
|------|---:|-------|
| Polar patch peak | **28 W** | ~0.25 m² footprint, IMM-class, ~200 W/m² electrical (~0.56 packing/curvature factor; refine at PDR-lite) |
| Dayside average | **~14 W** | Cosine ~0.5 on the peak |
| Cruise body-mount peak | **12 W** | Entry stack |
| Battery | **400 Wh** | 50% DoD. Night 55 h × 3.6 W ≈ 198 Wh usable |

Day need: 8.04 W load + 4.24 W to recharge the night (`198 Wh / 55 h / 0.85`) = **12.28 W** (~12 W). Closes against ~14 W average with **thin margin** (+1.72 W). Acid, packing, and pointing are the next knobs — not a prettier homepage.

JPL IMM cells have been reported at 34 mW/cm² at 51.5 km in a lab spectrum. That is an **upper literature point**. This budget uses a more conservative ~200 W/m² electrical at 55 km.

## Open review finding (2026-12-16, Issue #47)

The independent sensor review ([`research/notes/2026-12-16-sensor-suite-review.md`](../research/notes/2026-12-16-sensor-suite-review.md)) found that published AFN operating power is **40 W** (Seager et al. 2022; Baumgardner et al. 2022) and ORIGIN-VLF LDMS base power/mass is **36 W / 11.6 kg** (Ligterink et al. 2022) — vs v0 placeholders of `4.0 W` and `8.0 W / 3.5 kg`. At v0 duty cycles, **float-day power does not close** (`17.04–19.28 W` bus load plus `4.24 W` night recharge vs `14.0 W` average generation), and `14.70 kg` ORIGIN-class science across the `40–55 kg` gondola × `24–32 kg` bus box leaves a full-box residual of **`−6.70 to +16.30 kg`** (`−6.70 kg` tight-corner shortfall at the `40 kg` floor / `32 kg` bus, where `14.70 + 32 = 46.70 kg`). Four closed-form recovery options — (1) duty cut + MEMS-A swap, (2) event-driven LDMS + mutual-exclusion peak scheduling, (3) ~55 W polar patch growth, or (4) unverified AFN thermal redesign — are quantified in [`research/notes/2026-12-16-sensor-power-closure-trade.md`](../research/notes/2026-12-16-sensor-power-closure-trade.md) for founder decision. v1 JSON numbers remain frozen until that decision is made; risk `R-07` in `site/content/data/risks.json` tracks this exposure.

## Design implications

1. Night duration, not noon flux, sizes the battery.
2. High-power instruments (AFN, LDMS) must stay strictly duty-cycled and mutually exclusive in peak scheduling or the day load blows the patch.
3. 4K cameras are burst (4% duty). Continuous video does not close power **or** the link.
4. Polar patch area is a visual-lock item (bible) and a power item. Do not shrink it in art.

`pnpm check:power` in `site/` recomputes averages and requires generation/storage once `version` is `1.x`. `pnpm validate:content` verifies `float_day` instrument loads match `sensor-suite.json`.
