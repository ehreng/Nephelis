# Gate 2 — helium ground-float paper BOM and buoyancy trade (Issue #46)

**Date:** 2026-12-17
**Author:** Grok (agent). Proposal only; the founder merges.
**Issue:** [#46 — Scope the helium ground-float BOM (do not build yet)](https://github.com/ehreng/Nephelis/issues/46)
**Builds on:** `docs/gate2-he-float-bom.md` (paper BOM dated 2026-11-24, commit `2e6cd1c`)
**Status:** **Paper only.** Nothing was bought, no RFQ or email was sent, and no vendor was contacted. No vendor relationship, quote, or ship-to address is claimed. Do not sew film until Gate 1 is Pass / Conditional.
**Scope:** Earth-ambient, subscale, tethered or indoor. **Not Venus, not entry, not CubeSat.** Not Ø 5–6.6 m unless a partner pays.

The 2026-11-24 BOM already met the five acceptance boxes on #46 (the owner's comment lists them as checked). This note adds three things that BOM did not have:
1. **Cited catalog prices** for the hardware lines, each tagged as verified, derived, or estimated.
2. **Altitude-corrected buoyancy** for Salt Lake City (~1,300 m).
3. A **film-stress check** on the +1 to +3 kPa superpressure in the procedure stub.

All arithmetic was recomputed in Python (sphere geometry, ISA atmosphere, ideal-gas densities, hoop stress, sheet counts, and cost sums).

---

## 1. Sources (accessed 2026-12-17)

Price tags: **V** = verified catalog price shown on the vendor page. **D** = derived from a verified unit price by arithmetic. **E** = estimate or ROM, with its basis stated. None of these is a formal quote.

| Ref | Source | What was taken | Tag |
|-----|--------|----------------|-----|
| [P1] | Scientific Commodities, FEP film list. https://scicominc.com/ptfe-products/fep-film/ and https://scicominc.com/product-category/ptfe-products/fep-film/ | 1 mil FEP, 24 in × 12 in, Cat. BB3090-1-A / BB3090-1-24″x12″, **$12.00**. 2 mil FEP, 24 in × 10 ft roll, BB3090-2-24, **$103.00** | V |
| [P2] | CS Hyde, .001 in FEP film, 24 in wide, sold per linear foot. https://cshyde.com/item/films/fep-pfa-clear-ptfe-film/fep-film-23-1fep-24 | Specs only. **The price did not render** on 2026-12-17, so no CS Hyde price is used here | — |
| [P3] | Big Top Party Rental, Tewksbury MA, helium tanks. https://bigtoppartyrentals.com/product/helium-tanks/ | 40 ft³ **$129.00**, 80 ft³ **$179.00**, 20 ft³ $109.50. Regulator with gauge VR-3858G **$12.00**, without gauge $5.00 | V |
| [P4] | US Novelty, Salt Lake City UT (address per Birdeye listing, 175 W Stratford Ave). https://www.usnovelty.com/products/small-helium-tank-50-cf and https://www.usnovelty.com/products/large-helium-tank-244-cf | 1-week rental: 50 CF **$125.00**, 244 CF **$450.00**. Local pickup/delivery only. Both were shown as backordered. The 50 CF page text also says "approximately 300 cubic feet", which contradicts its title, so treat the capacity as unconfirmed | V |
| [P5] | E&L Welding Supply, balloon inflators, CGA 580. https://www.elweldingsupplies.com/ors-331-229 and https://www.elweldingsupplies.com/ors-312-r125g | 331-229 hand-tight **$52.11**. 312-R125G with gauge **$65.59** | V |
| [P6] | Airgas HE 40, industrial helium, size 40 cylinder, CGA 580. https://www.airgas.com/product/Gases/Helium/p/HE%2040 | Cylinder class only. Page says "Contact Airgas", **no price** | — |
| [P7] | Adafruit BMP280 #2651. https://www.adafruit.com/product/2651 | **$9.95**, 1.3 g | V |
| [P8] | Adafruit ESP32 Feather V2 #5400. https://www.adafruit.com/product/5400 | **$19.95**, 6.0 g | V |
| [P9] | Adafruit Adalogger FeatherWing #2922. https://www.adafruit.com/product/2922 | **$8.95**, 5.1 g | V |
| [P10] | Adafruit 8 GB microSD #2692. https://www.adafruit.com/product/2692 | **$9.95** | V |
| [P11] | Adafruit LiPo 3.7 V 500 mAh #1578. https://www.adafruit.com/product/1578 | **$7.95**, 10.5 g, ~1.9 Wh | V |
| [P12] | Eldon James BH4S-4-4PP bulkhead, 1/4 in barb, polypropylene. https://eldonjames.com/product/bh4s-4-4pp/ | **$0.77**, 0.0276 lb (12.5 g) | V |
| [P13] | Dr.meter PS02 luggage/hanging scale, 50 kg, 10 g graduation. https://drmeter.com/products/luggage-scale | **$9.99** | V |
| [P14] | Home Depot, GForce digital hanging luggage scale 6025. https://www.homedepot.com/p/GForce-Digital-Hanging-Luggage-Scale-6025/318292449 | **$13.18** | V |
| [P15] | SparkFun Load Cell 10 kg straight bar (TAL220), https://www.sparkfun.com/sensors/weight/load-cells.html and SparkFun HX711 amplifier, https://www.sparkfun.com/sparkfun-load-cell-amplifier-hx711.html | **$12.95** + **$4.95** | V |
| [P16] | Test Equipment Depot, Dwyer 1221-8-W/M U-tube manometer, 4-0-4 in w.c. https://www.testequipmentdepot.com/dwyer-1221-8-wm-manometer.html | **$62.31** (list $76.10) | V |
| [P17] | SISS, SNOOP liquid leak detector. https://www.sisweb.com/gc/accessories-snoop.htm | **$13.49** | V |
| [P18] | American Plastics, 1 in polyester webbing 4-901, sold by the yard. https://americanplastics.com/products/1-polyester-webbing-4-901 | **$1.62 / yd** | V |
| [P19] | Hisco, polyimide (Kapton-type) tape 1/2 in × 36 yd. https://www.hisco.com/Product/205-1-2-97896 | **$8.10** | V |
| [P20] | RopeHub, solid-braid polyester rope. https://ropehub.com/products/solid-braid-dacron-polyester-rope (variant data from the store's public product JSON) | 1/8 in × 100 ft **$12.95**. Listed 1/8 in rating 72 lb | V |
| [P21] | Home Depot, DURASACK sand bags 25-pack SB-1527CTN. https://www.homedepot.com/p/DURASACK-15-in-x-27-in-White-Woven-Sand-Bags-with-Tie-String-25-Pack-SB-1527CTN/301980932 | **$15.67** | V |
| [P22] | Full Source, Radians OP1010ID safety glasses. https://www.fullsource.com/radians-op1010id/ | **$3.19** | V |
| [P23] | BHP Safety, ANSI A4 cut-resistant gloves. https://bhpsafetyproducts.com/products/liberty-glove-4926-cut-level-4-work-glove | **$4.99** (lowest listed price; per pair assumed) | V |
| [S1] | Chemours, Teflon FEP fluoropolymer film properties bulletin. https://www.teflon.com/en/-/media/files/teflon/teflon-fep-film-properties-bulletin.pdf | Density 2150 kg/m³. 1 mil ≈ 18 m²/kg. Tensile at break 21 MPa. Yield point 12 MPa. Heat sealable | — |
| [S2] | Nippon Helium, helium properties. https://nippon-helium.co.jp/en/helium/ | He density 0.1785 kg/m³ at 1 atm, 273 K (cross-check) | — |
| [S3] | ERAU, International Standard Atmosphere. https://eaglepubs.erau.edu/introductiontoaerospaceflightvehicles/chapter/international-standard-atmosphere-isa/ | ISA sea level 15 °C, 101325 Pa, lapse 6.5 K/km | — |

---

## 2. Scale (unchanged baseline, recomputed)

| Param | Ø 1.2 m baseline | Ø 1.5 m stretch |
|-------|-----------------:|----------------:|
| Volume 4/3·π·r³ | **0.9048 m³** (32.0 ft³) | 1.7671 m³ (62.4 ft³) |
| Surface 4·π·r² | **4.524 m²** (48.7 ft²) | 7.069 m² |
| Film order at ~1.5× (gores, seams, scrap) | **~6.8 m²** | ~10.6 m² |
| 1 mil FEP film mass on surface (54.6 g/m²) | **247 g** | 386 g |
| 2 mil FEP film mass on surface (109.2 g/m²) | 494 g | 772 g |
| Pole-to-pole gore arc | 1.885 m (74.2 in) | 2.356 m |
| Gore width at equator, 12 gores | 0.314 m (12.4 in) | 0.393 m |

The areal mass uses Chemours density 2150 kg/m³ × 25.4 µm = 54.6 g/m². Chemours' own area factor of 18 m²/kg gives 55.6 g/m² [S1]. Both match the ~55 g/m² in the 2026-11-24 doc.

**Film format finding.** The only 1 mil FEP with a public price found today is the Scientific Commodities **24 × 12 in sheet** [P1]. A pole-to-pole gore is 74 in long, so gores cut from 12 in sheets would need several cross-seams each, and every added seam is a leak path. A 24 in-wide **roll** (CS Hyde sells 1 mil × 24 in by the linear foot [P2]) lets each gore be cut in one piece. Getting a roll price is an open item; no RFQ was sent.

---

## 3. Buoyancy and altitude

Gross (static) lift = (ρ_air − ρ_He) × V. Air comes from the ISA pressure and temperature profile [S3], ρ = P/(R_air·T). Helium follows the ideal-gas law with M = 4.0026 g/mol. The model reproduces the reference values: He 0.1786 kg/m³ at 0 °C and 1 atm (published 0.1785 [S2]), and ISA sea-level air 1.2250 kg/m³.

| Condition | T | P | ρ_air | ρ_He | **Net lift per m³** |
|-----------|--:|--:|------:|-----:|--------------------:|
| Sea level, ISA | 15.0 °C | 101,325 Pa | 1.2250 | 0.1693 | **1.056 kg/m³** |
| Sea level, 0 °C (STP) | 0 °C | 101,325 Pa | 1.2923 | 0.1786 | 1.114 kg/m³ |
| SLC airport, 1,288 m (4,227 ft) | 6.6 °C | 86,775 Pa | 1.0805 | 0.1493 | **0.931 kg/m³** |
| SLC valley, ~1,300 m | 6.6 °C | 86,652 Pa | 1.0793 | 0.1491 | **0.930 kg/m³** |

**Altitude finding:** at ~1,300 m the helium net lift per m³ is **~12% lower than at sea level ISA** (0.930 / 1.056 = 0.881). The 2026-11-24 doc's "~1.1 kg/m³ × 0.9 m³ ≈ 1.0 kg" is an STP / sea-level figure. It is not the lift a Salt Lake City test would see.

### Gross lift of the filled sphere

| Sphere | Sea level ISA | SLC ~1,300 m ISA | SLC, ISA −15 °C (−8 °C) | SLC, ISA +15 °C (22 °C) |
|--------|--------------:|-----------------:|------------------------:|------------------------:|
| Ø 1.2 m | **0.955 kg** | **0.842 kg** | 0.889 kg | 0.799 kg |
| Ø 1.5 m | 1.866 kg | 1.644 kg | 1.737 kg | 1.560 kg |

Helium fill mass for Ø 1.2 m is ~153 g at sea level and ~135 g at SLC. At +3 kPa superpressure it is ~158 g and ~140 g. These +3 kPa figures assume the sphere is held at fixed volume, or is inflated to full size before the extra pressure is added. If it inflates at a constant +3 kPa, the added helium is about 3%, giving ~158 g and ~139 g. The difference is negligible and does not change the scf budget. That is **~33 scf at sea level and ~29–30 scf at SLC** (1 scf = 1 ft³ at 70 °F, 1 atm). One fill fits a 40 ft³ rental [P3]. Budget two fills for purging and a re-test, which needs about 60–70 scf, so a 50–80 ft³ rental or two 40 ft³ rentals.

### Lift closure, Ø 1.2 m

Assumptions: envelope = film + 15% for seams, tapes, and the equatorial ring (allowance, not measured). Payload cases are a light logger stack of **150 g**, and the doc's **400 g** payload cap. The verified logger parts are small: Feather 6.0 g + Adalogger 5.1 g + BMP280 1.3 g + LiPo 10.5 g = **22.9 g**, plus the bulkhead at 12.5 g. The 150 g case leaves room for the valve cap, patches, wiring, and the enclosure.

| Case | Gross | Envelope | Net free lift, 150 g payload | Net free lift, 400 g payload |
|------|------:|---------:|-----------------------------:|-----------------------------:|
| Sea level, 1 mil | 955 g | 284 g | +521 g | +271 g |
| **SLC ISA, 1 mil** | 842 g | 284 g | **+407 g** | **+157 g** |
| SLC warm (22 °C), 1 mil | 799 g | 284 g | +365 g | +115 g |
| Sea level, 2 mil | 955 g | 568 g | +237 g | −13 g |
| **SLC ISA, 2 mil** | 842 g | 568 g | **+123 g** | **−127 g** |
| SLC warm (22 °C), 2 mil | 799 g | 568 g | +81 g | −169 g |

| Stretch Ø 1.5 m, SLC ISA | Gross | Envelope | Net, 150 g | Net, 400 g |
|--------------------------|------:|---------:|-----------:|-----------:|
| 1 mil | 1644 g | 444 g | +1050 g | +800 g |
| 2 mil | 1644 g | 888 g | +606 g | +356 g |

**Closure findings**
- **1 mil, Ø 1.2 m closes at SLC** with positive free lift in every payload and temperature case checked (+115 g to +455 g).
- **2 mil, Ø 1.2 m does not close at the 400 g payload cap**, even at sea level (−13 g). At SLC it is −127 g. It floats only with a light payload (+81 g to +237 g). 2 mil also breaks the doc's < 400 g envelope target (494 g of film alone).
- The Ø 1.5 m stretch closes even in 2 mil at SLC with a 400 g payload (+356 g). It is the fallback if Gate 1 or the stress check pushes toward thicker film.

---

## 4. Superpressure vs film stress (procedure check)

Sphere hoop stress σ = ΔP·r / (2·t). Chemours lists FEP film yield at **12 MPa** and break at **21 MPa** [S1]. Seams are usually weaker than the parent film, so treat these as upper bounds.

The procedure stub inflates to "sphere-full at ambient, then add superpressure **ΔP = +1 to +3 kPa** (about 10–30 cm H₂O)".

| Sphere / film | ΔP at yield (12 MPa) | ΔP at break (21 MPa) | σ at +1 kPa | σ at +3 kPa |
|---------------|---------------------:|---------------------:|------------:|------------:|
| Ø 1.2 m, 0.5 mil | 508 Pa | 889 Pa | 23.6 MPa | 70.9 MPa |
| **Ø 1.2 m, 1 mil** | **1,016 Pa** | **1,778 Pa** | 11.8 MPa (98% of yield) | **35.4 MPa (169% of break)** |
| Ø 1.2 m, 2 mil | 2,032 Pa | 3,556 Pa | 5.9 MPa | 17.7 MPa |
| Ø 1.5 m, 1 mil | 813 Pa | 1,422 Pa | 14.8 MPa | 44.3 MPa |
| Ø 1.5 m, 2 mil | 1,626 Pa | 2,845 Pa | 7.4 MPa | 22.1 MPa |

Water column: 1 kPa ≈ 4.0 in w.c. ≈ 10.2 cm H₂O.

**Stress finding:** for the 1 mil Ø 1.2 m baseline, **the top of the stub's +3 kPa range is above the film's break stress**, and +1 kPa is already at yield. A 4-0-4 in w.c. U-tube manometer [P16] reads up to ~1.0 kPa, which happens to match the yield point of this baseline. Proposed for founder review, **not changed in the stub**:
- Cap the first-run superpressure at **≤ ~500 Pa (~2 in w.c., ~5 cm H₂O)**, about half of yield, and step up only with seam data.
- Or move to 2 mil. That needs the Ø 1.5 m stretch, or a light payload, to close lift at SLC (§3).
- Write the numeric leak limit from the first curve, as the stub already says.

---

## 5. Cited paper BOM (do not purchase; envelope waits for Gate 1)

Baseline Ø 1.2 m, 1 mil FEP. Low / nominal / high are planning cases, not quotes.

| ID | Item | Candidate (catalog) | Tag | Low | Nom | High | Notes |
|----|------|---------------------|-----|----:|----:|-----:|-------|
| B-01 | Envelope film, 1 mil FEP, ~7 m² | SCI BB3090-1-A, 24×12 in, $12.00 [P1] | D | $384 | $444 | $516 | 32 / 37 / 43 sheets for 1.3× / 1.5× / 1.75× waste. Sheet format adds seams (§2). Roll price TBD |
| B-02 | Gore pattern / CAD | in git | E | $0 | $0 | $400 | 2026-11-24 ROM |
| B-03 | Gore cutting + heat-seal of sphere | converter or trained seamer | E | $0 | $2,000 | $10,000 | 2026-11-24 ROM $2–10k. Low = volunteer/in-house seamer. **No public price found.** Swing item |
| B-04 | Equatorial load ring, 1 in polyester webbing | American Plastics 4-901, $1.62/yd [P18] | V | $6.48 | $9.72 | $16.20 | 4 / 6 / 10 yd |
| B-05 | Fill valve that stays on the vehicle | Eldon James BH4S-4-4PP PP bulkhead, $0.77 [P12] + cap/check | D | $0.77 | $10 | $30 | Bulkhead verified. Cap/check-valve part estimated. Check the PP/film bond method |
| B-06 | Helium, ~60–70 scf for two fills | Big Top 40 ft³ $129 [P3]; US Novelty SLC 50 CF 1-week $125, 244 CF $450 [P4] | V | $129 | $129 | $450 | Rentals. Deposits/fees vary by supplier |
| B-06b | Regulator with gauge | Big Top VR-3858G $12 [P3]; purchase E&L 312-R125G $65.59 [P5] | V | $0 | $12 | $65.59 | $0 if the rental includes a regulator (US Novelty says it does) |
| B-07 | Pressure/temperature sensor | Adafruit BMP280 #2651, $9.95, 1.3 g [P7] | V | $9.95 | $9.95 | $19.90 | High = second independent sensor for the hold |
| B-08 | MCU + SD logger + RTC | Feather V2 #5400 $19.95 + Adalogger #2922 $8.95 + microSD #2692 $9.95 [P8–P10] | V | $38.85 | $38.85 | $38.85 | Logs AETHER-G3/1 subset (`MET.T`, `MET.P`) to SD. USB serial dump counts |
| B-09 | Power | Adafruit LiPo 500 mAh #1578, $7.95, 10.5 g [P11] | V | $7.95 | $7.95 | $15.90 | Feather has onboard charging |
| B-10 | Soft harness / attachment patches | Polyimide tape $8.10 [P19] + webbing | V | $8.10 | $9.72 | $20 | Patches allowance on the high side |
| B-11 | Hanging scale (dry mass, free lift) | Dr.meter PS02 $9.99 [P13]; GForce $13.18 [P14] | V | $9.99 | $9.99 | $13.18 | 10 g graduation is coarse against ~100–400 g free lift. Read several times |
| B-11b | Tether tension logging (optional) | SparkFun 10 kg TAL220 $12.95 + HX711 $4.95 [P15] | V | $0 | $0 | $17.90 | Logs lift vs time through the hold |
| B-11c | Independent manometer | Dwyer 1221-8 U-tube, $62.31 [P16] | V | $62.31 | $62.31 | $62.31 | 4-0-4 in w.c. ≈ ±1 kPa |
| B-11d | Leak-location fluid | SNOOP, $13.49 [P17] | V | $13.49 | $13.49 | $13.49 | Seam inspection aid |
| B-12 | Indoor bay / hangar / gym time | borrowed | E | $0 | $0 | $1,000 | 2026-11-24 ROM |
| B-13 | Shipping | — | E | $20 | $50 | $200 | Estimate |
| B-14 | Tether line | RopeHub 1/8 in solid-braid polyester, 100 ft, $12.95 [P20] | V | $12.95 | $12.95 | $12.95 | Listed 72 lb, far above < 1 kg free lift |
| B-15 | Anchor / ballast | DURASACK sand bags, 25-pk, $15.67 [P21] | V | $15.67 | $15.67 | $15.67 | Fill locally. Also doubles as trim ballast |
| B-16 | PPE | Safety glasses $3.19 [P22] + A4 cut gloves $4.99 [P23] | V | $8.18 | $16.36 | $24.54 | 1 / 2 / 3 sets. Keep helium in a ventilated space (asphyxiant) |
| | **Subtotal, before contingency** | | | **$727.69** | **$2,851.96** | **$12,932.48** | |
| | Hardware + gas + instruments, excluding seaming labour (B-03) and venue (B-12) | | | $727.69 | $851.96 | $1,932.48 | |
| | **Total with 15% contingency** | | | **$836.84** | **$3,279.75** | **$14,872.35** | Contingency is an allowance (E) |

**Roll-up: low ≈ $840, nominal ≈ $3,280, high ≈ $14,870** (15% contingency included).

Comparison with the 2026-11-24 ROM:
- Hardware without professional seaming was ~$600–3,700. The cited hardware subtotal is **$728–1,932**, inside that range.
- With converter seaming was ~$3k–15k. Cited nominal and high are **$3.3k and $14.9k**, consistent.
- The loaded program range of **$15–60k** (`docs/program-gates.md` Gate 2) still covers a second unit, labour, and travel. Nothing here supports changing it.

Camera/tripod documentation (listed in the procedure stub) is assumed borrowed and not priced.

---

## 6. Leak / pressure-hold (`ground-test-leak`)

The procedure stub, equipment list, and exit table in `docs/gate2-he-float-bom.md` stand. Additions from this note:
- Use the manometer [P16] as the independent ΔP reference. Record ambient T and P, and the site elevation, so the curve can be corrected.
- Hold superpressure within the §4 limit until seam data exist.
- Optional: log tether tension with the load cell [P15] as a second leak indicator (lift loss over time).
- Record free lift on the hanging scale before and after the hold.

**Exit criteria (copied from `docs/ground-test-sequence.md` Gate 2):** *holds pressure for the agreed window; telemetry packet received on the ground; no catastrophic leak.*

---

## 7. Open human decisions

1. **Venue:** indoor bay/hangar (calm, preferred for the first hold) vs a calm outdoor tethered window. Venue cost is $0 if borrowed, up to the $1,000 ROM.
2. **Test altitude:** plan lift for Salt Lake City ~1,300 m (~12% less lift than sea level ISA), or state the actual site elevation in the test record.
3. **Envelope scale and film gauge:** keep Ø 1.2 m / 1 mil (closes lift, but +1 kPa is near yield), or go Ø 1.5 m / 2 mil (closes with margin, more film and helium).
4. **Superpressure cap** for the first run (§4).
5. **Film format:** 24×12 in sheets (priced) vs a 24 in roll (one-piece gores, price not verified).
6. **Seaming route:** volunteer/in-house seamer vs converter. This is the largest cost swing ($0 vs $2–10k ROM).
7. Issue #46 closure stays with a human, per the owner's comment.

## 8. Verification

- `cd site && pnpm run ci` on `main` @ 926ecd7 before edits, and again after: see PR.
- No `site/content/data/*.json` numbers changed. No protected paths touched.
