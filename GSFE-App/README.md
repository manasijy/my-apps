# GSFE MD Explorer

An interactive, offline-first 3D molecular-dynamics explorer of the **generalized
stacking-fault energy (GSFE)** and the **resolved shear stress** of FCC, BCC and HCP
crystals. Drag the shear displacement and watch 108 atoms glide across the slip
plane while the γ(u) and τ(u) curves update in real time.

## Features

- **Materials:** Al (FCC), Fe (BCC), Mg (HCP), Ti (HCP) with real lattice constants,
  atomic radii and cohesive energies.
- **Slip systems:** FCC {111}<11-2>, BCC {110}<111>, HCP (0001)<10-10>.
- **Interatomic models:** Lennard-Jones (12-6), Morse, and a Finnis–Sinclair-style
  embedded-atom model (EAM).
- **3D viewport:** instanced-sphere atoms, distinct lower/upper halves with bright
  interface layers, translucent slip plane, Burgers-direction arrow, periodic box
  wireframe, optional ghost periodic images, adjustable atom radius, orbit/zoom/pan.
- **z-relaxation toggle:** compare the rigid shear against the z-relaxed geometry to
  see the upper half dilate as atoms climb over one another.
- **Synchronized plots:** γ(u) (mJ/m²) and τ(u) (GPa) with a live cursor, semantic
  vertical gridlines at integer u/b, a header readout of the exact current u/b, γ(u)
  and τ(u), pill callouts for γ<sub>usf</sub>, γ<sub>isf</sub> (when present) and
  τ<sub>max</sub>, and click/drag scrubbing of the 3D shear directly on the chart.
- **Shear controls:** slider, numeric entry, Play/Pause animation, selectable playback
  speed (0.1× / 0.25× / 0.5× / 1×), jump to γ<sub>usf</sub> / γ<sub>isf</sub>, and reset.
- **Wide supercells:** every lattice exposes at least 6 atomic columns across the
  shear direction (18 atoms per layer, 108 atoms total).
- **Hard-sphere atom sizing:** the atom display radius defaults to 0.44·d<sub>NN</sub> so
  neighbouring planes visually touch, while the true lattice spacing is unchanged.
- **Desktop workspace:** a compact left control sidebar, the 3D viewport, and the two
  plots filling the full height of the right panel; on narrower screens the panels
  stack (viewport, plots, controls).

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

### Production / offline

```bash
npm run build      # type-check + bundle into dist/
npm run serve      # dependency-free static server on http://127.0.0.1:4173
```

Or launch the packaged app:

- **Windows:** double-click `Start-App.bat`
- **macOS / Linux:** `./start-app.sh`

The server uses `PORT`/`HOST` environment variables if you want a different address,
and opens a browser automatically (`NO_OPEN=1` disables that).

## Tests

```bash
npm test
```

The Vitest suite (72 tests) checks:

- slab construction: 6 layers, 18 atoms per layer, at least 6 atom columns along
  X, first-neighbour distance, periodic wrapping and uniform layer spacing;
- potentials: attraction near the equilibrium distance, force ↔ −dE/dr agreement,
  and a smooth taper to zero at the cutoff;
- solver: zero reference energy, periodic and non-negative γ(u), τ = dγ/du,
  analytic forces vs. finite differences, an intrinsic fault near u = b for
  close-packed metals, and upper-half dilation at γ<sub>usf</sub>;
- z-relaxation continuity: for Al, Fe, Mg and Ti the converged relaxed path has
  `max_i |F_iz| < 1e-5` eV/Å at every grid point and no abrupt per-step Δz jumps
  across the 160 steps per Burgers vector.

## Physics model

- Six atomic layers; the slip plane lies between layers 2 and 3. The upper half
  (`layer >= 3`) is displaced by `u` along the slip direction, with periodic boundary
  conditions in the plane.
- `γ(u) = [E(u) − E(0)] / A`, `τ(u) = −(1/A) Σ_upper F_x`, with
  `1 eV/Å² = 16021.766 mJ/m²` and `1 eV/Å³ = 160.21766 GPa`.
- Interatomic interactions use only the first-neighbour shell (cutoff set between the
  first and second shells) to remove residual stresses in the perfect crystal.
- **Energy and stress are evaluated on the rigid (unrelaxed-z) configuration**, so the
  γ(u) landscape and τ = dγ/du are exact and periodic. z-relaxation is applied only to
  the displayed geometry (and the reported Δz dilation) to keep the visualization
  physically meaningful without corrupting the energy landscape.
- **z-relaxation** uses a constrained z-only Newton–Levenberg–Marquardt minimiser
  on a fine grid (160 steps per Burgers vector, up to 150 iterations per point).
  The bottom layer is fixed, the top two layers translate rigidly together
  (`Σ F_iz = 0` over the grip), and all interior layers relax freely in z. Each
  point warm-starts from the previous relaxed state, with a cold fallback if it
  does not reach `max_i |F_iz| < 1e-5` eV/Å. A periodic, slope-limited projection
  then smooths the *display* profile (≤ 0.02 Å per grid step) so that genuine
  branch switches do not appear as abrupt jumps while scrubbing or playing; the
  raw γ(u) and τ(u) curves are unaffected.
- Energies are scaled to give physically plausible γ values for the toy potentials;
  the goal is qualitative insight, not quantitative materials design.

## Project layout

```
index.html
src/
  App.tsx
  main.tsx
  index.css
  engine/
    materials.ts        # material + slip-system data and getters
    potentials.ts       # LJ, Morse, EAM and the cutoff taper
    slabs.ts            # periodic slab builder + neighbour-shell detection
    mdSolver.ts         # forces, z-relaxation, γ(u)/τ(u) curve and analysis
    __tests__/          # Vitest suites
  components/
    Viewport3D.tsx      # three.js atomic slab
    GsfeStressPlot.tsx  # SVG dual-axis γ/τ plot
    ControlPanel.tsx    # material / model / shear / visual controls
serve-dist.mjs          # dependency-free static server
Start-App.bat           # Windows launcher
start-app.sh            # macOS / Linux launcher
```

## Notes and limitations

- The BCC slab models the primary {110}<111> system. The {112}<111> twinning variant
  from the original plan is intentionally omitted because its sheared stacking does
  not preserve the first-neighbour distance on the (110)-derived surface net used
  here, which would make the slab unphysical. The code structure (`SlipSystem` with
  `stacking`/`dzScale`) is ready for a dedicated (112) surface net if desired.
- With single-shell pair potentials, different close-packed stackings are nearly
  degenerate, so γ<sub>isf</sub> is very small (near zero) for LJ/Morse. The EAM model and the
  fuller long-range γ(u) shape still illustrate the qualitative behavior.
- The EAM implementation is a simplified Finnis–Sinclair form used for visualization,
  not a published parameterization.

