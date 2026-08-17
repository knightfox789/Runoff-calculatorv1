# Manual basis

The tool is based on the **Central Ground Water Board, Manual on Artificial Recharge of Ground Water (2007)**.

Implemented elements include:

- Direct runoff from rainfall using Curve Number / hydrologic soil-cover data (Tables 4.10–4.14 and rainfall-runoff equations)
- Simple coefficient method `R = K × P` (Table 4.4)
- Barlow event runoff percentages (Tables 4.5–4.7)
- Strange daily runoff percentages (Table 4.8(b))
- Binnie annual runoff percentages (Table 4.3)
- Rational Method for peak runoff with runoff coefficient C (Table 4.15)
- Kirpich time of concentration
- Dickens and Ryves empirical peak-flow constants (Tables 4.18 and 4.19)
- Ingle empirical peak-flow formula

## Hectare conversion

The original Rational Method expression in the manual uses drainage area in km²:

`Qp = C × I × A / 3.6`

Since `1 km² = 100 ha`, the user-facing hectare form used by this tool is:

`Qp = C × I × A(ha) / 360`

Runoff volume is calculated using:

`V (m³) = runoff depth (mm) × catchment area (ha) × 10`

## Important scope notes

- The tool does not invent site rainfall. Users enter their own event rainfall and design rainfall intensity.
- Binnie annual rainfall interpolation is limited to the manual table range.
- Empirical peak-flow formulas are shown as comparison checks and retain their regional applicability caveat.
- The CGWB manual describes the Rational Method as fairly applicable to small agricultural watersheds of about 40–80 ha; the dashboard warns users when the entered area lies outside that range.
