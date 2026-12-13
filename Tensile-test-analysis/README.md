# Tensile & Kocks–Mecking Analysis (client-side web app)

A fast, standalone, **offline-capable** port of three scripts from
`D:\OneDrive\PythonWork\tensileDataAnalysis`:

- `TensileDataAnalysis.py` — engineering → true stress/strain, elastic modulus, 0.2 % offset yield, polynomial σ(εp) fit, θ curve;
- `TensileTestAnalysis2.m` — MATLAB reference for the interactive elastic-region fit and yield detection;
- `Get_KM_params.py` — Stage III linear regime detection, θ–σ fit, saturation stress / initial hardening, and the k₁ / k₂ Kocks–Mecking parameters from the author's workbook constants.

**No source files were modified.** Everything new lives in this folder.

---

## Quick start

```bat
npm install
npm run dev        # development server (Vite)
```

Or use the built, offline version:

```bat
npm run build
node serve-dist.mjs              # http://localhost:4173/
REM Windows:  double-click Start-App.bat  (opens the browser automatically)
REM Linux/macOS: ./start-app.sh
```

`Start-App.bat` keeps its console window open if anything goes wrong (Node.js
missing, build failure, port already in use), so you can read the error. It
opens `http://localhost:4173/` in your default browser as soon as the server
is ready. To stop the app, press **Ctrl+C** in that console window.

`serve-dist.mjs` uses only Node.js built-ins — it needs **no npm install** when
`dist/` is already built. `PORT` and `HOST` environment variables are honoured.

### Static hosting / GitHub Pages

`vite.config.ts` sets `base: './'`, so `dist/index.html` references
`./assets/...` relatively. Copy the entire `dist/` folder to any static host
(GitHub Pages, Netlify, S3, IIS, nginx, a USB stick) and open `index.html`
through a local server. There is no backend, no API calls and no runtime CDN
dependency.

---

## Features

### Tab 1 — Tensile Data Analysis
- Load CSV/TXT with auto-detected `,`/`;`/TAB delimiters, header names, unit
  selectors (strain mm/mm or %, stress MPa or GPa) and column selectors; two
  real experimental sample datasets are bundled and load out of the box.
- Elastic modulus fit: drag on the plot **or** paired min/max numeric inputs;
  "Reset to 100 MPa upper stress" reproduces the original script's selection.
- Elastic fit line, 0.2 % offset line (fixed at 0.2 %), yield and UTS markers
  on the plot. The engine still exposes both yield conventions; the UI uses
  the physically correct MATLAB form.
- Engineering curve, true σ–ε / σ–εp truncated at UTS, and θ = dσ/dεp hardening
  views; polynomial order 1–9 with an optional fitted-curve overlay;
  Hollomon n/K extra readout. Zoom only with **Ctrl + scroll wheel** (up = in,
  down = out); pan by dragging with the **right mouse button**; double-click to
  reset. The hover data reader is fixed below the plot. Left-drag still
  selects the elastic/Stage III fit range.
- Summary card with E, intercept, R², σy, εy, UTS (eng & true), e_u, n, K;
  CSV export of processed curves **and** parameters; PNG/SVG plot export.
- Hover crosshair/tooltips, gridlines, axis labels with units, configurable
  curve/fit/marker colours.

### Tab 2 — Kocks–Mecking Hardening Analysis
- Automatically receives the σ–εp curve from Tab 1 (with a source status card);
  optionally loads a standalone σ–εp CSV.
- Editable M, μ, b (nm or m) and α; differentiation modes: reference
  polynomial + √ fit with `numpy.gradient`, Savitzky–Golay derivative, or
  finite differences with optional smoothing; adjustable kernel width.
- Interactive θ vs σ−σ₀ / σ / εp plot; drag or numeric min/max to select the
  Stage III linear regime; regression overlay updates live.
- "Auto-detect" button reproduces `Get_KM_params.py`'s Mexican-hat convolution
  heuristic and its four thresholds.
- Readouts: k₁ (1/m and 1/nm), k₂, slope a, intercept θ₀, R², σs, point count;
  CSV export of results + curves; PNG/SVG plot export.

**Typography:** fixed 18 px base across panels, controls, equations, tables and
plot labels (no font-size sliders). Dark scientific theme `#070b14` / `#0f172a`.

---

## Mathematics implemented

| Quantity | Formula |
|---|---|
| Elastic fit | OLS over strain[0 : argmin&#124;σ−σ_upper&#124;] |
| 0.2 % yield | point minimising &#124;σ − [E(ε−f) + b]&#124;, f = 0.002 |
| True strain/stress | ε = ln(1+e), σ = s(1+e) |
| True plastic strain | εp = ε − σ/E |
| σ(εp) fit | Σ aₖεpᵏ + h√(0.001+εp) + i, order 1–9 |
| Hardening rate | θ = dσ/dεp (`numpy.gradient` semantics, edge_order 1) |
| KM x-axis | σ−σ₀ where σ₀ = fitted σ at yield (KMX in the scripts) |
| Stage III fit | a, b = OLS(θ vs x) over closest points to [xmin, xmax) |
| Saturation / initial hardening | σs = −b/a, θ₀ = b |
| KM constants | M = 3.01, μ = 27000 MPa, b = 2.86e−10 m, α = 0.3 |
| k₁, k₂ | k₁ = 2θ₀/(M²αμb), k₂ = −2a/M |

The σ(εp) model is linear in its coefficients, so the engine uses an exact
column-scaled, pivoted Householder QR least-squares solve — equivalent to
MATLAB `fit`. See `MIGRATION_PLAN.md` for the full audit, discrepancy
resolutions and UI mapping.

---

## Tests & verification

```bat
npm run test       # 22 Vitest numerical-parity assertions
npm run build      # TypeScript check + Vite build (0 errors, 0 warnings)
```

`src/engine/__tests__/reference.json` contains reference values regenerated
from the original raw workbook using read-only Python re-implementations of
the three scripts. E, yield, UTS and true curves match to 1e-9…1e-12; θ and
KM parameters (including k₁/k₂) match to ≤1e-6 for identical selection ranges
and material constants.

Project layout:

```
src/engine/            pure TypeScript math (no React)
  csv.ts               CSV/TXT loading, units, export helpers
  mathUtils.ts         QR least squares, numpy.gradient, convolution
  tensile.ts           elastic fit, yield, true conversion, Hollomon
  polyfit.ts           polynomial + √ fit
  kocksMecking.ts      θ, KM plot, auto window, k₁/k₂
  __tests__/           Vitest parity tests + reference.json
src/components/        React UI (Plot, TensileTab, KMTab, ui primitives)
src/data/              bundled sample CSV datasets
MIGRATION_PLAN.md      full source audit and mapping
serve-dist.mjs         dependency-free static server
Start-App.bat / start-app.sh
```
