# Technical report (target 5-8 pages)

## 1. Problem, users and objectives (Member 1)

## 2. Design: floor plan, scale, scene hierarchy (Member 2)

## 3. Modelling: primitives, decisions, vertex and polygon table (Members 5-9)

### Reception Zone (Member 5: Peris)

I modelled five objects: the reception desk, computer, staff chair, waiting seats and coffee table. All are built only from boxes and cylinders, with the origin on the floor, the front facing +Z and sizes in metres. One shared colour palette keeps the zone consistent.

The desk top is exactly 1.1 m high because the floor plan places the computer at y = 1.1. This makes the monitor sit on the desk instead of floating or sinking. The monitor screen is a mesh named monitor-screen so the animation member can make it blink.

Each object is a THREE.Group whose children are its parts, and all five sit inside the reception-zone group. The waiting seats are a bench group holding three copies of one createSeat() function. Rotating the bench by π/2, as the layout does, therefore turns all three seats. A child's local transform is combined with its parent's, and each model matrix is translate × rotate × scale.

I used boxes for flat parts (panels, cushions, keyboard) and cylinders for round parts (legs, posts, casters). The coffee table has 8 meshes: 4 boxes (24 vertices and 12 triangles each) and 4 twelve-sided cylinders (76 vertices and 48 triangles each), giving 400 vertices and 240 triangles.

### Member 6: Clinical Models (`models/clinical.js`)

The four clinical assets—the hospital bed, IV stand, medical trolley, and wheelchair—were modelled procedurally in metres using Three.js geometric primitives. The models were assembled from `BoxGeometry`, `CylinderGeometry`, `TorusGeometry`, and `SphereGeometry`, avoiding imported 3D assets while keeping the equipment recognisable and relatively lightweight. Each object is built around a root `THREE.Group`, with related parts grouped together so that the complete asset can be positioned and transformed as one unit.

The hospital bed uses box geometries for its mattress, pillow, frame, headboard, footboard, and side rails. Cylinders form the supporting legs, while torus geometries represent the small wheels. The IV stand is built from cylindrical components for its base, upright pole, crossbar, hooks, and connecting supports; box geometries represent the fluid bags. The medical trolley uses a metal cylindrical frame with two box-geometry shelves, raised side edges, and small box-shaped medical supplies. Its wheels are represented using torus geometries. The wheelchair combines box geometries for the seat, backrest, armrests, and footrests with torus geometries for its large rear wheels; cylinders and spheres form the supporting structures and front casters.

Each model is assembled hierarchically using child meshes and, where useful, dedicated sub-groups for related components such as the bed frame and mattress, trolley frame and shelves, and wheelchair structure. The `tag()` helper assigns each root group a selectable name, description, and owner label for the scene's interaction system. The `place()` helper then positions each complete model using its corresponding key in the shared `LAYOUT` configuration. This keeps the clinical models aligned with the common hospital floor plan without hard-coding their world positions into the model-building functions.

All four assets are constructed relative to local coordinates, with their origins at floor level and their fronts oriented toward the positive Z direction. Their dimensions are kept close to the assigned real-world scale: the bed is approximately 1.0 × 0.7 × 2.1 metres, the IV stand approximately 0.4 × 1.8 × 0.4 metres, the trolley approximately 0.8 × 0.9 × 0.5 metres, and the wheelchair approximately 0.65 × 0.95 × 0.9 metres. The shared `place()` transformation applies each model's world position and any specified Y-axis rotation from the layout.

#### Modelling Decisions and Materials (Member 6)

Primitive geometries were selected because they are easy to size, position, rotate, and combine into more complex equipment. Box geometries provide the flat surfaces and rectangular structures found in beds, shelves, and wheelchair components. Cylinders are suitable for poles, legs, supports, and frame members, while torus geometries provide recognisable circular wheels. Spheres are used for small rounded caster details. Segment counts are kept appropriate to the size and visual role of each curved component.

Separate materials distinguish the main equipment surfaces and components, including light-coloured mattress and trolley surfaces, blue clinical details, metallic frames, and dark rubber wheels. This provides visual contrast between the different materials without requiring external textures. The models also use shadow casting and receiving on their component meshes to help them sit naturally within the hospital scene.

| Clinical asset | Main primitives | Main components represented |
| :--- | :--- | :--- |
| Hospital bed | `BoxGeometry`, `CylinderGeometry`, `TorusGeometry` | Mattress, pillow, frame, headboard, footboard, side rails, legs, wheels |
| IV stand | `CylinderGeometry`, `BoxGeometry`, `SphereGeometry` | Base, supports, pole, crossbar, hooks, fluid bags, casters |
| Medical trolley | `BoxGeometry`, `CylinderGeometry`, `TorusGeometry` | Metal frame, two shelves, raised edges, medical supplies, wheels |
| Wheelchair | `BoxGeometry`, `CylinderGeometry`, `TorusGeometry`, `SphereGeometry` | Seat, backrest, armrests, rear wheels, supports, front casters, footrests |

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

### Fixtures (Member 7: Darphine)

I modelled five fixtures for the reception: a cabinet, water dispenser, signboard, plant and a double sliding door. Every object is a `THREE.Group` built only from primitives, with its origin at the base, its front facing +Z, and sizes in metres.

**Choice of primitives.** Boxes suit flat, rectangular parts such as the cabinet body, doors, door frame and signboard. Cylinders suit round parts such as the water bottle, taps, pot and stem. Spheres make the plant's leaves, a torus forms the pot rim, and a plane carries the "RECEPTION" text, which is drawn on a canvas and used as a `CanvasTexture`.

**Hierarchy.** Each fixture is a parent group with child meshes, so moving the group moves every part. The door has a frame and two separate panels, `door-panel-left` and `door-panel-right`, so they can slide sideways independently. The door handles are children of the panels, so they slide with them.

**Model matrix.** Each mesh has its own local position, rotation and scale. The model matrix is translate × rotate × scale, and it places the mesh inside its parent group.

| Object | Meshes | Vertices | Triangles |
| --- | --- | --- | --- |
| Cabinet | 5 | 120 | 60 |
| Water dispenser | 6 | 640 | 408 |
| Signboard | 2 | 28 | 14 |
| Plant | 6 | 1184 | 1632 |
| Door | 7 | 168 | 84 |
| **Total** | 26 | 2140 | 2198 |

## 4. Transformations and coordinates: model, world, view, worked example (Member 4)

Equations: p_world = M p_model; p_view = V p_world; p_clip = P p_view

## 5. Camera and projection: navigation, perspective vs orthographic (Members 3 and 4)

### 5.1 Navigation (Member 3, `src/camera/navigation.js`)

Navigation uses Three.js `OrbitControls`: left drag rotates, right drag pans, the wheel zooms, and W A S D or the arrow keys walk the camera over the floor (Shift is faster). Orbiting is spherical coordinates around a target point: a radius (distance), an azimuth angle theta around the Y axis and a polar angle phi measured down from +Y, so position = target + radius * (sin phi sin theta, cos phi, sin phi cos theta). Dragging changes theta and phi, and the wheel changes the radius. The renderer needs the view matrix, which is the inverse of the camera's world matrix, V = M_camera^-1, so p_view = V p_world: the camera does not move through the scene, the scene is moved the opposite way in front of it.

The camera cannot get lost or go under the floor. The distance is limited to 1.5 to 30 m. The polar angle is limited to just under 90 degrees, so the camera is never lower than the target. Panning is horizontal only (`screenSpacePanning = false`). The target is clamped every frame to the room (x within 7 m, z within 6 m, y from 0 to 3.2 m), and the camera is moved by the same amount so the view is kept. A last check keeps the camera at least 0.15 m above the floor. An orthographic camera has no real distance, so it zooms with `camera.zoom`, limited to 0.4 to 6.

The panel `#panel-camera` has Reset, Top view, Reception view and Ward view, which fly smoothly to a stored position and target. When Member 4 switches projection, `ctx.onCameraChange` disposes the old controls and creates new ones for the new camera, keeping the same target and position. On resize, the renderer is resized and the aspect ratio (width / height) is updated: `camera.aspect` for the perspective camera, and left/right = +/- (half height * aspect) for the orthographic one, so the picture is never stretched. Tested in both projections in Chromium: rotate, pan, zoom, keys, limits, buttons and resize.

## 4. Transformations and coordinates ... (Member 4)"

The coordinate panel (`#panel-coords`) follows one vertex of the selected object through the pipeline p_clip = P · V · M · p_model. M (the model matrix, `mesh.matrixWorld`) turns local coordinates into world coordinates, V (the view matrix, `camera.matrixWorldInverse`) turns world into camera coordinates, and P (the projection matrix) turns camera coordinates into clip coordinates. Dividing by w gives normalised device coordinates (NDC), a cube from -1 to +1, and mapping NDC to the canvas gives the pixel position. Model values come from the geometry's `position` attribute, world values from `mesh.localToWorld()`, and view values from `applyMatrix4(camera.matrixWorldInverse)`. The panel refreshes every frame through `ctx.updates`, and the Mesh and Vertex fields choose which vertex is shown.

**Worked example** (Reception desk, mesh "plinth", vertex 0; camera at (11, 10, 16) looking at the origin, FOV 60°, canvas 1280 x 720, near 0.1, far 100):

| Step | Calculation | Result |
| --- | --- | --- |
| Model | read from the geometry | (1.000, 0.040, 0.225) |
| World | model + mesh offset (-4, 0.04, 1.95): the desk is placed at (-4, 0, 2) and the plinth sits at (0, 0.04, -0.05) inside it | (-3.000, 0.080, 2.175) |
| View | subtract the camera position, then take the dot product with the camera's right, up and back axes | (-3.704, 0.029, -21.721) |
| NDC x | x_v / (-z_v · tan(30°) · aspect) = -3.704 / (21.721 · 0.5774 · 1.7778) | -0.166 |
| NDC y | y_v / (-z_v · tan(30°)) = 0.029 / (21.721 · 0.5774) | 0.002 |
| Pixel | ((x_ndc + 1) / 2 · 1280, (1 - y_ndc) / 2 · 720) | (534, 359) |

When the camera moves, the model and world rows do not change, because they depend only on the geometry and the object's own transform. Only the view, NDC and pixel rows change. This was checked by clicking "Ward view": the view z changed from -21.721 to 1.512 (the vertex is then behind the camera, so the panel reports it as outside the frustum), while the model and world values stayed identical.

### 5.2 Projection (Member 4, `src/camera/projection.js`)

The Projection panel switches between a `PerspectiveCamera` and an `OrthographicCamera` and has a field-of-view slider from 30° to 90°. A perspective camera divides by depth, so distant objects shrink (foreshortening) and parallel lines meet at a vanishing point. An orthographic camera does not divide by depth: x_ndc = x_view / halfWidth, so sizes and parallel lines are preserved, which is why floor plans use it, but there is no depth cue. The frustum is a pyramid cut by the near and far planes for perspective, and a box for orthographic. Anything outside it is clipped.

To keep the same viewpoint when switching, the orthographic camera copies the position and orientation of the perspective camera, and its height is matched at the orbit distance d: halfHeight = d · tan(fov / 2) and halfWidth = halfHeight · aspect. At the starting view (d = 21.84 m, FOV 60°) this gives 12.61 m and 22.42 m. A point 1 m above the orbit target has the same NDC y (0.0793) in both cameras, and switching back to perspective returns exactly to the starting position. When going back, the distance is recomputed from the orthographic zoom, d = (halfHeight / zoom) / tan(fov / 2). The slider changes `camera.fov` and then calls `updateProjectionMatrix()`, which is required because the projection matrix is cached. It is disabled in orthographic mode, where a field of view does not exist. Tested in Chromium: switching in both directions, slider from 30° to 90°, window resize in both modes, and the vertex fields with out-of-range values.

## 6. Lighting, materials and textures (Member 10)

## 7. Interaction and animation: ray casting, delta time (Members 11 and 12)

## 8. Testing, performance and limitations (Member 12)

## 9. References and credits (Member 1)

## 10. Contribution statement

| Member | Name | Adm. no. | Contribution | Pull requests |
| --- | --- | --- | --- | --- |
| member 9 | Austine Were | CIT-227-034/2024 | Modelled wall clock, notice board, emissive ceiling lights, window blinds, and hierarchical ceiling fan (`models/wallCeiling.js`) | PR #16 |

| Member 3 | Josephat Ratemo | CIT-227-079/2024 |Camera Naviagtion  | PR #18 |
|Member 5|Peris Kisaka|CIT-227-020/2024| Reception models: desk, computer, chair, waiting seats, coffee table|PR #19 |
| member 7 | Darphine Mainye Nyakang'i | CIT-227-066/2023 | Fixtures: cabinet, water dispenser, signboard, plant, door | #__ |
| Member 6 | TIMOTHY ORULA | CIT-227-072/2024 | Modelled the hospital bed, IV stand, medical trolley, and wheelchair (`models/clinical.js`) | #PR |
