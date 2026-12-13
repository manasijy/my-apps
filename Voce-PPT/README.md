# Crystal Plasticity Model Launcher — Web

A fast, fully client-side port of the Python desktop app (`cp_launcher.py`)
located at `D:\OneDrive\PythonWork\constitutiveEq\cp_laucher`.

The app preserves the Python models, equations, defaults, slider bounds and
numerical behavior while replacing Tkinter/Matplotlib with **Vite + React +
TypeScript + Tailwind CSS** and a hand-built interactive SVG plotter. It runs
entirely in the browser — no backend, no Python, no network access required.

## Models

| Model | Source | Parameters |
| --- | --- | --- |
| Voce base | `cp_launcher.py` → `curve_voce` | `g₀`, `gₛ`, `h₀`, `n` |
| Saturation evolution | `cp_launcher.py` → `curve_saturation_evolution` | `g₀`, `g_{s0}`, `h₀`, `n`, `m′`, `γ̇_{s0}` |
| Precipitation hardening | `cp_launcher.py` → `curve_precipitation` | `g₀`, `gₛ`, `h₀`, `n`, `aₚ`, `fₚ`, `rₚ`, `bₚ`, `cₚ` |

The full governing equations for the active model are shown above the plot.

## Features

- **Model selector** with the active governing equation displayed.
- **Live parameter sliders** with direct numeric value inputs, editable **min/max**
  slider limits (as in the Python app), and −/+ nudge buttons.
- Numeric fields accept negative numbers, decimals and intermediate states
  (`""`, `"-"`, `"1e"`, …) without snapping mid-edit.
- **Appearance controls** let you recolor the panels and the plot text
  independently, set the plot-area background, the live curve color and all five
  saved-curve colors, and add optional symbols (circle/square/triangle/diamond)
  with adjustable size on every curve. Text is a fixed, readable 18px everywhere
  (panels, ticks, legends and equation text).
- **Save curve (up to 5)** rendered as distinct colored dashed lines with legend
  summaries; when full, the next save replaces curve 5 (Python `replace_last`).
- **Clear saved** and **Reset** (restore defaults for the active model).
- **Export PNG** at 2× resolution with axes, gridlines, legend and all curves.
- Per-model parameter/bounds state is retained while switching models; it resets
  only on page reload or an explicit Reset.
- Proper HTML entities / `<sub>`/`<sup>` math rendering (no raw `\uXXXX` or
  visible underscores).

## Using the app

The interface has two columns: the **left** column holds the model selector,
parameter sliders and appearance controls; the **right** column holds the
governing equations, the live plot and the saved-curve list (and scrolls
independently when its content is taller than the window).

1. **Choose a model** from the selector at the top-left. The governing equations
   for the active model appear in the top-right panel.
2. **Adjust parameters** with a slider, by typing into the numeric field, with
   the − / + nudge buttons, or by editing the `≥` (min) and `≤` (max) slider
   limits. The live curve updates instantly.
3. **Save curves** to pin up to five dashed comparisons. Once five are saved,
   the next save replaces curve 5. **Clear saved** removes them all and
   **Reset** restores the active model's defaults.
4. **Style the app** in the Appearance panel (left, below Parameters): panel text
   color, plot text and background colors, live and saved curve colors, and
   optional curve symbols with adjustable size. Text size is fixed at 18px.
5. **Export PNG** from the plot header to download a 2× image containing the
   axes, grid, legend and all visible curves.

## Precipitation hardening — important details

The model combines two precipitation contributions. They are **added together**,
not selected from a menu:

| Contribution | Equation | Active when | Default |
| --- | --- | --- | --- |
| Cutting | `g_p^cut = a_p · √(f_p · r_p / b_p)` | `a_p > 0` | on (`a_p = 1`) |
| Bowing | `g_p^bow = c_p · G_m · b_m / (L − 2 r_p)` | `c_p > 0` | off (`c_p = 0`) |

with `L = r_p / f_p` when `f_p > 0` (otherwise `L = 1e6`), `G_m = 26`, and
`b_m = 0.25`.

The total is `g_p = g_p^cut + g_p^bow`, and the effective initial strength
`g_0^eff = g_0 + g_p` is what enters the Voce denominator `g_s − g_0^eff`.

Because the default `c_p = 0`, **only the cutting term contributes** until you
raise `c_p` above zero. The governing-equation panel shows both component
equations, the combined `g_p` equation, `L`, and `g_0^eff`.

## Quick start (development)

```bash
npm install
npm run dev
```

Open the printed local URL.

## Test and build

```bash
npm run test      # Vitest numerical-parity suite (13 tests)
npm run build     # tsc --noEmit + vite build → dist/
```

The parity tests load `src/engine/__tests__/reference.json`, which was generated
from verbatim copies of the Python functions (using the project's own NumPy), and
assert agreement within `1e-6`.

## Run the compiled app offline

After `npm run build`, the `dist/` folder is self-contained. It must be served
over `http://` (browsers block ES modules from `file://`).

- **Windows:** double-click `Start-App.bat`.
- **macOS / Linux:** `./start-app.sh`
- **Any OS:** `node serve-dist.mjs` (default `http://localhost:4173`; set `PORT`
  to change). Then open the URL.

`Start-App.bat` / `start-app.sh` start `serve-dist.mjs` and open the browser.
Closing the server window/process stops it.

## Share or host the `dist/` folder

`vite.config.ts` sets `base: './'`, so `dist/index.html` references relative
`./assets/...` paths and works from any sub-path.

- **GitHub Pages:** push the contents of `dist/` to your Pages branch/folder
  (or use an action that uploads `dist`). No extra configuration is required
  because all asset URLs are relative.
- **Any static host** (Netlify, Vercel static, S3, nginx, IIS, a USB drive with a
  tiny local server): just serve the `dist/` directory.

## Project structure

```text
src/
  engine/                 # Pure TypeScript physics (no React/UI imports)
    types.ts              # ParamSpec / ModelDefinition / ModelOutput types
    math.ts               # NumPy-compatible linspace
    models/
      voce.ts
      saturation.ts
      precipitation.ts
    registry.ts           # model list, defaults, bounds, grouping
    index.ts
    __tests__/
      parity.test.ts
      reference.json      # Python-generated reference values
  components/
    AppearanceControls.tsx # panel & plot theme controls
    ModelSelector.tsx
    EquationPanel.tsx
    MathText.tsx
    NumberField.tsx
    ParameterSlider.tsx
    Plot.tsx              # interactive SVG plot + PNG export
  lib/format.ts
  lib/theme.ts            # panel/plot theme types and defaults
  App.tsx
  main.tsx
  index.css
serve-dist.mjs
Start-App.bat
start-app.sh
MIGRATION_PLAN.md
```

## Provenance

The original Python project was inspected read-only and was **not modified**.
See `MIGRATION_PLAN.md` for the file/model/control mapping.
