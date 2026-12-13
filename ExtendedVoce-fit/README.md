# Extended Voce Fit

A fast, fully client-side port of the Python desktop app
`ExtendedVoce-VPSC-fitter`. Everything — data parsing, nonlinear least-squares
curve fitting, statistics, and plotting — runs locally in the browser. No data
is uploaded and no backend is required.

Built with **Vite + React + TypeScript + Tailwind CSS**. The compiled `dist/`
folder is static and works offline or on any static host (GitHub Pages, etc.).

---

## Features

- **Two constitutive models**
  - Standard Extended Voce: `σ(ε) = σ₀ + θₛε + (θ₀ − θₛ)ε₀(1 − e^(−ε/ε₀))`
  - VPSC Extended Voce (exact port of the Python code):
    `σ(ε) = τ₀ + (τ₁ + θ₁ε)(1 − e^(−ε·|θ₀/τ₁|))`
- **Auto-Fit** using a bounded Levenberg–Marquardt solver with analytic
  Jacobians (equivalent to `scipy.optimize.least_squares`).
- **Live parameter controls** for σ₀, θ₀, θₛ, ε₀ (or τ₀, τ₁, θ₁, θ₀):
  slider + editable numeric field + `−`/`+` fine-tuning + editable slider
  min/max. Numeric fields accept intermediate states like `-`, ``, `1.`.
- **Data loading**: CSV / TXT / DAT / OUT; comma, whitespace, tab or semicolon
  delimited; headers optional; first two numeric columns used as strain/stress.
- **VPSC helpers**: optional `strain×3, stress÷3` conversion and a
  plastic-strain offset, plus a copyable/saveable VPSC parameter deck.
- **Built-in sample data**: `sample_data.csv`.
- **Live metrics**: RMSE, R², MAE, MAPE and a fitted-parameter summary.
- **Interactive SVG plot** with color pickers, marker-size control, and
  **PNG / SVG / CSV / JSON export**.

---

## Quick start (development)

```bash
npm install
npm run dev          # http://localhost:5173
```

## Run the tests

```bash
npm run test
```

The Vitest suite verifies numerical parity against the Python implementation
(`voce_model.py`, run under numpy 2.2.4 / scipy 1.15.2):

- `extendedVoceVpsc` matches `extended_voce` within `1e-8`.
- `fitVoceParamsVpsc` recovers parameters to `<1e-4` on noise-free synthetic
  data and matches the SciPy fit on the bundled sample file.
- `calculateMetrics` matches RMSE/R²/MAE/MAPE within `1e-12`.

## Build

```bash
npm run build        # outputs static files to dist/
```

`vite.config.ts` sets `base: './'`, so `dist/index.html` references
`./assets/...` with relative paths. Browsers block ES modules over `file://`, so
serve the folder over HTTP.

---

## Run the built app offline

### Windows

Double-click **`Start-App.bat`**. It builds `dist/` on first run (if Node is
available) and serves it at <http://127.0.0.1:4173/>. If Node is missing it
falls back to Python's built-in server.

### macOS / Linux

```bash
./start-app.sh
```

### Any platform (Node.js installed)

```bash
node serve-dist.mjs          # http://127.0.0.1:4173/
node serve-dist.mjs 8080     # custom port
```

### Static hosting (e.g. GitHub Pages)

Because all asset paths are relative, you can publish the **contents of
`dist/`** directly:

1. `npm run build`
2. Copy everything in `dist/` to your host (GitHub Pages branch/folder, Netlify
   drag-and-drop, an S3 bucket, a shared network drive behind a static server…).
3. Open the site. No server-side configuration is required.

---

## Project structure

```
ExtendedVoce-VPSC-fitter-web/
├── index.html
├── vite.config.ts
├── tailwind.config.js
├── serve-dist.mjs            # dependency-free static server for dist/
├── Start-App.bat             # Windows launcher
├── start-app.sh              # macOS/Linux launcher
├── MIGRATION_PLAN.md         # Python → TypeScript mapping & parity notes
├── src/
│   ├── App.tsx               # layout, state, wiring
│   ├── components/
│   │   ├── EquationPanel.tsx # full-width governing equation banner
│   │   ├── Plot.tsx          # interactive SVG figure
│   │   ├── ParamControl.tsx  # slider + numeric + −/+ + editable min/max
│   │   ├── NumericInput.tsx  # tolerant numeric field
│   │   ├── MetricsPanel.tsx  # RMSE / R² / MAE / MAPE + summary
│   │   └── PreviewTable.tsx  # compact data preview
│   ├── engine/               # pure TS, no React/DOM
│   │   ├── voce.ts           # standard + VPSC model & Jacobians
│   │   ├── metrics.ts        # calculateMetrics
│   │   ├── optimizer.ts      # bounded Levenberg–Marquardt
│   │   ├── fit.ts            # fitVoceParams / fitVoceParamsVpsc
│   │   ├── parser.ts         # CSV/whitespace/VPSC parsing & transform
│   │   ├── vpsc.ts           # VPSC deck formatting
│   │   ├── sampleData.ts     # bundled datasets
│   │   └── __tests__/engine.test.ts
│   └── utils/                # download, formatting, ticks
└── dist/                     # build output (generated)
```

---

## Data file notes

- First numeric row is used as data; a non-numeric first row is treated as the
  header. Lines starting with `#`, `//` or `!` are ignored.
- The first two numeric columns are used as strain and stress.
- "VPSC conversion (strain×3, stress÷3)" reproduces `gui.py::load_csv`; it is on
  by default when you load a file and off for the built-in sample.
- "Strain offset" subtracts a plastic-strain offset from the strain column.

---

## Notes on the original app

The Python project contains two inconsistent model descriptions (see
`MIGRATION_PLAN.md`). The web port keeps **both**: the standard σ₀/θ₀/θₛ/ε₀
form requested for the UI, and the exact VPSC form actually implemented in
`voce_model.py` (with VPSC parameter-deck export). Numerical-parity tests target
the real Python code.

## License

MIT — same as the original project.
