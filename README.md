# 3D Hospital Scene

Computer Graphics group practical, **Question 04: 3D Modelling** (design a functional hospital scene).

A navigable 3D hospital built in the browser with JavaScript and **Three.js** (Option A of the practical). Every object is built from primitive geometry (boxes, cylinders, spheres, tori, planes): no downloaded 3D models. The scene has **62 selectable objects in 11 zones** (about 36,000 triangles): reception, clinical equipment, fixtures, ward, emergency bay, radiology (CT scanner), nurses' station, signage, safety equipment, ward extras, and the room itself.

## Requirements
- Node.js **20.19 or newer, or 22.12 or newer** (LTS recommended). It includes npm. Check with `node -v`.
- A current Chrome, Edge or Firefox with WebGL 2 (test at https://get.webgl.org/webgl2/). Chrome or Edge are recommended for video recording.
- Git (only to clone the repository).

## Run (exact steps)
```
git clone https://github.com/Daniel-Kinara/cg-hospital-scene.git
cd cg-hospital-scene
npm ci
npm run dev
```
Open the address printed in the terminal (normally http://localhost:5173).
`npm ci` installs the exact versions from `package-lock.json` (Three.js 0.187, Vite 8).

Production build: `npm run build`, then `npm run preview` and open the printed address.
Do not open `index.html` by double-clicking: the page needs the local server.

If a dependency problem appears, delete the `node_modules` folder and run `npm ci` again.

## Controls

| Action | How |
|---|---|
| Rotate / pan / zoom | Left drag / right drag / mouse wheel |
| Walk | W A S D or arrow keys (Shift = faster) |
| Camera views | Buttons: Reset, Top view, Reception view, Ward view, Hide front wall |
| Select an object | Click it (info panel shows name, description, owner, size); click empty space or Esc to clear |
| Projection | Perspective / Orthographic buttons (key **P**); FOV slider |
| Coordinates | Select an object: Model, World, View, NDC and pixel values of one vertex |
| Lighting | Ambient, sun, ceiling lights, shadows, textures, intensity |
| View tools | Axes (**X**), department labels (**L**), CT scan (**C**), wireframe, recount |
| Animation | Door (**O**), fan Off/Low/High (**F**), pause/resume (**K**), speed 0.25x to 2x, demo tour (**T**) |
| Performance | FPS readout and Benchmark button (shadows on and off) |
| Backup media | Save screenshot (PNG), Record video (WebM, stops at 2 minutes) |
| Help panel | **H** |

## What is where

| Path | Contents | Member |
|---|---|---|
| `src/main.js`, `src/core/context.js`, `helpers.js`, `builders.js` | wiring, shared helpers and building blocks | 1 |
| `src/ui/stats.js` | vertex and polygon counter, per-zone counts | 1 |
| `src/scene/room.js`, `src/core/layout.js` | room shell, floor plan, scale | 2 |
| `src/camera/navigation.js` | camera movement, limits, resize, reset | 3 |
| `src/camera/projection.js` | projection switch, FOV, coordinate panel | 4 |
| `src/models/reception.js` | reception desk, computer, chair, seats, coffee table | 5 |
| `src/models/clinical.js` | hospital bed, wheelchair, IV stand, trolley | 6 |
| `src/models/fixtures.js` | cabinet, water dispenser, plant, sliding door | 7 |
| `src/models/ward.js` | bedside locker, curtain, sink, waste bin | 8 |
| `src/models/wallCeiling.js` | wall clock, notice board, ceiling lights, blinds, fan | 9 |
| `src/lighting/lighting.js` | lights, shadows, colours, textures | 10 |
| `src/ui/interface.js`, `src/style.css` | click to select, info panel, help panel, layout | 11 |
| `src/animation/animations.js` | door, fan, monitor, clock, tour, FPS, benchmark, screenshot, video | 12 |
| `src/models/emergency.js`, `radiology.js`, `nursesStation.js`, `signage.js`, `safety.js`, `wardExtras.js`, `src/core/layoutExtras.js` | added departments and equipment | 1 |
| `src/ui/viewTools.js`, `src/animation/extrasAnimation.js` | view tools, CT scan, live ECG | 1 |

Coordinates: 1 unit = 1 metre, +Y up, +Z towards the entrance, origin at the centre of the floor.

## Documents
- Technical report: `docs/REPORT.md` (figures in `docs/figures/`)
- Test cases and results: `docs/TEST_CASES.md`
- Presentation plan and questions: `docs/PRESENTATION.md`
- Citations and credits: `docs/CREDITS.md`
- Backup screenshots: `public/screenshots/`

## Troubleshooting
| Problem | Fix |
|---|---|
| Blank page | Press F12, read the Console. Check WebGL 2 at the link above and update the browser. |
| `npm: command not found` | Install Node.js LTS, then close and reopen the terminal. |
| PowerShell says scripts are disabled | Use Command Prompt or Git Bash in the VS Code terminal. |
| Very low frame rate | Turn Shadows off in the Lighting panel, or use a browser with hardware acceleration enabled. |
| Port already in use | Vite picks the next free port; use the address it prints. |