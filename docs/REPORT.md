# Technical report (target 5-8 pages)
## 1. Problem, users and objectives (Member 1)
## 2. Design: floor plan, scale, scene hierarchy (Member 2)
## 3. Modelling: primitives, decisions, vertex and polygon table (Members 5-9)

Member 5: Reception zone
I modelled five objects: the reception desk, computer, staff chair, waiting seats and coffee table. All are built only from boxes and cylinders, with the origin on the floor, the front facing +Z and sizes in metres. One shared colour palette keeps the zone consistent.

The desk top is exactly 1.1 m high because the floor plan places the computer at y = 1.1. This makes the monitor sit on the desk instead of floating or sinking. The monitor screen is a mesh named monitor-screen so the animation member can make it blink.

Each object is a THREE.Group whose children are its parts, and all five sit inside the reception-zone group. The waiting seats are a bench group holding three copies of one createSeat() function. Rotating the bench by π/2, as the layout does, therefore turns all three seats. A child's local transform is combined with its parent's, and each model matrix is translate × rotate × scale.

I used boxes for flat parts (panels, cushions, keyboard) and cylinders for round parts (legs, posts, casters). The coffee table has 8 meshes: 4 boxes (24 vertices and 12 triangles each) and 4 twelve-sided cylinders (76 vertices and 48 triangles each), giving 400 vertices and 240 triangles.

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
5|Peris Kisaka|CIT-227-020/2024| Reception models: desk, computer, chair, waiting seats, coffee table| |
