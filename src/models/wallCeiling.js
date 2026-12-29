// Owner: Member 9, Modeller E (wall and ceiling details)
// Built strictly from Three.js primitives (Box, Cylinder, Torus, Plane).
// Origin at base/mounting surface, front faces +Z, dimensions in metres.
import * as THREE from 'three';
import { material, box, cylinder, tag, place } from '../core/helpers.js';
import { WINDOWS } from '../core/layout.js';

function createWallClock() {
  const group = tag(
    new THREE.Group(),
    'Wall clock',
    'Circular hospital wall clock with 12 trigonometric hour markers and hour/minute hands.',
    'Member 9'
  );

  const radius = 0.225; // Matches 0.45m diameter placeholder
  const centerY = radius;

  // Outer bezel (Torus lies in XY plane, naturally facing +Z)
  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.018, 16, 48),
    material(0x1e293b, { metalness: 0.4, roughness: 0.4 })
  );
  bezel.position.set(0, centerY, 0.02);
  bezel.castShadow = true;
  bezel.receiveShadow = true;
  group.add(bezel);

  // Clock dial face (Cylinder axis is Y by default; rotate X by PI/2 to face +Z)
  const face = cylinder(radius - 0.008, 0.02, 0xf8fafc, [0, centerY, 0.012], 36);
  face.rotation.x = Math.PI / 2;
  group.add(face);

  // 12 hour markers positioned via cos and sin around the dial
  const markerRadius = radius - 0.038;
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const x = Math.cos(angle) * markerRadius;
    const y = centerY + Math.sin(angle) * markerRadius;
    const isCardinal = i % 3 === 0;

    const mark = box(
      [isCardinal ? 0.012 : 0.007, isCardinal ? 0.028 : 0.018, 0.006],
      0x0f172a,
      [x, y, 0.025]
    );
    // Align marker radially toward center
    mark.rotation.z = angle - Math.PI / 2;
    group.add(mark);
  }

  // Center pin
  const pin = cylinder(0.012, 0.016, 0x0f172a, [0, centerY, 0.03], 16);
  pin.rotation.x = Math.PI / 2;
  group.add(pin);

  // Hour hand (pivoted at center)
  const hourPivot = new THREE.Group();
  hourPivot.position.set(0, centerY, 0.028);
  hourPivot.rotation.z = -Math.PI / 3; // ~2 o'clock
  hourPivot.add(box([0.012, 0.11, 0.005], 0x0f172a, [0, 0.045, 0]));
  group.add(hourPivot);

  // Minute hand (pivoted at center)
  const minutePivot = new THREE.Group();
  minutePivot.position.set(0, centerY, 0.033);
  minutePivot.rotation.z = Math.PI / 6; // ~11 o'clock
  minutePivot.add(box([0.008, 0.16, 0.005], 0xdc2626, [0, 0.068, 0]));
  group.add(minutePivot);

  return place(group, 'wallClock');
}

function createNoticeBoard() {
  const group = tag(
    new THREE.Group(),
    'Notice board',
    'Framed hospital cork notice board with pinned health advisories and duty rosters.',
    'Member 9'
  );

  const width = 1.2;
  const height = 0.8;
  const frameThick = 0.04;
  const depth = 0.04;
  const centerY = height / 2;

  // Cork backing board (sits flush against wall at z = 0)
  group.add(box([width - frameThick, height - frameThick, 0.02], 0xb47b44, [0, centerY, 0.01]));

  // Wooden/aluminium perimeter frame (4 box bars)
  const frameColor = 0x475569;
  group.add(
    box([width, frameThick, depth], frameColor, [0, height - frameThick / 2, depth / 2]), // Top
    box([width, frameThick, depth], frameColor, [0, frameThick / 2, depth / 2]),          // Bottom
    box([frameThick, height - 2 * frameThick, depth], frameColor, [-width / 2 + frameThick / 2, centerY, depth / 2]), // Left
    box([frameThick, height - 2 * frameThick, depth], frameColor, [width / 2 - frameThick / 2, centerY, depth / 2])   // Right
  );

  // Pinned notices (offset slightly to z = 0.023 to avoid z-fighting)
  const notices = [
    { x: -0.34, y: 0.52, w: 0.26, h: 0.34, color: 0xffffff, pin: 0xdc2626, tilt: 0.03 },
    { x:  0.00, y: 0.54, w: 0.30, h: 0.32, color: 0xfef9c3, pin: 0x2563eb, tilt: -0.02 },
    { x:  0.35, y: 0.50, w: 0.25, h: 0.35, color: 0xe0f2fe, pin: 0x16a34a, tilt: 0.02 },
    { x: -0.18, y: 0.22, w: 0.32, h: 0.20, color: 0xffffff, pin: 0xdc2626, tilt: -0.01 },
    { x:  0.22, y: 0.21, w: 0.28, h: 0.21, color: 0xfef3c7, pin: 0x2563eb, tilt: 0.02 },
  ];

  for (const n of notices) {
    const sheet = new THREE.Mesh(
      new THREE.PlaneGeometry(n.w, n.h),
      material(n.color, { roughness: 0.8 })
    );
    sheet.position.set(n.x, n.y, 0.023);
    sheet.rotation.z = n.tilt;
    sheet.receiveShadow = true;
    group.add(sheet);

    const pin = cylinder(0.009, 0.012, n.pin, [n.x, n.y + n.h / 2 - 0.02, 0.028], 12);
    pin.rotation.x = Math.PI / 2;
    group.add(pin);
  }

  return place(group, 'noticeBoard');
}

function createCeilingLights() {
  const group = tag(
    new THREE.Group(),
    'Ceiling lights',
    'Recessed hospital LED ceiling light panels with emissive diffusers.',
    'Member 9'
  );

  // Confirm panel offsets with Member 10 so point/area lights align
  const panelOffsets = [
    [-3.5, 0, -2.8],
    [ 3.5, 0, -2.8],
    [-3.5, 0,  2.8],
    [ 3.5, 0,  2.8],
  ];

  const housingMat = material(0xe2e8f0, { metalness: 0.3, roughness: 0.5 });
  const diffuserMat = material(0xffffff, {
    emissive: 0xf0f9ff,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  for (const [px, , pz] of panelOffsets) {
    const panel = new THREE.Group();
    panel.position.set(px, 0, pz);

    // Outer metallic housing touching ceiling (3.15 + 0.05 = 3.20m)
    const housing = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.45), housingMat);
    housing.position.set(0, 0.03, 0);
    panel.add(housing);

    // Emissive diffuser face pointing downward
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.015, 0.37), diffuserMat);
    diffuser.position.set(0, 0.008, 0);
    panel.add(diffuser);

    group.add(panel);
  }

  return place(group, 'ceilingLights');
}

function createWindowBlinds() {
  const blindsZone = new THREE.Group();
  blindsZone.name = 'window-blinds';

  WINDOWS.forEach((win, index) => {
    const blindGroup = tag(
      new THREE.Group(),
      `Window blinds ${index + 1}`,
      'Horizontal slatted hospital window blinds.',
      'Member 9'
    );

    const { width, height, centre, wall } = win;
    const slatCount = 18;
    const slatSpacing = height / slatCount;

    // Top headrail box
    blindGroup.add(box([width + 0.04, 0.04, 0.045], 0xcbd5e1, [0, height / 2, 0]));

    // Horizontal slats generated in a loop
    for (let i = 0; i < slatCount; i++) {
      const y = height / 2 - 0.04 - i * slatSpacing;
      const slat = box([width, 0.006, 0.032], 0xf1f5f9, [0, y, 0]);
      slat.rotation.x = 0.35; // Tilted slightly to filter daylight
      blindGroup.add(slat);
    }

    // Bottom weighted rail
    blindGroup.add(box([width, 0.02, 0.035], 0xcbd5e1, [0, -height / 2 + 0.01, 0]));

    // Position flush on the inner wall face (wallThickness = 0.15 => inner face at +/- 6.925)
    if (wall === 'right') {
      blindGroup.position.set(centre[0] - 0.09, centre[1], centre[2]);
      blindGroup.rotation.y = -Math.PI / 2; // Front (+Z) faces inward (-X)
    } else if (wall === 'left') {
      blindGroup.position.set(centre[0] + 0.09, centre[1], centre[2]);
      blindGroup.rotation.y = Math.PI / 2;
    } else {
      blindGroup.position.set(centre[0], centre[1], centre[2]);
    }

    blindsZone.add(blindGroup);
  });

  return blindsZone;
}

export function createCeilingFan(name = 'Ceiling fan', position = LAYOUT.ceilingFan.position) {
  const group = tag(
    new THREE.Group(),
    name,
    'Three-blade hospital ceiling fan with canopy, downrod, motor housing, and rotating rotor.',
    'Member 9'
  );

  // Placed at y = 3.0m; ceiling is at 3.2m, so mount extends +0.20m upward
  // 1. Ceiling canopy flush against ceiling (y = 0.20m)
  group.add(cylinder(0.08, 0.04, 0xe2e8f0, [0, 0.18, 0], 24));

  // 2. Vertical downrod connecting canopy to motor
  group.add(cylinder(0.018, 0.18, 0x94a3b8, [0, 0.10, 0], 16));

  // 3. Stationary central motor housing
  group.add(cylinder(0.11, 0.07, 0xf8fafc, [0, 0.01, 0], 28));

  // 4. Rotating child group explicitly named 'fan-rotor' for Member 12
  const rotor = new THREE.Group();
  rotor.name = 'fan-rotor';
  rotor.userData.spinFan = true;
  rotor.position.set(0, -0.01, 0);

  // Lower rotor hub cap
  rotor.add(cylinder(0.075, 0.03, 0xcbd5e1, [0, -0.01, 0], 24));

  // 3 blades spaced 120 degrees apart around the rotor
  const bladeCount = 3;
  const bladeLength = 0.56;
  for (let i = 0; i < bladeCount; i++) {
    const bladePivot = new THREE.Group();
    bladePivot.rotation.y = (i / bladeCount) * Math.PI * 2;

    // Blade arm bracket
    bladePivot.add(box([0.08, 0.012, 0.03], 0x64748b, [0.10, 0, 0]));

    // Airfoil blade with slight pitch angle around X
    const blade = box([bladeLength, 0.008, 0.12], 0xf1f5f9, [0.12 + bladeLength / 2, 0, 0]);
    blade.rotation.x = 0.14;
    bladePivot.add(blade);

    rotor.add(bladePivot);
  }

  group.add(rotor);
  group.position.set(...position);
  return group;
}

export function buildWallCeiling() {
  const zone = new THREE.Group();
  zone.name = 'wall-ceiling-zone';
  zone.add(
    createWallClock(),
    createNoticeBoard(),
    createCeilingLights(),
    createWindowBlinds(),
    createCeilingFan(),
  );
  return zone;
}
