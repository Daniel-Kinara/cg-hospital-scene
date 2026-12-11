# 3D Hospital Scene
Computer Graphics group practical, Question 04: 3D Modelling.

## Requirements
- Node.js 22.12 or newer (LTS recommended), which includes npm
- A current Chrome, Edge or Firefox browser with WebGL 2

## Run
    git clone https://github.com/Daniel-Kinara/cg-hospital-scene.git
    cd cg-hospital-scene
    npm ci
    npm run dev
Open the URL printed in the terminal (normally http://localhost:5173).

Production build: `npm run build` then `npm run preview`.
Do not open `index.html` by double-clicking; it needs the local server.

## Stack
JavaScript (ES modules), Three.js 0.187, Vite 8. Exact versions are in `package-lock.json`.

## Structure
| Path | Contents | Member |
|---|---|---|
| src/main.js, src/core/ | wiring and shared helpers | 1 |
| src/scene/, src/core/layout.js | room and floor plan | 2 |
| src/camera/ | navigation, projection | 3, 4 |
| src/models/ | objects | 5-9 |
| src/lighting/ | lights and textures | 10 |
| src/ui/ | interface, geometry counter | 11, 1 |
| src/animation/ | animation | 12 |

Credits: docs/CREDITS.md. Report: docs/REPORT.md. Tests: docs/TEST_CASES.md.
