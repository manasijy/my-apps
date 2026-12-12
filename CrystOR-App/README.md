# CrystOR App

An interactive 3D web app for crystallography and orientation relationships. It contains two modules:

- **M1 - Bravais Lattice & Crystallographic Orientation Viewer**: all 14 Bravais lattices, lattice-parameter editing, Bunge Euler rotation, and multiple Miller/Miller-Bravais planes and directions. Hexagonal lattices display a full HCP prism with the 17-atom motif.
- **M2 - Parent-Child Orientation & Variant Viewer**: compare a parent crystal with a child crystal for phase-transformation orientation relationships or deformation twins. Select symmetry variants, animate the rigid lattice rotation, and read the rotation matrix, Bunge Euler angles, axis-angle pair, twin disorientation, and K1/eta1 features.

This is a static Vite/React app. It does not need a database or backend.

## Requirements

- **Node.js 20.19+ or 22.12+** (Node 22 LTS recommended)
- npm (included with Node.js)
- A WebGL-capable browser: Chrome, Edge, Firefox, or Safari

## Option 1 - Run the ready-built app (recommended for sharing)

The `dist/` folder in this package is already built and ready to run. You only need Node.js; no `npm install` is required.

1. Install Node.js from <https://nodejs.org/> if it is not already installed.
2. Extract the zip folder.
3. Start the app:
   - **Windows:** double-click `Start-App.bat`.
   - **macOS/Linux:** run `./start-app.sh` in a terminal (first run: `chmod +x start-app.sh`).
   - **Manual:** open a terminal in this folder and run:

     ```bash
     node serve-dist.mjs
     ```

4. The browser opens at <http://localhost:4173/>. If it does not open automatically, open that address manually.
5. Close the terminal window (or press `Ctrl+C`) to stop the local server.

The launcher uses the included `serve-dist.mjs`, a dependency-free local static server. It does not download packages and works offline.

To let Vite serve the prebuilt `dist/` folder instead, run the following after `npm install`:

```bash
npm run preview -- --open
```

> Do **not** double-click `dist/index.html`. Browsers block JavaScript modules loaded from `file://` URLs, so the app must be served over HTTP.

## Option 2 - Install from source and build

Use this option if you want to modify the app.

```bash
npm install
npm run dev
```

Open the printed URL (normally <http://localhost:5173/>). Changes reload automatically.

Create a fresh production build with:

```bash
npm run build
npm run preview -- --open
```

The build output is written to `dist/`.

## Usage

Use the sidebar (desktop) or the module dropdown (small screens) to switch modules.

### M1 - Bravais Lattice & Orientation

- Choose a Bravais lattice and edit its constrained lattice parameters.
- Rotate the crystal with the Bunge Euler angle controls.
- Add planes and directions with Miller indices `(hkl)` / `[uvw]` or Miller-Bravais indices `(hkil)` / `[uvtw]`.
- Toggle item visibility, change colours, and remove items.
- Use the viewport controls to orbit/zoom and the **Reset view** button to restore the camera.

### M2 - Parent-Child Orientation

- Pick a variant family:
  - phase-transformation orientation relationships (Kurdjumov-Sachs, Nishiyama-Wassermann, Burgers, Pitsch, Zr/Ti hydride ORs), or
  - deformation twins for Mg, FCC, Ti, and Zr.
- Choose a symmetry variant from the variant list.
- Switch between **Overlaid** and **Side-by-side** views.
- Use the alignment slider or **Play/Pause** to animate the child lattice into the parent frame.
- Inspect the rotation matrix `R`, Bunge Euler angles, axis-angle pair, and (for twins) the disorientation and K1/eta1 features.
- Twin views show the K1 plane and eta1 direction for both parent and child crystals, plus the rotation axis.

All state is in memory only; refreshing the page resets the view.

## Sharing this package

Zip the project folder while excluding `node_modules/` and `.git/`. The included `dist/` folder is already built, so the recipient only needs Node.js to serve it. If you rebuild, run `npm run build` again before zipping.

## Troubleshooting

- **"npm is not recognized"**: Install Node.js and reopen the terminal.
- **Blank page**: Make sure you opened the app through the local server URL, not `dist/index.html`.
- **Port already in use**: Vite will offer another port, or run `npm run dev -- --port 5174`.
- **WebGL warning/error**: Update your browser or enable hardware acceleration.
- **Install problems**: Delete `node_modules/` and run `npm install` again.

## Tech stack

React 19, TypeScript, Vite 8, Tailwind CSS 4, three.js / React Three Fiber, and Vitest.

## Development checks

```bash
npm run test
npm run build
```
