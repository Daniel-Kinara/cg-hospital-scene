# Technical report: 3D hospital scene (Computer Graphics, Question 04)

## 1. Problem, users and objectives (Member 1)

**Problem.** The task (Question 04) is to build a functional 3D hospital scene that a viewer can inspect interactively, and to explain the computer-graphics ideas behind it. The audience is a lecturer and classmates watching a live demo, so the scene must run on an ordinary laptop in a browser, be recognisable as a hospital at first glance, and make the underlying mathematics visible.

**Technology.** Option A: JavaScript with Three.js (WebGL) built with Vite. Three.js supplies the renderer, cameras and geometry classes; all models are procedural (built from primitives in code), so there are no external 3D assets.

**Objectives and where they are met.**

| Requirement | Where it is met |
|---|---|
| At least 8 primitive-based objects | 61 selectable objects in 12 zones (section 3) |
| Hierarchy | `hospital > zone > object > parts` (section 2.4) |
| Camera move, rotate, zoom | OrbitControls plus keyboard walking (section 5.1) |
| Model, world and view coordinates | Coordinates panel and worked example (section 4) |
| At least two projections | Perspective and orthographic with FOV control (section 5.2) |
| Sensible scale | 1 unit = 1 m, room 14 x 12 x 3.2 m (section 2.1) |
| Identify polygons and vertices | Geometry counter and wireframe (section 3) |
| Modelling decisions explained | Section 3, one subsection per author |
| Animation, testing, backup media | Sections 7.2 and 8 |

**Team organisation.** Twelve members each own one source file, a GitHub issue and one section of this report. Work was done on branches and merged by pull request into a protected `main` branch, which kept the code buildable throughout. The team leader set up the project, the shared `ctx` object, helper functions (`tag`, `place`, `box`, `cylinder`, `material`) and the shared floor plan `layout.js`, then integrated and tested the final build.

## 2. Design: floor plan, scale, scene hierarchy (Member 2)

### 2.1 Purpose and scale
The scene is a single hospital room containing reception, ward, emergency and radiology areas that the user can walk around. To keep every member's models consistent we fixed one scale for the whole project: **1 unit = 1 metre**. The room is **14 m wide (X), 12 m deep (Z) and 3.2 m high (Y)**, with the origin at the centre of the floor, +Y pointing up and +Z pointing towards the entrance. All object positions are stored in one shared file (`src/core/layout.js`), so changing one number moves the object everywhere.

Sizes were chosen from real dimensions so the scene looks correct: doorway 1.8 m x 2.3 m, desk about 1.1 m high, hospital bed about 2.1 m long, ceiling at 3.2 m. Walls are 0.15 m thick.

![Figure 1: floor plan](figures/floor-plan.png)

*Figure 1: floor plan of the final scene (`docs/figures/floor-plan.png`). Colours show which member or team-leader module built each object.*

### 2.2 Room shell
All parts are built from primitive geometry (`BoxGeometry` and `PlaneGeometry`):

| Part | Primitive | Notes |
|---|---|---|
| Floor | 1 box, 14 x 0.1 x 12 m | named `floor` so a texture can be added |
| Back wall, left wall | 1 box each | solid; the back wall is 0.3 m longer so the corners are filled |
| Front wall | 3 boxes | left of the door, right of the door, and a header above the 2.3 m door |
| Right wall | 7 boxes | 3 full-height pillars, plus a sill and a lintel for each of the 2 windows |
| Window glass | 2 planes, 2 x 1.2 m | transparent (opacity 0.25), double sided |
| Ceiling | 1 plane, 14 x 12 m | rotated so it faces down |

**Modelling decision: a wall with a hole.** A box is a solid shape and cannot contain an opening, so each wall that needs an opening is built from several boxes placed around it. The right wall is generated from the `WINDOWS` list: the program walks along the wall from z = -6 to z = +6 and adds a pillar for each gap and a sill and lintel for each window. Adding a third window only needs one more entry in the list.

**Modelling decision: the ceiling.** A plane is visible from one side only (back-face culling: faces pointing away from the camera are not drawn). Rotating the ceiling by 90 degrees about X turns its normal from +Z to -Y, so it faces down. It is visible from inside the room and invisible from above, which lets the viewer look into the room from a high camera.

**Front-wall toggle.** A button hides the front wall (`visible = false`) so the room can be viewed from the entrance side during the demonstration.

### 2.3 Polygon and vertex counts
Counts were produced by the project's geometry counter (a box has 24 vertices and 12 triangles because each of its 6 faces has its own 4 corner vertices; a plane has 4 vertices and 2 triangles).

| Room part | Meshes | Vertices | Triangles |
|---|---|---|---|
| Floor | 1 | 24 | 12 |
| Walls (12 boxes) | 12 | 288 | 144 |
| Window glass | 2 | 8 | 4 |
| Ceiling | 1 | 4 | 2 |
| **Room total** | **16** | **324** | **162** |

### 2.4 Scene hierarchy
The scene is organised as a tree (Figure 2): `hospital > zone > object > parts`. Each child is positioned relative to its parent, so moving a parent moves everything inside it. Local coordinates are used inside a group and the world coordinates of a point are obtained by multiplying by the parent's matrices. The room contains `floor`, `walls` (four wall groups), `windows` (two panes) and `ceiling`. The other eleven groups are the zones modelled by the other members and the leader.

![Figure 2: scene hierarchy](figures/hierarchy-tree.png)

*Figure 2: scene hierarchy, 12 zones under the `hospital` root (`docs/figures/hierarchy-tree.png`).*

Every room part is tagged (name, description, owner) so the interface can show it when it is clicked.

### 2.5 Limitations
- Walls are plain boxes without skirting or door frames.
- The window glass has no reflections and the ceiling is a single plane without thickness.
- Only the right wall has windows.
- Wall-mounted and hanging items are listed in section 3 but not drawn on the floor plan.

## 3. Modelling: primitives, decisions, vertex and polygon table (Members 5-9 and team leader)

### 3.1 Reception zone (Member 5: Peris Kisaka, `models/reception.js`)

I modelled five objects: the reception desk, computer, staff chair, waiting seats and coffee table. All are built only from boxes and cylinders, with the origin on the floor, the front facing +Z and sizes in metres. One shared colour palette keeps the zone consistent.

The desk top is exactly 1.1 m high because the floor plan places the computer at y = 1.1. This makes the monitor sit on the desk instead of floating or sinking. The monitor screen is a mesh named monitor-screen so the animation member can make it blink.

Each object is a THREE.Group whose children are its parts, and all five sit inside the reception-zone group. The waiting seats are a bench group holding three copies of one createSeat() function. Rotating the bench by π/2, as the layout does, therefore turns all three seats. A child's local transform is combined with its parent's, and each model matrix is translate × rotate × scale.

I used boxes for flat parts (panels, cushions, keyboard) and cylinders for round parts (legs, posts, casters). The coffee table has 8 meshes: 4 boxes (24 vertices and 12 triangles each) and 4 twelve-sided cylinders (76 vertices and 48 triangles each), giving 400 vertices and 240 triangles.

| Object | Meshes | Vertices | Triangles |
|---|---|---|---|
| Reception desk | 7 | 168 | 84 |
| Computer | 6 | 268 | 156 |
| Staff chair | 18 | 796 | 468 |
| Waiting seats | 20 | 688 | 384 |
| Coffee table | 8 | 400 | 240 |
| **Total** | **59** | **2,320** | **1,332** |

### 3.2 Clinical zone (Member 6: Timothy Orula, `models/clinical.js`)

The four clinical assets—the hospital bed, IV stand, medical trolley, and wheelchair—were modelled procedurally in metres using Three.js geometric primitives. The models were assembled from `BoxGeometry`, `CylinderGeometry`, `TorusGeometry`, and `SphereGeometry`, avoiding imported 3D assets while keeping the equipment recognisable and relatively lightweight. Each object is built around a root `THREE.Group`, with related parts grouped together so that the complete asset can be positioned and transformed as one unit.

The hospital bed uses box geometries for its mattress, pillow, frame, headboard, footboard, and side rails. Cylinders form the supporting legs, while torus geometries represent the small wheels. The IV stand is built from cylindrical components for its base, upright pole, crossbar, hooks, and connecting supports; box geometries represent the fluid bags. The medical trolley uses a metal cylindrical frame with two box-geometry shelves, raised side edges, and small box-shaped medical supplies. Its wheels are represented using torus geometries. The wheelchair combines box geometries for the seat, backrest, armrests, and footrests with torus geometries for its large rear wheels; cylinders and spheres form the supporting structures and front casters.

Each model is assembled hierarchically using child meshes and, where useful, dedicated sub-groups for related components such as the bed frame and mattress, trolley frame and shelves, and wheelchair structure. The `tag()` helper assigns each root group a selectable name, description, and owner label for the scene's interaction system. The `place()` helper then positions each complete model using its corresponding key in the shared `LAYOUT` configuration. This keeps the clinical models aligned with the common hospital floor plan without hard-coding their world positions into the model-building functions.

All four assets are constructed relative to local coordinates, with their origins at floor level and their fronts oriented toward the positive Z direction. Their dimensions are kept close to the assigned real-world scale: the bed is approximately 1.0 × 0.7 × 2.1 metres, the IV stand approximately 0.4 × 1.8 × 0.4 metres, the trolley approximately 0.8 × 0.9 × 0.5 metres, and the wheelchair approximately 0.65 × 0.95 × 0.9 metres. The shared `place()` transformation applies each model's world position and any specified Y-axis rotation from the layout.

**Modelling decisions and materials.**

Primitive geometries were selected because they are easy to size, position, rotate, and combine into more complex equipment. Box geometries provide the flat surfaces and rectangular structures found in beds, shelves, and wheelchair components. Cylinders are suitable for poles, legs, supports, and frame members, while torus geometries provide recognisable circular wheels. Spheres are used for small rounded caster details. Segment counts are kept appropriate to the size and visual role of each curved component.

Separate materials distinguish the main equipment surfaces and components, including light-coloured mattress and trolley surfaces, blue clinical details, metallic frames, and dark rubber wheels. This provides visual contrast between the different materials without requiring external textures. The models also use shadow casting and receiving on their component meshes to help them sit naturally within the hospital scene.

| Clinical asset  | Main primitives                                                      | Main components represented                                               |
| :-------------- | :------------------------------------------------------------------- | :------------------------------------------------------------------------ |
| Hospital bed    | `BoxGeometry`, `CylinderGeometry`, `TorusGeometry`                   | Mattress, pillow, frame, headboard, footboard, side rails, legs, wheels   |
| IV stand        | `CylinderGeometry`, `BoxGeometry`, `SphereGeometry`                  | Base, supports, pole, crossbar, hooks, fluid bags, casters                |
| Medical trolley | `BoxGeometry`, `CylinderGeometry`, `TorusGeometry`                   | Metal frame, two shelves, raised edges, medical supplies, wheels          |
| Wheelchair      | `BoxGeometry`, `CylinderGeometry`, `TorusGeometry`, `SphereGeometry` | Seat, backrest, armrests, rear wheels, supports, front casters, footrests |

| Object | Meshes | Vertices | Triangles |
|---|---|---|---|
| Hospital bed | 15 | 1,764 | 2,324 |
| IV stand | 17 | 1,584 | 1,496 |
| Medical trolley | 15 | 1,864 | 2,392 |
| Wheelchair | 18 | 2,128 | 2,376 |
| **Total** | **65** | **7,340** | **8,588** |

### 3.3 Fixtures (Member 7: Darphine Mainye Nyakang'i, `models/fixtures.js`)

I modelled five fixtures for the reception: a cabinet, water dispenser, signboard, plant and a double sliding door. At integration the signboard was removed, because the reception desk was moved and the CT scanner now stands where the sign hung; four fixtures remain. Every object is a `THREE.Group` built only from primitives, with its origin at the base, its front facing +Z, and sizes in metres.

**Choice of primitives.** Boxes suit flat, rectangular parts such as the cabinet body, doors and door frame. Cylinders suit round parts such as the water bottle, taps, pot and stem. Spheres make the plant's leaves, and a torus forms the pot rim.

**Hierarchy.** Each fixture is a parent group with child meshes, so moving the group moves every part. The door has a frame and two separate panels, `door-panel-left` and `door-panel-right`, so they can slide sideways independently. The door handles are children of the panels, so they slide with them.

**Model matrix.** Each mesh has its own local position, rotation and scale. The model matrix is translate × rotate × scale, and it places the mesh inside its parent group.

| Object | Meshes | Vertices | Triangles |
|---|---|---|---|
| Cabinet | 5 | 120 | 60 |
| Water dispenser | 6 | 640 | 408 |
| Plant | 6 | 1,184 | 1,632 |
| Door | 7 | 168 | 84 |
| **Total** | **24** | **2,112** | **2,184** |

### 3.4 Ward details (Member 8: Esther Kendi, `models/ward.js`)

Member 8 modelled four items for the ward area: a bedside locker, a privacy curtain, a hand-wash sink and a pedal waste bin. All are built from primitives in metres, with the origin on the floor and the front facing +Z, and they share one material set (`createWardMaterials`) so the zone looks consistent.

**Bedside locker.** Castors, a cabinet frame, a sliding drawer, a hinged door and small props (carafe, cup, chart). The drawer and door sit in their own groups with the pivot at the hinge or runner, so they can be animated later without changing the geometry.

**Curtain.** An aluminium ceiling rail, dropper rods and 13 glider rings hold a pleated sheet. The sheet is a `PlaneGeometry` of 2.12 x 1.93 m with 48 x 8 segments. Each vertex is pushed along Z by a sine wave, z = A sin(16 pi u), where u runs from 0 to 1 along the width, then normals are recomputed so the folds are shaded. The fabric is double sided because it is seen from both sides. The drape pivot is at its left edge so it can swing.

**Sink.** An under-sink cabinet, a recessed ceramic basin, a gooseneck tap with an elbow lever and a soap dispenser. **Waste bin.** An open cylinder shell with an inner liner, a torus rim collar, a foot pedal and a hinged lid.

| Object | Meshes | Vertices | Triangles |
|---|---|---|---|
| Bedside locker | 37 | 1,757 | 1,164 |
| Curtain | 26 | 2,526 | 3,600 |
| Sink | 31 | 1,603 | 1,164 |
| Waste bin | 12 | 1,091 | 1,024 |
| **Total** | **106** | **6,977** | **6,952** |

### 3.5 Wall and ceiling details (Member 9: Austine Were, `models/wallCeiling.js`)

All five architectural fixtures—the wall clock, notice board, recessed ceiling light panels, window blinds, and ceiling fan—were constructed procedurally in metres using standard Three.js geometric primitives (`BoxGeometry`, `CylinderGeometry`, `TorusGeometry`, and `PlaneGeometry`) with local origins placed at each object's mounting surface and fronts oriented toward `+Z`. Planar and rectangular components (notice board frames, window blind slats, light housings, and fan blades) use `BoxGeometry` and `PlaneGeometry` to minimise polygon overhead while maintaining crisp edges. Cylindrical and circular features (the clock bezel, dial face, pins, and fan motor assembly) use `TorusGeometry` and `CylinderGeometry` with segment counts scaled to object size (12–48 segments) to balance silhouette smoothness against rendering cost. Procedural loops distribute the 12 clock hour markers radially via $(x, y) = (r\cos\theta, r\sin\theta)$ and generate 18 angled blind slats dynamically per entry in `WINDOWS`.

Each asset is encapsulated in a root `THREE.Group` tagged for raycast selection and positioned in world space via `place()`. Within the ceiling fan, stationary components (canopy, downrod, motor housing) attach directly to the root group, while the hub cap and three radial `bladePivot` sub-groups attach to a dedicated child group named `fan-rotor`. Because Three.js evaluates local model matrices in column-vector order ($M_{\text{local}} = T \cdot R \cdot S$), each child mesh is first scaled to its dimensions ($S$), rotated around its local pivot—such as the `0.14 rad` airfoil pitch on each blade ($R$)—and translated to its offset ($T$). Rotating `fan-rotor` around its local Y-axis propagates cleanly to all three blades without detaching them from the ceiling mount.

**Polygon and vertex breakdown (ceiling fan).**

| Component               | Primitive                   |     Count     | Vertices | Triangles |
| :---------------------- | :-------------------------- | :-----------: | :------: | :-------: |
| Canopy & Hub Cap        | `CylinderGeometry` (24 seg) |       2       |   296    |    192    |
| Downrod                 | `CylinderGeometry` (16 seg) |       1       |   100    |    64     |
| Motor Housing           | `CylinderGeometry` (28 seg) |       1       |   172    |    112    |
| Blade Brackets & Blades | `BoxGeometry` (1×1×1 seg)   |       6       |   144    |    72     |
| **Total**               |                             | **10 meshes** | **712**  |  **440**  |

| Object | Meshes | Vertices | Triangles |
|---|---|---|---|
| Wall clock | 17 | 1,489 | 1,912 |
| Notice board | 15 | 520 | 310 |
| Ceiling lights | 8 | 192 | 96 |
| Ceiling fan | 10 | 712 | 440 |
| **Total (four selectable objects)** | **50** | **2,913** | **2,758** |

### 3.6 Added departments, signage and safety (Member 1, team leader: `models/emergency.js`, `radiology.js`, `nursesStation.js`, `signage.js`, `safety.js`, `wardExtras.js`, `core/builders.js`, `core/layoutExtras.js`, `animation/extrasAnimation.js`)

After the first eleven modules were merged, the leader added five more zones so that the room reads as a working hospital: an **emergency bay** (stretcher, crash cart, oxygen cylinder, triage curtains), **radiology** (CT scanner, control booth, console, X-ray viewer), a **nurses' station** (an octagonal counter built from seven rotated trapezoid prisms, with the eighth side open for staff), **signage** (hospital sign, red cross, emergency and exit signs, waiting-room TV, two direction signs and floor wayfinding lines), **safety equipment** (sanitisers, biohazard bins, sharps container, fire extinguisher, alarm point, AED cabinet) and **ward extras** (overbed table, patient monitor, bed-head panel).

**Reusable builders** (`core/builders.js`): `rod(from, to)` makes a cylinder between two points using a quaternion that rotates +Y onto the direction vector; `wheel`, `glow` (emissive, self-lit parts), `glassBox` (transparent, no depth write so objects behind stay visible), `drape` (a sine-pleated plane, as in the ward curtain), `canvasTexture`, `signBoard` and `screenPlane`. Signs and screens are drawn on a 2D canvas and used as textures, so the project needs no image files.

**CT scanner.** A gantry ring (torus), a patient table and a scan lamp. The scan sequence moves the table in over 2.5 s, holds for 3 s and moves out over 2.5 s using smoothstep, s = 3t^2 - 2t^3, which gives zero speed at both ends. **Patient monitor / ECG.** A live trace drawn on a canvas texture about 24 times a second. One heartbeat (0.85 s) is the sum of Gaussian bumps for the P wave, QRS complex and T wave.

**View tools** (`ui/viewTools.js`): P toggles projection, X draws axes (long lines for world axes, short for the selected object's local axes), L shows department labels, and Wireframe and Recount help explain the polygon counts.

| Zone | Triangles |
|---|---|
| Emergency | 4,208 |
| Radiology | 4,974 |
| Nurses' station | 1,730 |
| Signage | 292 |
| Safety | 1,002 |
| Ward extras | 1,208 |

Selected objects: stretcher 28/1,865/1,416; crash cart 27/1,072/616; oxygen cylinder 13/1,297/1,088; triage curtains 16/1,284/1,088; CT scanner 15/8,630/4,548; booth partition 11/224/112; console 18/542/300; X-ray viewer 2/28/14; nurses' station 52/2,406/1,666; overbed table 11/608/368; patient monitor 16/860/522; bed-head panel 10/524/318 (meshes/vertices/triangles).

### 3.7 Whole-scene polygon table

| Zone | Triangles |
|---|---|
| Room shell (Member 2) | 162 |
| Reception (5) | 1,332 |
| Clinical (6) | 8,588 |
| Fixtures (7) | 2,184 |
| Ward (8) | 6,952 |
| Wall and ceiling (9) | 3,238 |
| Emergency | 4,208 |
| Radiology | 4,974 |
| Nurses' station | 1,730 |
| Signage | 292 |
| Safety | 1,002 |
| Ward extras | 1,208 |
| **Whole scene** | **35,870** (654 meshes, 44,287 vertices) |

Counts come from the project's geometry counter in the Geometry panel. A box has 24 vertices and 12 triangles because each of its six faces has its own four corners. Every object is a `THREE.Group` tagged with a name, description and owner, so clicking it shows these details. The wall and ceiling zone total (3,238) is 480 triangles larger than the four objects listed in section 3.5 because it also contains the window blinds, which are not separately selectable.

## 4. Transformations and coordinates: model, world, view, worked example (Member 4: Moses Kimani)

Equations: p_world = M p_model; p_view = V p_world; p_clip = P p_view

The coordinate panel (`#panel-coords`) follows one vertex of the selected object through the pipeline p_clip = P · V · M · p_model. M (the model matrix, `mesh.matrixWorld`) turns local coordinates into world coordinates, V (the view matrix, `camera.matrixWorldInverse`) turns world into camera coordinates, and P (the projection matrix) turns camera coordinates into clip coordinates. Dividing by w gives normalised device coordinates (NDC), a cube from -1 to +1, and mapping NDC to the canvas gives the pixel position. Model values come from the geometry's `position` attribute, world values from `mesh.localToWorld()`, and view values from `applyMatrix4(camera.matrixWorldInverse)`. The panel refreshes every frame through `ctx.updates`, and the Mesh and Vertex fields choose which vertex is shown.

**Worked example** (Reception desk, mesh "plinth", vertex 0; camera at (11, 10, 16) looking at the origin, FOV 60°, canvas 1280 x 720, near 0.1, far 100):

| Step  | Calculation                                                                                                              | Result                   |
| ----- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------ |
| Model | read from the geometry                                                                                                   | (1.000, 0.040, 0.225)    |
| World | model + mesh offset (-4, 0.04, 1.95): the desk is placed at (-4, 0, 2) and the plinth sits at (0, 0.04, -0.05) inside it | (-3.000, 0.080, 2.175)   |
| View  | subtract the camera position, then take the dot product with the camera's right, up and back axes                        | (-3.704, 0.029, -21.721) |
| NDC x | x_v / (-z_v · tan(30°) · aspect) = -3.704 / (21.721 · 0.5774 · 1.7778)                                                   | -0.166                   |
| NDC y | y_v / (-z_v · tan(30°)) = 0.029 / (21.721 · 0.5774)                                                                      | 0.002                    |
| Pixel | ((x_ndc + 1) / 2 · 1280, (1 - y_ndc) / 2 · 720)                                                                          | (534, 359)               |

When the camera moves, the model and world rows do not change, because they depend only on the geometry and the object's own transform. Only the view, NDC and pixel rows change. This was checked by clicking "Ward view": the view z changed from -21.721 to 1.512 (the vertex is then behind the camera, so the panel reports it as outside the frustum), while the model and world values stayed identical.

## 5. Camera and projection: navigation, perspective vs orthographic (Members 3 and 4)

### 5.1 Navigation (Member 3: Josephat Ratemo, `src/camera/navigation.js`)

Navigation uses Three.js `OrbitControls`: left drag rotates, right drag pans, the wheel zooms, and W A S D or the arrow keys walk the camera over the floor (Shift is faster). Orbiting is spherical coordinates around a target point: a radius (distance), an azimuth angle theta around the Y axis and a polar angle phi measured down from +Y, so position = target + radius \* (sin phi sin theta, cos phi, sin phi cos theta). Dragging changes theta and phi, and the wheel changes the radius. The renderer needs the view matrix, which is the inverse of the camera's world matrix, V = M_camera^-1, so p_view = V p_world: the camera does not move through the scene, the scene is moved the opposite way in front of it.

The camera cannot get lost or go under the floor. The distance is limited to 1.5 to 30 m. The polar angle is limited to just under 90 degrees, so the camera is never lower than the target. Panning is horizontal only (`screenSpacePanning = false`). The target is clamped every frame to the room (x within 7 m, z within 6 m, y from 0 to 3.2 m), and the camera is moved by the same amount so the view is kept. A last check keeps the camera at least 0.15 m above the floor. An orthographic camera has no real distance, so it zooms with `camera.zoom`, limited to 0.4 to 6.

The panel `#panel-camera` has Reset, Top view, Reception view and Ward view, which fly smoothly to a stored position and target. When Member 4 switches projection, `ctx.onCameraChange` disposes the old controls and creates new ones for the new camera, keeping the same target and position. On resize, the renderer is resized and the aspect ratio (width / height) is updated: `camera.aspect` for the perspective camera, and left/right = +/- (half height \* aspect) for the orthographic one, so the picture is never stretched. Tested in both projections in Chromium: rotate, pan, zoom, keys, limits, buttons and resize.

### 5.2 Projection (Member 4, `src/camera/projection.js`)

The Projection panel switches between a `PerspectiveCamera` and an `OrthographicCamera` and has a field-of-view slider from 30° to 90°. A perspective camera divides by depth, so distant objects shrink (foreshortening) and parallel lines meet at a vanishing point. An orthographic camera does not divide by depth: x_ndc = x_view / halfWidth, so sizes and parallel lines are preserved, which is why floor plans use it, but there is no depth cue. The frustum is a pyramid cut by the near and far planes for perspective, and a box for orthographic. Anything outside it is clipped.

To keep the same viewpoint when switching, the orthographic camera copies the position and orientation of the perspective camera, and its height is matched at the orbit distance d: halfHeight = d · tan(fov / 2) and halfWidth = halfHeight · aspect. At the starting view (d = 21.84 m, FOV 60°) this gives 12.61 m and 22.42 m. A point 1 m above the orbit target has the same NDC y (0.0793) in both cameras, and switching back to perspective returns exactly to the starting position. When going back, the distance is recomputed from the orthographic zoom, d = (halfHeight / zoom) / tan(fov / 2). The slider changes `camera.fov` and then calls `updateProjectionMatrix()`, which is required because the projection matrix is cached. It is disabled in orthographic mode, where a field of view does not exist. Tested in Chromium: switching in both directions, slider from 30° to 90°, window resize in both modes, and the vertex fields with out-of-range values.

## 6. Lighting, materials and textures (Member 10)

The scene (`lighting/lighting.js`) uses three kinds of light. A hemisphere light gives soft ambient light so no surface is pure black. One directional light acts as the sun, with parallel rays, and is the only light that casts shadows. Four point lights sit just below the ceiling panels and fade with distance.

The models use `MeshStandardMaterial`. Diffuse brightness follows max(0, N·L), where N is the surface normal and L points to the light. Specular highlights also depend on the viewing direction and are controlled by the material's roughness.

Shadows use shadow mapping: the scene's depth is rendered from the sun, and a point farther than the stored depth is in shadow. The map is 2048 × 2048 and covers the whole room. A small bias prevents striped "shadow acne".

Two textures are drawn on a canvas, so no image files are needed. The floor tile repeats 14 × 12 times, giving 1 m tiles. A pale wood grain is multiplied by each wooden part's own colour.

The Lighting panel switches each light group, shadows and textures on or off, and scales intensity. Limitation: the point lights cast no shadows, so their light is not blocked by objects.

## 7. Interaction and animation: ray casting, delta time (Members 11 and 12)

### 7.1 Selection and interface (Member 11: Clifford Meroka, `src/ui/interface.js`, `src/style.css`)

When the user clicks the canvas the browser gives me a pixel position. A ray needs normalised device coordinates (NDC), where x and y both run from -1 to +1 and (0, 0) is the middle of the canvas, so x = (px / width) × 2 - 1 and y = -(py / height) × 2 + 1. The sign of y is flipped because screen pixels count downwards from the top-left corner, while NDC y points up. `Raycaster.setFromCamera` sends that point back through the inverse of the projection and view matrices, which gives a ray that starts at the camera and passes through the clicked pixel. I always pass `ctx.camera` at click time, because the camera object is replaced when the projection is switched.

`intersectObject(ctx.world, true)` returns the hits sorted from nearest to farthest. The first hit is usually a small part such as a bed leg, so I walk up its parents until I reach the group with `userData.selectable` (set by `tag()`) and call `ctx.select()` on that group. `Raycaster` does not look at `visible`, so I skip hidden objects myself; otherwise the front wall would still catch clicks after "Hide front wall". Only meshes are accepted, so the grid lines are ignored.

A press only counts as a click if the pointer never moved 5 px or more from where it went down, so rotating the camera with the left button does not change the selection. Clicking empty space, pressing Esc or pressing the Clear button calls `ctx.select(null)`.

The selected object is outlined with a `BoxHelper`, which is the world-space axis-aligned bounding box (`Box3`) drawn as 12 lines. It is added to the scene and not to the hospital group, so the geometry counter does not count it. The size in `#panel-info` comes from the same `Box3` (x = width, y = height, z = depth, in metres), so the numbers match the box. For a rotated object the box is larger than the object itself, because it stays aligned with the world axes. Name, description and owner come from `userData`, and the zone is the top-level group the object sits in.

`style.css` gives all panels one look, makes the side columns scroll instead of overlap, and lets every panel fold when its title is clicked. A help panel lists the mouse and keyboard controls (H shows or hides it).

### 7.2 Animation, performance and recording (Member 12: `src/animation/animations.js`)

**Shared clock.** All animation reads `ctx.animation = { paused, speed, dt, time }`. Each frame, dt = min(frameDelta, 0.1 s) × speed, or 0 when paused. Clamping to 0.1 s means that after a hidden browser tab or a slow frame, objects do not jump. Because every motion is "change per second × dt", a laptop at 144 fps and one at 20 fps show the same speed. The CT scan and ECG (leader modules) read the same clock, so Pause and the speed slider affect them too.

**Door.** `door-panel-left` and `door-panel-right` slide ±0.8 m. The opening amount follows `a = THREE.MathUtils.damp(a, target, 4, dt)`, which is a = target + (a - target) e^(-λ dt). This exponential easing is frame-rate independent: two steps of 0.5 dt give exactly the same result as one step of dt. The panel starts fast and slows gently, with no overshoot, however quickly the button is pressed. Button or key O; an optional checkbox opens it by itself when the camera is near.

**Fan.** `fan-rotor` rotates about Y by ω dt. The speed ω has three levels (off, 4 rad/s, 12 rad/s) and eases between them with `damp`, so changing speed does not jerk the blades. Key F.

**Displays.** The shared animation clock pulses emissive screens and displays across the main building and annex with staggered phases, using the same two-second cycle.

**Controls.** Pause and resume (K), speed 0.25 to 2, and a 16-stop demo tour (T). The tour covers the main building, north-wing corridor, maternity, pharmacy, operating theatre, sterile supply and laboratory. It interpolates camera position and target with smoothstep and stops as soon as the user moves the mouse or presses a movement key. Camera navigation bounds cover the full hospital site.

**Performance.** `renderer.info` gives draw calls, triangles, geometries and textures per frame; the panel shows these with a colour-coded FPS. The **Benchmark** button measures average and lowest FPS for 4 s with shadows on and 4 s with them off, using Member 10's Shadows switch, and reports the shadow cost. Whole scene: 654 meshes and 35,870 triangles; the shadow pass roughly doubles the triangles drawn (about 66,000 per frame, about 1,240 draw calls). The scene is light enough for integrated graphics; if a laptop is slow, switching shadows off is the first remedy.

**Backup media.** The panel can save a PNG screenshot (`canvas.toBlob`) and record a WebM video of the canvas (`captureStream` and `MediaRecorder`, up to 120 s). Thirteen screenshots and a captioned tour video are in `public/screenshots/`. They are backup only; the live demo is the main assessed item.

## 8. Testing, performance and limitations (Member 12)

All 22 test cases in `docs/TEST_CASES.md` were run on 14 Dec 2026 with an automated browser script (Chromium, software WebGL) against a clean build, and all passed. The script found and led to one real fix: **Reset** returned to (9, 8, 12) while the program started at (11, 10, 16); both are now (11, 10, 16). Key results:

| Area | Result |
|---|---|
| Console | 0 errors or warnings on load and during the whole run |
| Camera limits | lowest camera height 0.34 m; distance limited to 1.5 to 30 m |
| Resize | aspect always equals width / height (1.78, 1.5, 0.5, 3.2) |
| Projection | parallel lines differ by 0.285 rad on screen in perspective, 0 in orthographic |
| Selection | 58 of 61 objects selected by clicking a visible pixel; 3 not visible from preset views |
| Coordinates | model and world values unchanged when the camera moves; view values change |
| Frame-rate independence | fan advance in 2 s = 8.000 rad at 10, 30, 60 and 144 steps per second |
| Door | stays between -1.2 m and -0.4 m when the button is pressed 7 times quickly |

**Performance.** Software rendering gave 4.9 fps with shadows and 6.3 fps without, which says only that shadows cost about a fifth of the frame time; frame rates on the demonstration laptop are measured with the Benchmark button and entered in `docs/TEST_CASES.md`.

**Limitations.**
- Point lights do not cast shadows, so only the sun produces shadows.
- Objects are made from primitives, so they are recognisable but simple; there are no imported meshes or photographic textures.
- The ceiling is a one-sided plane and can only be selected from inside the room.
- Selection uses the nearest mesh; very thin parts (IV pole, gantry ring) need an accurate click.
- The camera cannot look upward past the horizon (polar-angle limit), which keeps the view above the floor.
- Wall-mounted signs can only be reached by orbiting the camera.
- Video recording needs a browser with `MediaRecorder`.

## 9. References and credits (Member 1)

Full list in `docs/CREDITS.md`. Main sources:

1. Three.js documentation and examples, https://threejs.org/docs (MIT licence): cameras, geometries, materials, lights, `Raycaster`, `OrbitControls`, `MathUtils.damp`.
2. Vite documentation, https://vite.dev (MIT licence).
3. MDN Web Docs, https://developer.mozilla.org: `MediaRecorder`, `captureStream`, `canvas.toBlob`.
4. Course notes for the Computer Graphics group practical, Question 04: coordinate systems, projection and the graphics pipeline.

## 10. Contribution statement

| Member | Name | Adm. no. | Contribution | Pull request |
|---|---|---|---|---|
| 1 | | | Team leader: project set-up, shared `ctx`, helpers and layout, geometry counter, added zones (emergency, radiology, nurses' station, signage, safety, ward extras), view tools, final integration, documents | #13, #26 |
| 2 | | | Room shell: floor, walls with door and window openings, glass, ceiling, front-wall toggle, floor plan and hierarchy figures (`scene/room.js`) | #21 |
| 3 | Josephat Ratemo | CIT-227-079/2024 | Camera navigation (`camera/navigation.js`) | #18 |
| 4 | Moses Kimani | CIT-227-026/2024 | Projection, coordinate panel and worked example (`camera/projection.js`) | #23 |
| 5 | Peris Kisaka | CIT-227-020/2024 | Reception models: desk, computer, chair, waiting seats, coffee table | #19 |
| 6 | Timothy Orula | CIT-227-072/2024 | Hospital bed, IV stand, medical trolley, wheelchair (`models/clinical.js`) | #20 |
| 7 | Darphine Mainye Nyakang'i | CIT-227-066/2023 | Fixtures: cabinet, water dispenser, plant, door (`models/fixtures.js`) | #17 |
| 8 | Esther Kendi | | Ward details: bedside locker, curtain, sink, waste bin (`models/ward.js`) | #15 |
| 9 | Austine Were | CIT-227-034/2024 | Wall clock, notice board, ceiling lights, window blinds, hierarchical ceiling fan (`models/wallCeiling.js`) | #16 |
| 10 | | | Lighting, shadows, materials and textures (`lighting/lighting.js`) | #25 |
| 11 | Clifford Meroka | CIT-223-094/2024 | Interface: click selection, highlight, info panel, help, styling (`ui/interface.js`, `style.css`) | #24 |
| 12 | | | Animation (door, fan, monitor), pause, FPS and benchmark, screenshots and video, testing, README and presentation notes (`animation/animations.js`) | |
