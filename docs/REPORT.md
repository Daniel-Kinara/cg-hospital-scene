MEMBER 6 CLINICAL MODELS.

Assigned to model the: Bed,Stand,Trolley,Wheelchair.

The objects were constructed using basic geometric primitives:

- Hospital bed: Box geometries were used for the mattress, pillow, frame, headboard, footboard and safety rails. Cylinders and torus geometries represent the supporting legs and wheels.
- IV stand: Cylinders were used for the vertical pole, crossbar and supporting structures, while boxes represent the fluid bags.
- Medical trolley: Box geometries form the shelves and medical supplies, while cylinders represent the supporting frame and torus geometries represent the wheels.
- Wheelchair: Box geometries form the seat, backrest and armrests. Torus geometries represent the rear wheels, with cylinders used for supporting structures.

Object hierarchy and transformations

Each clinical object is represented by a "THREE.Group" containing its individual components. This creates a parent-child hierarchy, allowing related components to be organised and transformed together.

The "tag()" helper function assigns object names, descriptions and ownership information. The "place()" helper function positions each object according to the shared hospital floor plan.

Each model uses local coordinates with its origin at floor level and its front facing the positive Z direction.

Modelling decisions

Primitive geometries were selected because they are lightweight, easy to transform and suitable for constructing recognisable hospital equipment without importing external 3D models.

The models use different materials to distinguish metal frames, rubber wheels, mattresses and other components.

| Member | Name | Adm. no. | Contribution | Pull requests |
|6|TIMOTHY ORULA|CIT-227-072/2024|CLINICALMODELS|---|
