# Runoff Engineering Toolkit — Kaushal Gadariya

A GitHub Pages-ready browser tool for runoff volume and peak runoff calculations based on the **CGWB Manual on Artificial Recharge of Ground Water (2007), Chapter 4**.

**Branding:** Kaushal Gadariya — Soil & Water Conservation Engineer

## Major v2 improvements

- All user-facing areas are in **hectares (ha)**.
- Runoff volume conversion: `Volume (m³) = runoff depth (mm) × area (ha) × 10`.
- Rational Method in hectare form: `Qp = C × I × A(ha) / 360`.
- Dickens, Ryves and Ingle convert hectares to km² internally because the manual defines their area input in km².
- Quick Estimate / Detailed Engineering modes.
- Project and catchment metadata for reporting.
- Method-selection assistant and calculation status checks.
- Calculation traces with substituted equations.
- Input warnings and area-balance checks.
- Catchment composition and rainfall-duration visualizations.
- Rainfall sensitivity slider.
- Before/after treatment scenario using **user-entered** CN and C values.
- Storage capture comparison.
- User-entered return-period comparison table.
- Save and compare scenarios in browser local storage.
- Printable technical report and CSV export.
- Personal branding in header, footer and report.

## Run locally

No build step is required. Open `index.html` directly, or run a simple local server:

```bash
python -m http.server 8000
```

Then browse to `http://localhost:8000`.

## Deploy to GitHub Pages

1. Create a GitHub repository.
2. Upload all files in this folder to the repository root.
3. Open **Settings → Pages**.
4. Select **Deploy from a branch**.
5. Choose `main` and `/ (root)`.
6. Save.

## Tests

```bash
npm test
npm run check
```

The tests include the CGWB worked Rational Method example converted to hectares: **500 ha** instead of 5 km², reproducing approximately **54.14 m³/s**.

## Engineering limitation

This repository is a calculation aid. It does not replace field investigation, approved design criteria, hydraulic routing/spillway design, competent engineering review, or current statutory requirements.
