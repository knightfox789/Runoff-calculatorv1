# Manual basis and unit handling

Source basis: Government of India, Ministry of Water Resources, Central Ground Water Board, **Manual on Artificial Recharge of Ground Water**, September 2007, Chapter 4 (Source Water).

## Runoff-volume methods included

- Table 4.3 — Binnie’s Percentages for Computation of Runoff
- Table 4.4 — Usual Values of Runoff Coefficients (K)
- Tables 4.5 and 4.7 — Barlow catchment classes / event runoff percentages
- Table 4.8(b) — Strange daily runoff percentage
- Table 4.13 — Antecedent Moisture Condition rainfall limits
- Table 4.14 — Runoff Curve Numbers for hydrologic soil-cover complexes
- Manual rainfall-runoff equations using `Q`, `S`, and initial abstraction `Ia`

## Peak-runoff methods included

- Rational Method
- Kirpich time-of-concentration equation
- Table 4.15 — Runoff coefficient `C`
- Dickens formula and Table 4.18 constants
- Ryves formula and Table 4.19 constants
- Ingle formula

## Hectare conversion used in this web tool

The manual’s Rational Method metric equation is expressed with catchment area in km²:

`Qp = C × I × A(km²) / 3.6`

Since `1 km² = 100 ha`, this web tool accepts hectares and uses the exactly equivalent expression:

`Qp = C × I × A(ha) / 360`

For runoff volume:

`1 mm rainfall/runoff over 1 ha = 10 m³`

Therefore:

`Runoff volume (m³) = runoff depth (mm) × area (ha) × 10`

Dickens, Ryves and Ingle retain their manual area definition in km², so the web tool converts `areaHa / 100` internally before applying those formulas.

## Added dashboard features

Scenario comparison, sensitivity testing, report layout, project metadata, warnings, storage-capture ratio and method-selection guidance are user-interface / engineering-review features added to the tool. They are not presented as additional CGWB formulas. Before/after treatment effects require the user to enter the after-treatment CN and C values; the tool does not invent treatment coefficients.
