# Test cases
| # | Test | Expected | Actual | Pass/Fail |
|---|---|---|---|---|
| 1 | Fresh clone, `npm ci`, `npm run dev` | Loads with no console errors | | |
| 2 | Rotate, pan, zoom | All respond smoothly | | |
| 3 | Zoom and tilt to the extremes | Stops at limits, never under the floor | | |
| 4 | Resize the window, including very narrow | No stretching | | |
| 5 | Reset after moving | Original view returns | | |
| 6 | Perspective to orthographic and back | Same viewpoint; parallel lines stay parallel in ortho | | |
| 7 | FOV 30 and 90 | Visible change, no crash | | |
| 8 | Click each object | Correct name in panel | | |
| 9 | Click empty space; drag to rotate | Clears; dragging does not select | | |
| 10 | Count a single box | 24 vertices, 12 triangles | | |
| 11 | Select an object, move camera | Model and world fixed, view changes | | |
| 12 | Press the door button repeatedly | No jumping or overshoot | | |
| 13 | FPS with shadows on and off | Recorded, usable on demo laptop | | |
