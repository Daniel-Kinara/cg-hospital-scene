# Technical report (target 5-8 pages)
## 1. Problem, users and objectives (Member 1)
## 2. Design: floor plan, scale, scene hierarchy (Member 2)
## 3. Modelling: primitives, decisions, vertex and polygon table (Members 5-9)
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
## 6. Lighting, materials and textures (Member 10)
## 7. Interaction and animation: ray casting, delta time (Members 11 and 12)
## 8. Testing, performance and limitations (Member 12)
## 9. References and credits (Member 1)
## 10. Contribution statement
| Member | Name | Adm. no. | Contribution | Pull requests |
|---|---|---|---|---|
| 7 | Darphine Mainye Nyakang'i | CIT-227-066/2023 | Fixtures: cabinet, water dispenser, signboard, plant, door | #__ |
| 9 | Austine Were |CIT-227-034/2024 | Modelled wall clock, notice board, emissive ceiling lights, window blinds, and hierarchical ceiling fan (`models/wallCeiling.js`) |PR #16 |
