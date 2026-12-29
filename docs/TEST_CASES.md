# Test cases

**How these results were produced.** Every row was run by an automated script in headless Chromium with software WebGL (SwiftShader) on 14 Dec 2026, against a clean build of the final merged code (`npm ci`, `npm run build`). Rows marked *manual* need a person or a real GPU. The column **Demo laptop** is left for the team to fill in on the presentation laptop, because frame rates from software rendering say nothing about a real graphics card.

| # | Test | Expected | Actual (automated run) | Pass/Fail | Demo laptop |
|---|---|---|---|---|---|
| 1 | Fresh clone, `npm ci`, `npm run build`, open the page | Loads with no console errors | Build succeeds. Page loads with 0 console errors and 0 warnings | Pass | |
| 2 | Rotate, pan, zoom | All respond | Left drag rotated the camera; wheel changed the distance from 21.84 m to 16.90 m; right drag panned | Pass | |
| 3 | Zoom and tilt to the extremes | Stops at limits, never under the floor | Dragged fully up and down: lowest camera height 0.34 m. Distance stayed between 1.50 m and 30.02 m | Pass | |
| 4 | Resize, including very narrow | No stretching | 1366x768, 900x600, 400x800 and 1920x600: camera aspect always equalled canvas width/height (1.779, 1.5, 0.5, 3.2) | Pass | |
| 5 | Reset after moving | Original view returns | Start (11, 10, 16); after moving and pressing Reset (11.00, 10.00, 16.00). Reset previously went to (9, 8, 12); fixed at integration | Pass | |
| 6 | Perspective to orthographic and back | Same viewpoint; parallel lines stay parallel in ortho | Two parallel floor lines differ by 0.285 rad on screen in perspective and 0.000 rad in orthographic. Switching back returned to (11, 10, 16) | Pass | |
| 7 | FOV 30 and 90 | Visible change, no crash | Camera FOV read 30 then 90; no errors | Pass | |
| 8 | Click each object | Correct name in panel | 58 of 61 tagged objects were selected by a click on a visible pixel and showed their own name. The other 3 (Exit sign, two sanitisers) are not visible from the four preset views and were not clicked. One first click on the ceiling fan from the top view selected a neighbouring object; the fan itself was selected correctly from another view | Pass (with note) | |
| 9 | Click empty space; drag to rotate | Clears; dragging does not select | Click on a pixel with nothing behind it cleared the selection. A 60 px drag left the selection unchanged | Pass | |
| 10 | Count a single box | 24 vertices, 12 triangles | `BoxGeometry(1,1,1)`: 24 positions, 36 indices = 12 triangles. Whole scene counter: 654 meshes, 44,287 vertices, 35,870 triangles (equals the sum of the zone counts) | Pass | |
| 11 | Select an object, move camera | Model and world fixed, view changes | Reception desk vertex: Model (1.000, 0.040, 0.225) and World (-3.000, 0.080, 2.175) identical before and after "Ward view". View changed from (-3.704, 0.029, -21.721) to (-2.549, -3.365, 1.512) | Pass | |
| 12 | Press the door button repeatedly | No jumping or overshoot | Button pressed 7 times at 120 to 250 ms intervals. Left panel stayed between -1.200 m (open) and -0.400 m (closed); no frame moved more than the damping formula allows | Pass | |
| 13 | FPS with shadows on and off | Recorded, usable on demo laptop | Benchmark button works (see section "Performance" below). Software-rendered figures only; real laptop figure to be added | Pass (tool); laptop figure pending | |
| 14 | Fan spins with delta time | About 4 rad/s on Low | 3.6 rad in 1.5 s on Low (the speed eases up, so slightly under 4 rad/s x 1.5 s) | Pass | |
| 15 | Monitor blinks | Glow varies with time | `emissiveIntensity` swept 0.12 to 0.90 with a 2 s period | Pass | |
| 16 | Pause and resume | Everything animated stops; camera still works | Fan, monitor and CT table froze; camera still moved; key K resumed | Pass | |
| 17 | Animation speed independent of frame rate | Same result at any fps | Fan advance over 2 s of simulated time was 8.000 rad at 10, 30, 60 and 144 steps per second. Door position after 0.5 s was identical (1.0917) at all rates | Pass | |
| 18 | Hidden tab / long frame | No jump | A 5 s gap was clamped to 0.1 s; the fan advanced 0.4 rad | Pass | |
| 19 | Demo tour | Runs through the main building, north-wing corridor and all five annex departments, then ends at the full-site overview; user input interrupts it | Extended tour has not yet been run against this test case | Pending | |
| 20 | Screenshot button | Valid PNG | Downloaded a valid 1280x720 PNG | Pass | |
| 21 | Record video button | Valid WebM | Downloaded a valid VP9 WebM (checked with ffprobe) | Pass | |
| 22 | Keyboard shortcuts | Work | P (projection), C (CT scan, finishes by itself), O (door), F (fan), K (pause), T (tour) | Pass | |

## Performance (Benchmark button)

Press **Benchmark** in the Animation panel. It waits 2.5 s, measures 4 s with shadows on, then 4 s with shadows off, and restores your setting.

| Machine | GPU | Shadows ON (avg / lowest fps) | Shadows OFF (avg / lowest fps) | Shadow cost |
|---|---|---|---|---|
| CI container, software WebGL (not representative) | llvmpipe / SwiftShader | 4.9 / n.a. | 6.3 / n.a. | about 22 % |
| Demo laptop | | | | |

Scene size: 654 meshes, 44,287 vertices, 35,870 triangles; about 1,240 draw calls and 66,000 triangles per frame with the shadow pass.

## Known limitations found by testing
- Exit sign and the two sanitisers cannot be clicked from the four preset views; orbit the camera to reach them.
- Point lights do not cast shadows.
- The ceiling is one-sided, so it can only be selected from inside the room.
- Video recording needs a browser with `MediaRecorder` (Chrome, Edge, Firefox).
