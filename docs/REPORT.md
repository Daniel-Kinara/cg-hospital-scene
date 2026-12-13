# Technical report (target 5-8 pages)
## 1. Problem, users and objectives (Member 1)
## 2. Design: floor plan, scale, scene hierarchy (Member 2)
## 3. Modelling: primitives, decisions, vertex and polygon table (Members 5-9)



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

| Member | Name | Adm. no. | Contribution | Pull requests |
|---|---|---|---|---|
| 6 | TIMOTHY ORULA | CIT-227-072/2024 | Modelled the hospital bed, IV stand, medical trolley, and wheelchair (`models/clinical.js`) | |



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
## 6. Lighting, materials and textures (Member 10)
## 7. Interaction and animation: ray casting, delta time (Members 11 and 12)
## 8. Testing, performance and limitations (Member 12)
## 9. References and credits (Member 1)
## 10. Contribution statement
| Member | Name | Adm. no. | Contribution | Pull requests |
|---|---|---|---|---|
| 9 | Austine Were |CIT-227-034/2024 | Modelled wall clock, notice board, emissive ceiling lights, window blinds, and hierarchical ceiling fan (`models/wallCeiling.js`) |PR #16 |



