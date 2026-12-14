// Owner: Team leader. Zone 2 of the plan: Emergency / triage bay (front right of the room).
// Objects: stretcher, crash cart with defibrillator, oxygen cylinder, triage privacy curtains.
// Same team rules as the members' files: origin at the floor, front faces +Z, metres, primitives,
// tag() makes an object clickable and place() puts it where core/layoutExtras.js says.
import * as THREE from 'three';
import { tag } from '../core/helpers.js';
import { placeExtra } from '../core/layoutExtras.js';
import { box, cylinder, part, rod, wheel, sphere, glow, drape } from '../core/builders.js';

const COLOR = {
  steel: 0xb0bec5,
  steelDark: 0x78909c,
  dark: 0x37474f,
  black: 0x1c1f22,
  vinyl: 0x3f7fa6,   // stretcher mattress
  sheet: 0xf5f7f8,
  red: 0xc62828,     // crash cart
  redDark: 0x8e1b1b,
  white: 0xffffff,
  oxygen: 0x2e7d32,
  brass: 0xc6a700,
  curtain: 0x80cbc4,
  curtainTop: 0xe0f2f1,
};

// ---- Stretcher (gurney) ---------------------------------------------------------------------
// 0.7 m wide, about 2 m long, mattress top at 0.8 m. Head at -Z, push handle at +Z.
function createStretcher() {
  const g = new THREE.Group();

  part(g, box([0.62, 0.06, 1.7], COLOR.steel, [0, 0.22, 0]), 'base-frame');
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      part(g, box([0.05, 0.12, 0.07], COLOR.dark, [sx * 0.27, 0.16, sz * 0.7]), 'caster-fork');
      part(g, wheel(0.08, 0.04, COLOR.black, [sx * 0.27, 0.08, sz * 0.7]), 'wheel');
    }
  }
  for (const sz of [-0.5, 0.5]) {
    part(g, cylinder(0.045, 0.38, COLOR.steelDark, [0, 0.44, sz]), 'hydraulic-column');
  }
  part(g, box([0.66, 0.06, 1.9], COLOR.steel, [0, 0.66, 0]), 'upper-frame');
  part(g, box([0.66, 0.1, 1.84], COLOR.vinyl, [0, 0.74, 0]), 'mattress');
  part(g, box([0.68, 0.035, 1.1], COLOR.sheet, [0, 0.8075, 0.35]), 'blanket');
  part(g, sphere(0.2, COLOR.white, [0, 0.845, -0.7], [0.9, 0.28, 0.6]), 'pillow');
  part(g, box([0.5, 0.08, 0.04], COLOR.dark, [0, 0.66, -0.97]), 'head-bumper');
  part(g, box([0.5, 0.08, 0.04], COLOR.dark, [0, 0.66, 0.97]), 'foot-bumper');

  // Side rails: a top bar, a middle bar and two posts on each side
  for (const sx of [-1, 1]) {
    const x = sx * 0.36;
    part(g, rod([x, 0.98, -0.35], [x, 0.98, 0.65], 0.018, COLOR.steel), 'rail-top');
    part(g, rod([x, 0.88, -0.35], [x, 0.88, 0.65], 0.014, COLOR.steel), 'rail-middle');
    part(g, rod([x, 0.7, -0.35], [x, 0.98, -0.35], 0.016, COLOR.steel), 'rail-post');
    part(g, rod([x, 0.7, 0.65], [x, 0.98, 0.65], 0.016, COLOR.steel), 'rail-post');
  }

  // Push handle at the foot end
  for (const sx of [-1, 1]) {
    part(g, rod([sx * 0.3, 0.7, 0.96], [sx * 0.3, 1.02, 1.02], 0.018, COLOR.steelDark), 'handle-post');
  }
  part(g, rod([-0.3, 1.02, 1.02], [0.3, 1.02, 1.02], 0.02, COLOR.steelDark), 'handle-bar');

  return tag(g, 'Stretcher', 'Emergency gurney: wheeled frame, mattress, pillow, side rails and push handle', 'Team leader');
}

// ---- Crash cart with defibrillator ---------------------------------------------------------
// 0.62 m wide, 0.5 m deep, top at 0.95 m. The drawer fronts face +Z.
function createCrashCart() {
  const g = new THREE.Group();

  part(g, box([0.58, 0.05, 0.46], COLOR.dark, [0, 0.125, 0]), 'base-plate');
  part(g, box([0.62, 0.78, 0.5], COLOR.red, [0, 0.54, 0]), 'cabinet');
  part(g, box([0.68, 0.04, 0.56], COLOR.steel, [0, 0.95, 0]), 'top-shelf');
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      part(g, wheel(0.05, 0.03, COLOR.black, [sx * 0.26, 0.05, sz * 0.2]), 'caster');
    }
  }
  // Four drawers: darker front, steel handle
  [0.24, 0.42, 0.6, 0.78].forEach((y, i) => {
    part(g, box([0.56, 0.16, 0.02], COLOR.redDark, [0, y, 0.255]), `drawer-${i + 1}`);
    part(g, box([0.3, 0.025, 0.03], COLOR.steel, [0, y + 0.03, 0.28]), `drawer-handle-${i + 1}`);
  });
  // White cross on the side
  part(g, box([0.012, 0.2, 0.06], COLOR.white, [0.316, 0.55, 0]), 'cross-vertical');
  part(g, box([0.012, 0.06, 0.2], COLOR.white, [0.316, 0.55, 0]), 'cross-horizontal');
  // Push handle at the back
  for (const sx of [-1, 1]) {
    part(g, rod([sx * 0.25, 0.93, -0.28], [sx * 0.25, 1.08, -0.28], 0.015, COLOR.steelDark), 'handle-post');
  }
  part(g, rod([-0.25, 1.08, -0.28], [0.25, 1.08, -0.28], 0.018, COLOR.steelDark), 'handle-bar');

  // Defibrillator on top
  part(g, box([0.42, 0.2, 0.3], COLOR.dark, [0, 1.07, 0.02]), 'defibrillator-body');
  part(g, glow(box([0.2, 0.12, 0.01], 0x2cff7f, [-0.07, 1.1, 0.172]), 0x2cff7f, 0.9), 'defibrillator-screen');
  part(g, box([0.05, 0.05, 0.02], 0xff6f00, [0.11, 1.12, 0.17]), 'shock-button');
  part(g, box([0.05, 0.03, 0.02], 0x66bb6a, [0.11, 1.05, 0.17]), 'power-button');
  for (const sx of [-1, 1]) {
    part(g, box([0.07, 0.05, 0.12], COLOR.black, [sx * 0.25, 1.1, 0.02]), 'paddle');
  }
  part(g, box([0.28, 0.03, 0.04], COLOR.steelDark, [0, 1.19, 0.02]), 'carry-handle');

  return tag(g, 'Crash cart', 'Resuscitation cart: red drawer cabinet, casters and a defibrillator on top', 'Team leader');
}

// ---- Oxygen cylinder on a small trolley --------------------------------------------------------
function createOxygenCylinder() {
  const g = new THREE.Group();

  part(g, box([0.34, 0.03, 0.3], COLOR.dark, [0, 0.08, 0]), 'trolley-base');
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      part(g, wheel(0.045, 0.03, COLOR.black, [sx * 0.17, 0.045, sz * 0.12]), 'wheel');
    }
  }
  part(g, rod([-0.14, 0.09, -0.15], [-0.14, 0.95, -0.17], 0.012, COLOR.steelDark), 'frame-rod');
  part(g, rod([0.14, 0.09, -0.15], [0.14, 0.95, -0.17], 0.012, COLOR.steelDark), 'frame-rod');
  part(g, cylinder(0.075, 0.82, COLOR.oxygen, [0, 0.55, 0], 24), 'tank');
  part(g, sphere(0.075, COLOR.white, [0, 0.96, 0], [1, 0.8, 1]), 'tank-shoulder');
  part(g, cylinder(0.02, 0.07, COLOR.brass, [0, 1.03, 0], 12), 'valve');
  part(g, box([0.07, 0.08, 0.06], COLOR.steelDark, [0, 1.1, 0]), 'regulator');
  const gauge = part(g, cylinder(0.035, 0.015, COLOR.white, [0, 1.12, 0.04], 16), 'gauge');
  gauge.rotation.x = Math.PI / 2;
  part(g, cylinder(0.082, 0.03, COLOR.steelDark, [0, 0.5, -0.0], 20), 'strap');

  return tag(g, 'Oxygen cylinder', 'Portable oxygen cylinder with regulator, gauge and trolley', 'Team leader');
}

// ---- Triage privacy curtains on a ceiling rail ------------------------------------------------
// Origin = centre of the bay. Rail at y = 2.82 hangs from the ceiling (3.2 m). Curtains are
// pleated planes (sine wave on the vertices) with a see-through mesh strip at the top.
function createTriageCurtains() {
  const g = new THREE.Group();
  const RAIL_Y = 2.82;

  const rails = [
    [[-2.0, RAIL_Y, -1.5], [1.8, RAIL_Y, -1.5]], // back
    [[-2.0, RAIL_Y, -1.5], [-2.0, RAIL_Y, 0.3]], // left
    [[1.8, RAIL_Y, -1.5], [1.8, RAIL_Y, -0.2]],  // right
  ];
  rails.forEach(([from, to]) => part(g, rod(from, to, 0.012, COLOR.steel), 'ceiling-rail'));
  const hangers = [[-2, -1.5], [-0.6, -1.5], [0.8, -1.5], [1.8, -1.5], [-2, -0.6], [-2, 0.3], [1.8, -0.8]];
  hangers.forEach(([x, z]) => part(g, rod([x, RAIL_Y, z], [x, 3.2, z], 0.006, COLOR.steelDark, 6), 'hanger'));

  const panels = [
    { length: 3.6, centre: [-0.1, -1.5], rotationY: 0, folds: 14 },        // back
    { length: 1.6, centre: [-2.0, -0.6], rotationY: Math.PI / 2, folds: 6 }, // left
    { length: 1.2, centre: [1.8, -0.8], rotationY: Math.PI / 2, folds: 5 },  // right
  ];
  panels.forEach(({ length, centre, rotationY, folds }, i) => {
    const side = new THREE.Group();
    side.position.set(centre[0], 0, centre[1]);
    side.rotation.y = rotationY;
    const cloth = drape(length, 2.15, COLOR.curtain, folds);
    cloth.position.y = 0.3 + 1.075; // hem 0.3 m above the floor
    const mesh = drape(length, 0.4, COLOR.curtainTop, folds, 0.05, 0.55);
    mesh.position.y = 2.45 + 0.2;
    part(side, cloth, 'cloth');
    part(side, mesh, 'mesh-strip');
    side.name = ['back', 'left', 'right'][i];
    g.add(side);
  });

  return tag(g, 'Triage curtains', 'Pleated privacy curtains hanging from a ceiling-mounted rail', 'Team leader');
}

export function buildEmergency() {
  const zone = new THREE.Group();
  zone.name = 'emergency-zone';
  zone.add(
    placeExtra(createStretcher(), 'stretcher'),
    placeExtra(createCrashCart(), 'crashCart'),
    placeExtra(createOxygenCylinder(), 'oxygenCylinder'),
    placeExtra(createTriageCurtains(), 'triageCurtains'),
  );
  return zone;
}