# Technical report (target 5-8 pages)
## 1. Problem, users and objectives (Member 1)
## 2. Design: floor plan, scale, scene hierarchy (Member 2)
## 3. Modelling: primitives, decisions, vertex and polygon table (Members 5-9)

### Reception Zone (Member 5: Peris)
I modelled five objects: the reception desk, computer, staff chair, waiting seats and coffee table. All are built only from boxes and cylinders, with the origin on the floor, the front facing +Z and sizes in metres. One shared colour palette keeps the zone consistent.

The desk top is exactly 1.1 m high because the floor plan places the computer at y = 1.1. This makes the monitor sit on the desk instead of floating or sinking. The monitor screen is a mesh named monitor-screen so the animation member can make it blink.

Each object is a THREE.Group whose children are its parts, and all five sit inside the reception-zone group. The waiting seats are a bench group holding three copies of one createSeat() function. Rotating the bench by π/2, as the layout does, therefore turns all three seats. A child's local transform is combined with its parent's, and each model matrix is translate × rotate × scale.

I used boxes for flat parts (panels, cushions, keyboard) and cylinders for round parts (legs, posts, casters). The coffee table has 8 meshes: 4 boxes (24 vertices and 12 triangles each) and 4 twelve-sided cylinders (76 vertices and 48 triangles each), giving 400 vertices and 240 triangles.

### Fixtures (Member 7: Darphine)

I modelled five fixtures for the reception: a cabinet, water dispenser, signboard, plant and a double sliding door. Every object is a `THREE.Group` built only from primitives, with its origin at the base, its front facing +Z, and sizes in metres.

**Choice of primitives.** Boxes suit flat, rectangular parts such as the cabinet body, doors, door frame and signboard. Cylinders suit round parts such as the water bottle, taps, pot and stem. Spheres make the plant's leaves, a torus forms the pot rim, and a plane carries the "RECEPTION" text, which is drawn on a canvas and used as a `CanvasTexture`.

**Hierarchy.** Each fixture is a parent group with child meshes, so moving the group moves every part. The door has a frame and two separate panels, `door-panel-left` and `door-panel-right`, so they can slide sideways independently. The door handles are children of the panels, so they slide with them.

**Model matrix.** Each mesh has its own local position, rotation and scale. The model matrix is translate × rotate × scale, and it places the mesh inside its parent group.

| Object | Meshes | Vertices | Triangles |
|---|---|---|---|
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
## 6. Lighting, materials and textures (Member 10)
## 7. Interaction and animation: ray casting, delta time (Members 11 and 12)
## 8. Testing, performance and limitations (Member 12)
## 9. References and credits (Member 1)
## 10. Contribution statement
| Member | Name | Adm. no. | Contribution | Pull requests |
|---|---|---|---|---|
| Member 3 | Josephat Ratemo | CIT-227-079/2024 |Camera Naviagtion  | PR #18 |
|Member 5|Peris Kisaka|CIT-227-020/2024| Reception models: desk, computer, chair, waiting seats, coffee table|PR #19 |
| 7 | Darphine Mainye Nyakang'i | CIT-227-066/2023 | Fixtures: cabinet, water dispenser, signboard, plant, door | #__ |
| 9 | Austine Were |CIT-227-034/2024 | Modelled wall clock, notice board, emissive ceiling lights, window blinds, and hierarchical ceiling fan (`models/wallCeiling.js`) |PR #16 |
