# Runoff Dashboard — Kaushal Gadariya

A simple, GitHub Pages-ready web calculator for runoff volume and peak runoff using methods and reference data drawn from the **CGWB Manual on Artificial Recharge of Ground Water (2007)**.

**Branding:** Kaushal Gadariya — Soil & Water Conservation Engineer

## Design goals of v3

- One scrolling workflow instead of many confusing tabs
- Hectares (ha) throughout the user-facing tool
- Simple dropdown choices for runoff factors
- Two headline results: **event runoff volume (m³)** and **peak runoff (m³/s)**
- Clear visual comparison of multiple methods
- Client-oriented printable summary that can be saved as PDF from the browser
- Optional advanced inputs are hidden in one expandable section
- No build step, backend, database, API key, or external JavaScript library

## Main workflow

1. **Inputs** — catchment area, rainfall, CN factors, Rational Method C factors, and design intensity
2. **Results** — headline runoff volume and peak runoff with visual rainfall/flow drivers
3. **Method comparison** — event-volume and peak-flow alternatives shown as bar comparisons and tables
4. **Client summary** — branded, simplified summary suitable for printing / Save as PDF

## Area units

The interface uses hectares.

- Runoff volume: `Volume (m³) = runoff depth (mm) × area (ha) × 10`
- Rational Method: the manual gives `Qp = C × I × A(km²) / 3.6`; using hectares this is exactly `Qp = C × I × A(ha) / 360`.
- Dickens, Ryves and Ingle formulas require km² in the manual, so the app converts hectares to km² internally only.

## Client PDF

Click **Create client PDF**. The browser opens its print dialog with only the branded client summary. Choose **Save as PDF**.

This approach keeps the project dependency-free and works on GitHub Pages.

## GitHub Pages deployment

1. Upload the project files to the root of a GitHub repository.
2. Open **Settings → Pages**.
3. Choose **Deploy from a branch**.
4. Select `main` and `/(root)`.
5. Save.

## Local testing

```bash
npm test
npm run check
```

You can also open `index.html` directly, or serve the folder with any static web server.

## Important engineering note

This is a calculation aid, not a substitute for site investigation, approved hydrologic design criteria, rainfall-frequency analysis, routing, spillway design, geotechnical checks, or professional engineering judgement. Use site-specific rainfall and confirm the applicability of each empirical method.
