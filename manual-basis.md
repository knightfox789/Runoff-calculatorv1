# Manual basis and calculation notes

**Source basis:** Government of India, Ministry of Water Resources, Central Ground Water Board, *Manual on Artificial Recharge of Ground Water*, September 2007, Chapter 4 — “Source Water”.

## Runoff volume methods represented

- **Table 4.3 — Binnie’s Percentages for Computation of Runoff.** The tool linearly interpolates runoff percentage for annual rainfall between 500 and 1100 mm and does not extrapolate outside that range.
- **Table 4.4 — Usual Values of Runoff Coefficients (K).** The coefficient method calculates runoff depth as `R = K × P` and converts depth to volume using catchment area.
- **Tables 4.5 and 4.7 — Barlow.** The event runoff percentage is selected by catchment class and rainfall nature.
- **Table 4.8(b) — Strange daily runoff.** The tool linearly interpolates runoff percentage between the tabulated daily rainfall values and supports the manual note of up to ±25% yield adjustment for good/bad catchment.
- **Table 4.13 — Antecedent Moisture Condition.** AMC is classified from the 5-day antecedent rainfall and season thresholds in the manual.
- **Table 4.14 — Runoff Curve Numbers.** Subcatchment CNs are area-weighted. The tool uses the rainfall-runoff equations presented immediately before Table 4.14 in the manual.

For the direct rainfall-runoff equation, the manual defines potential maximum retention `S` and initial abstraction `Ia`, with `CN = 25400 / (254 + S)`. It states that `Ia = 0.1S` for black soils in AMC II and III and `Ia = 0.3S` for the other conditions described there. The web tool follows that manual logic.

## Peak runoff methods represented

- **Rational Method:** `Qp = C × I × A / 3.6`, where `A` is in km² and `I` is in mm/h.
- **Kirpich time of concentration:** `Tc = 0.01947 × L^0.77 × S^-0.385`, with `L` in metres and `S = H/L`.
- **Table 4.15:** runoff coefficient `C` by land use/vegetation, slope range and soil type.
- **Table 4.18:** Dickens constant `Cd`, used in `Qp = Cd × A^0.75`.
- **Table 4.19:** Ryves constant `Cr`, used in `Qp = Cr × A^(2/3)`.
- **Ingle:** `Qp = 123A / (A + 10.4)`.

The Rational Method rainfall intensity is derived from the user-entered duration-depth table at the calculated time of concentration. The initial duration-depth values reproduce the manual’s worked example and are not universal design rainfall values.

## Volume conversion

For runoff depth in millimetres and area in square kilometres:

`Runoff volume (m³) = runoff depth (mm) × area (km²) × 1000`

## Engineering limitation

The CGWB manual itself presents multiple runoff estimation approaches for different applications and settings. This repository keeps the methods separate and reports them side by side. It does not claim that they are interchangeable or that one result automatically governs design.
