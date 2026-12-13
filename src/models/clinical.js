
import * as THREE from 'three';
import { tag, place } from '../core/helpers.js';

// MATERIALS

const mat = {
  frame: new THREE.MeshStandardMaterial({ color: 0xb8c1c5, roughness: 0.65 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf1f0e9, roughness: 0.85 }),
  mattress: new THREE.MeshStandardMaterial({ color: 0xdce7e9, roughness: 0.9 }),
  blue: new THREE.MeshStandardMaterial({ color: 0x52778a, roughness: 0.8 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x343b40, roughness: 0.85 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x9ba5aa, metalness: 0.65, roughness: 0.35 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x292d30, roughness: 0.95 })
};

// GEOMETRY HELPERS

function addBox(parent, w, h, d, x, y, z, material) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
}

function addCylinder(parent, radius, height, x, y, z, material) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 20),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
}

// Wheels rotate around the X axis.
function addWheel(parent, radius, x, y, z, material = mat.rubber) {
  const mesh = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.008, 10, 24),
    material
  );

  mesh.rotation.y = Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);

  return mesh;
}
// 1. HOSPITAL BED
// Dimensions: 1.0 x 0.7 x 2.1 metres

function createHospitalBed() {
  const bed = new THREE.Group();
  bed.name = 'hospital-bed';

  const frame = new THREE.Group();
  frame.name = 'bed-frame';

  // Four legs and caster wheels
  for (const x of [-0.42, 0.42]) {
    for (const z of [-0.94, 0.94]) {
      addCylinder(frame, 0.035, 0.30, x, 0.21, z, mat.metal);
      addWheel(frame, 0.045, x, 0.06, z);
    }
  }

  addBox(frame, 0.94, 0.08, 1.98, 0, 0.35, 0, mat.frame);

  bed.add(frame);

  // Mattress assembly
  const mattress = new THREE.Group();
  mattress.name = 'mattress-assembly';

  addBox(mattress, 0.91, 0.16, 1.94, 0, 0.47, 0, mat.mattress);

  // Pillow
  addBox(mattress, 0.62, 0.07, 0.30, 0, 0.585, -0.76, mat.white);

  bed.add(mattress);

  // Headboard and footboard
  const boards = new THREE.Group();
  boards.name = 'headboard-and-footboard';

  addBox(boards, 0.98, 0.28, 0.055, 0, 0.56, -1.02, mat.blue);
  addBox(boards, 0.98, 0.25, 0.055, 0, 0.545, 1.02, mat.blue);

  bed.add(boards);

  // Safety rails
  const rails = new THREE.Group();
  rails.name = 'bed-safety-rails';

  for (const x of [-0.47, 0.47]) {
    addBox(rails, 0.035, 0.17, 1.20, x, 0.57, 0, mat.metal);
  }

  bed.add(rails);

  return bed;
}
// 2. IV STAND
// Dimensions: 0.4 x 1.8 x 0.4 metres


function createIVStand() {
  const stand = new THREE.Group();
  stand.name = 'iv-stand';

  // Weighted base
  addCylinder(stand, 0.045, 0.06, 0, 0.04, 0, mat.metal);

  // Four radial base supports
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2;

    const leg = addBox(
      stand, 0.035, 0.035, 0.35,
      Math.sin(angle) * 0.14,
      0.035,
      Math.cos(angle) * 0.14,
      mat.metal
    );

    leg.rotation.y = angle;
  }

  // Four small caster wheels
  for (const x of [-0.14, 0.14]) {
    for (const z of [-0.14, 0.14]) {
      const caster = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 12, 10),
        mat.rubber
      );

      caster.position.set(x, 0.025, z);
      stand.add(caster);
    }
  }

  // Main vertical pole
  addCylinder(stand, 0.018, 1.62, 0, 0.87, 0, mat.metal);

  // Top crossbar
  const crossbar = addCylinder(
    stand, 0.012, 0.36, 0, 1.70, 0, mat.metal
  );
  crossbar.rotation.z = Math.PI / 2;

  // Two hooks
  for (const x of [-0.16, 0.16]) {
    addCylinder(stand, 0.009, 0.12, x, 1.73, 0, mat.metal);
  }

  // Fluid bags
  for (const x of [-0.16, 0.16]) {
    addBox(stand, 0.105, 0.17, 0.045, x, 1.55, 0, mat.white);

    // Bag connection
    addCylinder(stand, 0.006, 0.09, x, 1.42, 0, mat.metal);
  }

  return stand;
}
// 3. MEDICAL TROLLEY
// Dimensions: 0.8 x 0.9 x 0.5 metres

function createMedicalTrolley() {
  const trolley = new THREE.Group();
  trolley.name = 'medical-trolley';

  // Supporting frame
  const frame = new THREE.Group();
  frame.name = 'trolley-frame';

  for (const x of [-0.34, 0.34]) {
    for (const z of [-0.19, 0.19]) {
      addCylinder(frame, 0.018, 0.73, x, 0.45, z, mat.metal);
      addWheel(frame, 0.032, x, 0.045, z);
    }
  }

  trolley.add(frame);

  // Shelves
  const shelves = new THREE.Group();
  shelves.name = 'trolley-shelves';

  addBox(shelves, 0.76, 0.045, 0.46, 0, 0.31, 0, mat.white);
  addBox(shelves, 0.76, 0.045, 0.46, 0, 0.77, 0, mat.white);

  // Raised edges on upper shelf
  for (const x of [-0.37, 0.37]) {
    addBox(shelves, 0.018, 0.075, 0.46, x, 0.82, 0, mat.metal);
  }

  trolley.add(shelves);

  // Medical supplies
  const supplies = new THREE.Group();
  supplies.name = 'medical-supplies';

  addBox(supplies, 0.15, 0.10, 0.14, -0.20, 0.845, -0.06, mat.blue);
  addBox(supplies, 0.12, 0.08, 0.12, 0.05, 0.835, 0.08, mat.white);

  trolley.add(supplies);

  // Rear handle
  const handle = addCylinder(
    trolley, 0.012, 0.12, 0.34, 0.84, -0.19, mat.metal
  );

  return trolley;
}
// 4. WHEELCHAIR
// Dimensions: 0.65 x 0.95 x 0.9 metres


function createWheelchair() {
  const chair = new THREE.Group();
  chair.name = 'wheelchair';

  // Seat and backrest
  const body = new THREE.Group();
  body.name = 'chair-body';

  addBox(body, 0.50, 0.07, 0.42, 0, 0.48, 0, mat.blue);
  addBox(body, 0.55, 0.40, 0.07, 0, 0.73, -0.19, mat.blue);

  chair.add(body);

  // Rear wheels
  const rearWheels = new THREE.Group();
  rearWheels.name = 'rear-wheels';

  for (const x of [-0.29, 0.29]) {
    addWheel(rearWheels, 0.27, x, 0.30, -0.13);

    addCylinder(
      rearWheels, 0.025, 0.04,
      x, 0.30, -0.13, mat.metal
    ).rotation.z = Math.PI / 2;
  }

  chair.add(rearWheels);

  // Rear frame and push handles
  const supports = new THREE.Group();
  supports.name = 'chair-supports';

  for (const x of [-0.25, 0.25]) {
    addCylinder(supports, 0.018, 0.55, x, 0.65, -0.19, mat.metal);
    addCylinder(supports, 0.022, 0.14, x, 0.88, -0.19, mat.dark);
  }

  chair.add(supports);

  // Armrests
  const arms = new THREE.Group();
  arms.name = 'armrests';

  for (const x of [-0.29, 0.29]) {
    addBox(arms, 0.07, 0.055, 0.40, x, 0.67, 0, mat.dark);
  }

  chair.add(arms);

  // Front caster supports and wheels
  const frontWheels = new THREE.Group();
  frontWheels.name = 'front-casters';

  for (const x of [-0.22, 0.22]) {
    addCylinder(frontWheels, 0.018, 0.35, x, 0.25, 0.24, mat.metal);

    // Small front wheel
    const caster = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 16, 12),
      mat.rubber
    );

    caster.position.set(x, 0.065, 0.33);
    frontWheels.add(caster);
  }

  chair.add(frontWheels);

  // Footrests
  const footrests = new THREE.Group();
  footrests.name = 'footrests';

  for (const x of [-0.16, 0.16]) {
    addBox(footrests, 0.15, 0.025, 0.14, x, 0.12, 0.37, mat.dark);
  }

  chair.add(footrests);

  return chair;
}
// BUILD CLINICAL ZONE

export function buildClinical() {
  const zone = new THREE.Group();
  zone.name = 'clinical-zone';

  const bed = createHospitalBed();
  tag(
    bed,
    'Hospital bed',
    'Patient bed with mattress, pillow, headboard, footboard and safety rails.',
    'Member 6'
  );
  place(bed, 'hospitalBed');

  const iv = createIVStand();
  tag(
    iv,
    'IV stand',
    'Intravenous fluid stand with vertical pole, hooks, bags and wheeled base.',
    'Member 6'
  );
  place(iv, 'ivStand');

  const trolley = createMedicalTrolley();
  tag(
    trolley,
    'Medical trolley',
    'Two-shelf medical trolley with metal frame, wheels and medical supplies.',
    'Member 6'
  );
  place(trolley, 'medicalTrolley');
  const wheelchair = createWheelchair();
  tag(
    wheelchair,
    'Wheelchair',
    'Manual wheelchair with seat, backrest, armrests, wheels and footrests.',
    'Member 6'
  );
  place(wheelchair, 'wheelchair');

  zone.add(bed, iv, trolley, wheelchair);

  return zone;
}
