# Crystal Orientation Viewer (Web)

Standalone offline-capable web port of `D:\MyApps\CrystalOrientationViewer` (WPF/.NET), preserving the original crystallographic math and UI workflows.

## Tech stack
- Vite + React + TypeScript + Tailwind CSS
- Three.js via `@react-three/fiber` + `@react-three/drei` (Z-up, right-handed)
- Pure TypeScript math engine in `src/engine/` (no React/Three deps)
- Vitest unit tests in `src/engine/__tests__/`

## Run in development
```bash
npm install
npm run dev
```

## Run tests
```bash
npm run test
```

## Build
```bash
npm run build
```
Produces `dist/`.

## Run the built app offline (no Python required)
After building, you can run locally with Node:
```bash
node serve-dist.mjs
```
Or double-click:
- Windows: `Start-App.bat`
- macOS/Linux: `start-app.sh` (make executable once: `chmod +x start-app.sh`)

The server hosts `dist/` at http://localhost:4173 and opens your browser.

## Share as an offline bundle
Share these items together (Node.js required on the target machine):
- `dist/`
- `serve-dist.mjs`
- `Start-App.bat`
- `start-app.sh`
- `README.md`

No internet access is needed at runtime.

## Notes
- Orientation uses Bunge ZXZ: `A = Rz(phi1) * Rx(Phi) * Rz(phi2)` (crystal -> sample).
- Sample frame: RD = X, TD = Y, ND = Z (Z-up). Camera motion never changes orientation.
- Pole figures use antipodal upper-hemisphere projection (equal-area / equal-angle).
