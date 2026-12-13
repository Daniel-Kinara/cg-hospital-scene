# Technical report (target 5-8 pages)
## 1. Problem, users and objectives (Member 1)
## 2. Design: floor plan, scale, scene hierarchy (Member 2)
## 3. Modelling: primitives, decisions, vertex and polygon table (Members 5-9)

### Member 9: Wall and Ceiling Details (`models/wallCeiling.js`)
All five architectural fixtures—the wall clock, notice board, recessed ceiling light panels, window blinds, and ceiling fan—were constructed procedurally in metres using standard Three.js geometric primitives (`BoxGeometry`, `CylinderGeometry`, `TorusGeometry`, and `PlaneGeometry`) with local origins placed at each object's mounting surface and fronts oriented toward `+Z`. Planar and rectangular components (notice board frames, window blind slats, light housings, and fan blades) use `BoxGeometry` and `PlaneGeometry` to minimise polygon overhead while maintaining crisp edges. Cylindrical and circular features (the clock bezel, dial face, pins, and fan motor assembly) use `TorusGeometry` and `CylinderGeometry` with segment counts scaled to object size (12–48 segments) to balance silhouette smoothness against rendering cost. Procedural loops distribute the 12 clock hour markers radially via $(x, y) = (r\cos\theta, r\sin\theta)$ and generate 18 angled blind slats dynamically per entry in `WINDOWS`.

Each asset is encapsulated in a root `THREE.Group` tagged for raycast selection and positioned in world space via `place()`. Within the ceiling fan, stationary components (canopy, downrod, motor housing) attach directly to the root group, while the hub cap and three radial `bladePivot` sub-groups attach to a dedicated child group named `fan-rotor`. Because Three.js evaluates local model matrices in column-vector order ($M_{\text{local}} = T \cdot R \cdot S$), each child mesh is first scaled to its dimensions ($S$), rotated around its local pivot—such as the `0.14 rad` airfoil pitch on each blade ($R$)—and translated to its offset ($T$). Rotating `fan-rotor` around its local Y-axis propagates cleanly to all three blades without detaching them from the ceiling mount.

#### Polygon and Vertex Breakdown (Ceiling Fan — Member 9)
| Component | Primitive | Count | Vertices | Triangles |
| :--- | :--- | :---: | :---: | :---: |
| Canopy & Hub Cap | `CylinderGeometry` (24 seg) | 2 | 204 | 192 |
| Downrod | `CylinderGeometry` (16 seg) | 1 | 70 | 64 |
| Motor Housing | `CylinderGeometry` (28 seg) | 1 | 118 | 112 |
| Blade Brackets & Blades | `BoxGeometry` (1×1×1 seg) | 6 | 144 | 72 |
| **Total** | | **10 meshes** | **536** | **440** |

## 4. Transformations and coordinates: model, world, view, worked example (Member 4)
Equations: p_world = M p_model; p_view = V p_world; p_clip = P p_view
## 5. Camera and projection: navigation, perspective vs orthographic (Members 3 and 4)

### 5.1 Navigation (Member 3, `src/camera/navigation.js`)
Navigation uses Three.js `OrbitControls`: left drag rotates, right drag pans, the wheel zooms, and W A S D or the arrow keys walk the camera over the floor (Shift is faster). Orbiting is spherical coordinates around a target point: a radius (distance), an azimuth angle theta around the Y axis and a polar angle phi measured down from +Y, so position = target + radius * (sin phi sin theta, cos phi, sin phi cos theta). Dragging changes theta and phi, and the wheel changes the radius. The renderer needs the view matrix, which is the inverse of the camera's world matrix, V = M_camera^-1, so p_view = V p_world: the camera does not move through the scene, the scene is moved the opposite way in front of it.

The camera cannot get lost or go under the floor. The distance is limited to 1.5 to 30 m. The polar angle is limited to just under 90 degrees, so the camera is never lower than the target. Panning is horizontal only (`screenSpacePanning = false`). The target is clamped every frame to the room (x within 7 m, z within 6 m, y from 0 to 3.2 m), and the camera is moved by the same amount so the view is kept. A last check keeps the camera at least 0.15 m above the floor. An orthographic camera has no real distance, so it zooms with `camera.zoom`, limited to 0.4 to 6.

The panel `#panel-camera` has Reset, Top view, Reception view and Ward view, which fly smoothly to a stored position and target. When Member 4 switches projection, `ctx.onCameraChange` disposes the old controls and creates new ones for the new camera, keeping the same target and position. On resize, the renderer is resized and the aspect ratio (width / height) is updated: `camera.aspect` for the perspective camera, and left/right = +/- (half height * aspect) for the orthographic one, so the picture is never stretched. Tested in both projections in Chromium: rotate, pan, zoom, keys, limits, buttons and resize.
## 6. Lighting, materials and textures (Member 10)
## 7. Interaction and animation: ray casting, delta time (Members 11 and 12)
## 8. Testing, performance and limitations (Member 12)
## 9. References and credits (Member 1)
## 10. Contribution statement
| Member | Name | Adm. no. | Contribution | Pull requests |
|---|---|---|---|---|
| Member 3 | Josephat Ratemo | CIT-227-079/2024 |Camera Naviagtion  | PR #18 |
| 9 | Austine Were |CIT-227-034/2024 | Modelled wall clock, notice board, emissive ceiling lights, window blinds, and hierarchical ceiling fan (`models/wallCeiling.js`) |PR #16 |
