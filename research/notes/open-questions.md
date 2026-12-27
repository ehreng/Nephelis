# Open questions

Living list for humans + agents. Resolve → move to science notes or specs.

## Mission design

Tracked also in `docs/conops-v0.9.md` §8 and `docs/requirements-baseline-v0.9.md` §16.

- [ ] Final heatshield mass and geometry trade
- [ ] Inflation gas budget vs. acid-protection mass
- [x] CubeSat relay vs. carrier-provided comms vs DTE descope — **baseline: 3U store-and-forward** (`docs/comms-link-v0.md`). Carrier/DTE remains a descope, not closed.
- [ ] Power budget at float (solar vs duty cycle) — **v1 baseline written** (`8.04 W` day / `3.60 W` night, 28 W peak patch, 400 Wh battery), **reopened by Issue #47**: published AFN (`40 W`) and ORIGIN-class LDMS (`36 W / 11.6 kg`) break v1 dayside closure and leave a `−6.70 to +16.30 kg` full-box gondola residual (`−6.70 kg` at the `40 kg` floor / `32 kg` bus); four trade options logged in `research/notes/2026-12-16-sensor-power-closure-trade.md` pending founder selection.
- [ ] Parachute vs aero-only decelerator architecture
- [ ] Entry sequence timing table from thermal/trajectory analysis
- [x] Daily science downlink volume (Mb/day) after link study — **v0 estimate:** ~0.3 / 1.8 / 9.6 MB/day far/typical/close (`comms-link.json`). Not a closed budget; align `sensor-suite.json` chemistry total (1.8 MB/day) with `comms-link.json` `chem_day` (1.2 MB/day) after #47 duty choice.

## Program

- [ ] Primary launch vehicle commitment path (F9 rideshare vs Starship secondary)
- [ ] Regulatory / planetary protection posture for DNA capsule tier
- [ ] Named P0 sensor lab + materials vendor (replace TBD in partners.json)

## Website / growth

- [x] Resend + Stripe test path verified on production
- [ ] Stripe **live** keys + live webhook
- [ ] Canonical `NEXT_PUBLIC_SITE_URL=https://www.nephelisindustries.com`
- [ ] First organic social post from automation drafts

## Research hygiene

- [ ] Date-stamp competitor files monthly
- [ ] Keep phosphine / biosignature claims carefully caveated
- [ ] First materials coupon results logged under research/notes/
