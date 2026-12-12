# Metallic Crystal Explorer (Web)

A fast standalone web port of the Python/PySide6 Metallic Crystal Explorer, preserving the original crystallographic math and conventions.

## Features (ported)

- Crystal systems: **FCC**, **BCC**, **HCP**, **BCT** (same basis/definitions).
- Lattice parameters: editable `a` and `c/a` (c/a locked for cubic).
- 3D viewport (Three.js / React Three Fiber, Z-up, OrbitControls with damping, reset).
- Cell outline, atom spheres (diameter as % of `a`, default 5%), and crystallographic axes (`a,b,c` or HCP `a1,a2,a3,c`).
- Planes: Miller `(hkl)` / Miller–Bravais `(hkil)` with `h+k+i=0` validation; intercept convention with parallel-translation fallback; color + opacity.
- Directions: Miller `[uvw]` / Miller–Bravais `[uvtw]` with `u+v+t=0`; rendered as corner-origin rays; color.
- Interstitial sites: tetrahedral/octahedral markers with per-cell counts (FCC 8/4, BCC 12/6, HCP 12/6, BCT 12/6). HCP uses a periodic, boundary-neighbour-aware Voronoi/circumcenter search.
- Hover readout: fractional and Cartesian (Å) coordinates.
- Save 3D view to PNG.
- All state persists across control changes; Reset restores defaults.

## Run the ready-built app (offline, no install)

Requires **Node.js 20+** (Node 22 LTS recommended).

1. Extract the folder.
2. Start:
   - **Windows:** double-click `Start-App.bat`.
   - **macOS/Linux:** `chmod +x start-app.sh && ./start-app.sh`
   - **Manual:** `node serve-dist.mjs`
3. Open http://localhost:4173/ (auto-opens on Windows).

Do **not** double-click `dist/index.html` (module loading is blocked on `file://`).

## Share the minimal package

Zip and share: `dist/`, `serve-dist.mjs`, `Start-App.bat`, `start-app.sh`, `README.md`.

## Build from source

```bash
npm install
npm run test
npm run build
npm run preview -- --open   # or: node serve-dist.mjs
```

## Tech

React 19 + TypeScript + Vite, Tailwind CSS, three.js / @react-three/fiber / @react-three/drei, Vitest. Math/geometry lives in `src/engine/` (no React dependency).

## Notes

- HCP uses the app's 60° basal direct basis and the README-documented Miller–Bravais conversions; the hexagonal prism is centered on the basal hexagon center.
- Direction overlays are rays from a lattice corner (signed). Plane overlays keep the intercept plane when it cuts the cell, else translate parallel through the cell center.
- Void markers are visualization aids; boundary-shared markers may be drawn more than once (effective per-cell counts are shown).
