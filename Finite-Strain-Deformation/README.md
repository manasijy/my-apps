# Finite-Strain-Deformation

Interactive continuum-mechanics workbench for finite-strain kinematics, polar decomposition, finite strain measures, and Piola–Kirchhoff stress tensors. Built with React, TypeScript, Vite and Three.js (`@react-three/fiber` + `@react-three/drei`).

## Tech stack
- Vite + React + TypeScript (strict)
- Three.js via `@react-three/fiber` and `@react-three/drei`
- Pure TypeScript math engine in `src/engine/` (no React/Three imports)
- Vitest unit tests in `src/engine/__tests__/`

## Modules

### 1 · Strain — Kinematics & Polar Decomposition
- Editable `F`, `R`, `U`, `V` matrices with live bidirectional synchronization (3-decimal number formatting).
- `F → R, U, V` via right/left polar decomposition (`U = √C`, `V = √B`, `R = F U⁻¹`).
- `U → F = R U` and `V → F = V R` (symmetry and positive-definiteness enforced).
- `R` editing projects onto `SO(3)` (polar/SVD projection) while keeping `U` or `V` fixed; Euler sliders `θx, θy, θz` drive the same relation.
- Velocity gradient `L = Ḟ F⁻¹` with rate-of-deformation `D` and spin `W`, using either an incremental step (`Ḟ = (F − F_prev)/Δt`) or total-from-reference (`Ḟ = (F − I)/Δt`) rate.
- Green–Lagrange `E`, Euler–Almansi `e`, material Hencky `H = ln U`, spatial Hencky `h = ln V`, principal stretches and logarithmic strains, and `J = det F` with a warning badge whenever `det F ≤ 0`.
- 3D viewport with OrbitControls, coordinate triad, reference ghost and deformed body; toggle between cuboid (face grids + corner nodes) and ellipsoid (meridians/parallels).
- Deformation progress slider with Play/Pause animating `F(t) = I + t(F − I)`, plus preset deformations that animate from the identity.

### 2 · Stress — Piola–Kirchhoff Stress Tensors
- `F` can be synced with the Strain module or kept independent (editable matrix, stretch/shear/rotation sliders, and presets).
- Cauchy input modes: hold `σ` constant (default), hold PK2 `S` constant, or a compressible neo-Hookean response `S = μ(I − C⁻¹) + λ ln J C⁻¹` with adjustable `μ`, `λ`.
- Live outputs:
  - PK1 `P = J σ F⁻ᵀ` with an explicit symmetric/asymmetric badge and asymmetry magnitude.
  - PK2 `S = J F⁻¹ σ F⁻ᵀ = F⁻¹ P`.
  - Scalars `J`, von Mises `σ_vM`, hydrostatic pressure `p = −tr σ / 3`, principal stresses.
- 3D traction arrows on the deformed faces: Cauchy traction `t = σ n` (emerald) versus nominal traction `t₀ = P N` (cyan).
- Presets for uniaxial tension, pure shear, hydrostatic pressure, biaxial tension, and combined shear + tension.

## Run in development
```bash
npm install
npm run dev
```

## Run tests
```bash
npm run test
```
The engine test suite covers polar decomposition accuracy, orthogonality/properness, SPD stretches, bidirectional round-trips, exact uniaxial and rigid-rotation strain values, and PK1/PK2 transformations.

## Build
```bash
npm run build
```
Runs `tsc --noEmit` and produces `dist/` (configured with `base: './'` for static hosting such as GitHub Pages).

## Run the built app offline (no Python required)
After building:
```bash
node serve-dist.mjs
```
Or double-click:
- Windows: `Start-App.bat`
- macOS/Linux: `start-app.sh` (make executable once: `chmod +x start-app.sh`)

The server hosts `dist/` at http://127.0.0.1:4173 and opens your browser.

## Share as an offline bundle
Share these items together (Node.js required on the target machine):
- `dist/`
- `serve-dist.mjs`
- `Start-App.bat`
- `start-app.sh`
- `README.md`

No internet access is needed at runtime.

## Conventions
- Row-major 3×3 matrices, right-handed Cartesian frame.
- Polar decomposition: `F = R U = V R`, with `R ∈ SO(3)`, `U`, `V` symmetric positive-definite.
- Euler angles for the rotation sliders use `R = Rz(γ) Ry(β) Rx(α)`.
- Stress units are MPa; `dt` is in seconds, so `L` is in s⁻¹.
