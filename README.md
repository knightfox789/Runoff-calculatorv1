# CGWB Runoff & Peak Runoff Web Tool

A dependency-free, GitHub Pages-ready calculator for **runoff volume** and **peak runoff** based on the methods and tables used from the Central Ground Water Board (CGWB), *Manual on Artificial Recharge of Ground Water* (September 2007), Chapter 4: **Source Water**.

## What it calculates

### Runoff volume
- Direct rainfall-runoff / Curve Number method — Table 4.14 + rainfall-runoff equations
- Simple runoff coefficient method `R = K × P` — Table 4.4
- Barlow event runoff — Tables 4.5 and 4.7
- Strange daily runoff — Table 4.8(b)
- Binnie annual runoff — Table 4.3
- Antecedent Moisture Condition — Table 4.13

### Peak runoff
- Rational Method: `Qp = C × I × A / 3.6`
- Kirpich time of concentration
- Runoff coefficient `C` — Table 4.15
- Dickens empirical check — Table 4.18
- Ryves empirical check — Table 4.19
- Ingle empirical check

## Run locally

No build step is required.

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

You can also run the calculation tests:

```bash
npm test
```

No npm packages are installed or required.

## Deploy on GitHub Pages

1. Create a new GitHub repository.
2. Copy these files to the repository root and push to the `main` branch.
3. In GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then save.

The site is static, so no server, database, API key, or secret is required.

## Project structure

```text
.
├── index.html       # UI
├── styles.css       # Responsive styling
├── data.js          # Transcribed CGWB reference data used by the calculator
├── calc.js          # Pure calculation functions
├── app.js           # UI state, tables, dashboard, CSV export
├── manual-basis.md  # Source/method notes and limitations
├── package.json     # Test / local serve scripts; no dependencies
└── tests/
    └── calc.test.js # Calculation checks including the manual peak example
```

## Important limitations

- The initial duration-depth rainfall series is the **worked example** from the manual; replace it with site-specific design rainfall for real projects.
- Table 4.14 is presented in the manual for watershed Condition II. The tool **does not add external AMC-specific CN conversion factors** that are not provided in the cited manual section.
- Binnie values are only calculated within the manual table range of 500–1100 mm.
- Strange daily runoff is only calculated over the table range and available ground-state values.
- Dickens and Ryves are empirical relationships intended for regions where those relationships apply.
- This tool is a calculation aid and does not replace engineering review, field investigation, approved design criteria, or applicable regulation.

## Data privacy

All calculations run in the browser. The tool sends no data anywhere and uses `localStorage` only to retain the user's current inputs on that device.
