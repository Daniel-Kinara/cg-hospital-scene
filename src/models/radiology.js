// Owner: Team leader. Zone 4 of the plan: Radiology / imaging (back left of the room).
// Objects: CT scanner (gantry + sliding table), control booth partition with a glass window,
// control console with two monitors, X-ray viewer on the wall.
// Names used by animation/extrasAnimation.js: 'ct-table', 'ct-rotor', 'scan-lamp'.
import * as THREE from 'three';
import { tag } from '../core/helpers.js';
import { placeExtra } from '../core/layoutExtras.js';
import {
  box, cylinder, part, solid, glow, glassBox, canvasTexture, paint, signBoard, screenPlane,
} from '../core/builders.js';

const COLOR = {
  body: 0xeceff1,
  accent: 0x90a4ae,
  dark: 0x37474f,
  bore: 0x263238,
  pad: 0x4a78a5,
  wall: 0xcfd8dc,
  frame: 0x607d8b,
  desk: 0xe0e6e9,
  black: 0x1c1f22,
  chair: 0x455a64,
};

// Bore geometry shared by the housing, the liner and the rotor
const BORE_Y = 1.15;  // height of the bore centre above the floor
const BORE_R = 0.4;   // radius of the opening (0.8 m wide, large enough for a patient)

// ---- CT scanner ---------------------------------------------------------------------------------
// The housing is ONE extruded shape: a rounded rectangle with a circular hole (THREE.Shape + hole
// + ExtrudeGeometry). The bore axis runs along Z; the table comes out towards +Z.
function createGantryHousing() {
  const w = 1.9;
  const h = 2.0;
  const r = 0.3;
  const y0 = 0.15;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2 + r, y0);
  shape.lineTo(w / 2 - r, y0);
  shape.quadraticCurveTo(w / 2, y0, w / 2, y0 + r);
  shape.lineTo(w / 2, y0 + h - r);
  shape.quadraticCurveTo(w / 2, y0 + h, w / 2 - r, y0 + h);
  shape.lineTo(-w / 2 + r, y0 + h);
  shape.quadraticCurveTo(-w / 2, y0 + h, -w / 2, y0 + h - r);
  shape.lineTo(-w / 2, y0 + r);
  shape.quadraticCurveTo(-w / 2, y0, -w / 2 + r, y0);

  const hole = new THREE.Path();
  hole.absarc(0, BORE_Y, BORE_R + 0.04, 0, Math.PI * 2, true); // +0.04: the bevel eats 4 cm
  shape.holes.push(hole);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.7, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 24,
  });
  geometry.translate(0, 0, -0.35); // centre the thickness on z = 0
  return solid(geometry, COLOR.body, [0, 0, 0], { roughness: 0.45 });
}

function createCtTable() {
  const table = new THREE.Group();
  table.name = 'ct-table';
  // Front end starts at z = 0.7 and slides to z = -0.3 (inside the gantry) during a scan
  part(table, box([0.46, 0.07, 2.0], COLOR.accent, [0, 0.91, 1.7]), 'table-top');
  part(table, box([0.42, 0.04, 1.9], COLOR.pad, [0, 0.965, 1.72]), 'table-pad');
  table.userData = { restZ: 0, scanZ: -1.0 };
  return table;
}

function createCtScanner() {
  const g = new THREE.Group();

  part(g, createGantryHousing(), 'gantry-housing');

  // Bore: a dark open tube and a light ring on each face
  const liner = part(g, cylinder(BORE_R, 0.78, COLOR.bore, [0, BORE_Y, 0], 32), 'bore-liner');
  liner.rotation.x = Math.PI / 2;
  liner.material.side = THREE.DoubleSide;
  for (const z of [-0.395, 0.395]) {
    const ring = part(g, solid(new THREE.TorusGeometry(BORE_R + 0.01, 0.025, 12, 40), COLOR.accent, [0, BORE_Y, z]), 'bore-ring');
    ring.castShadow = false;
  }

  // Display and light strip on the front face
  part(g, glow(box([1.0, 0.03, 0.01], 0x29b6f6, [0, 1.92, 0.4]), 0x29b6f6, 1.1), 'led-strip');
  part(g, glow(box([0.34, 0.12, 0.01], 0x80d8ff, [0.62, 1.62, 0.4]), 0x80d8ff, 0.8), 'gantry-display');

  // Rotor light: spins around the bore while scanning
  const rotor = new THREE.Group();
  rotor.name = 'ct-rotor';
  rotor.position.set(0, BORE_Y, 0.4);
  part(rotor, glow(box([0.14, 0.06, 0.012], 0xff5252, [0.55, 0, 0]), 0xff5252, 0.5), 'rotor-light');
  part(rotor, glow(box([0.14, 0.06, 0.012], 0xff5252, [-0.55, 0, 0]), 0xff5252, 0.5), 'rotor-light');
  g.add(rotor);

  // Feet
  for (const sx of [-1, 1]) {
    part(g, box([0.25, 0.15, 0.6], COLOR.dark, [sx * 0.7, 0.075, 0]), 'foot');
  }

  // Fixed pedestal under the table, and the sliding table on top
  part(g, box([0.6, 0.05, 0.8], COLOR.dark, [0, 0.025, 1.95]), 'pedestal-base');
  part(g, box([0.4, 0.62, 0.45], COLOR.accent, [0, 0.36, 1.95]), 'pedestal-column');
  part(g, box([0.5, 0.12, 0.9], COLOR.body, [0, 0.78, 1.95]), 'pedestal-cradle');
  g.add(createCtTable());

  return tag(g, 'CT scanner', 'CT scanner: extruded gantry with a bore, rotor light and a sliding patient table', 'Team leader');
}

// ---- Control booth partition with a glass viewing window --------------------------------------
// Runs along Z at x = 0 of its own origin; the scanner is on the -X side, the console on +X.
function createBoothPartition() {
  const g = new THREE.Group();
  const LENGTH = 2.7;

  part(g, box([0.14, 0.95, LENGTH], COLOR.wall, [0, 0.475, 0]), 'lower-wall');
  part(g, box([0.14, 0.6, LENGTH], COLOR.wall, [0, 2.3, 0]), 'upper-band');
  part(g, box([0.16, 0.04, LENGTH], COLOR.frame, [0, 2.62, 0]), 'top-cap');
  part(g, glassBox([0.05, 1.05, LENGTH - 0.2], [0, 1.475, 0]), 'viewing-glass');
  for (const z of [-LENGTH / 2 + 0.05, 0, LENGTH / 2 - 0.05]) {
    part(g, box([0.14, 1.05, 0.1], COLOR.frame, [0, 1.475, z]), 'window-post');
  }

  // Yellow radiation warning on the scanner side (-X)
  const warning = signBoard(0.5, 0.6, canvasTexture(256, 300, (c, w, h) => {
    c.fillStyle = '#ffd600';
    c.fillRect(0, 0, w, h);
    paint.trefoil(c, w / 2, h * 0.4, w * 0.3);
    paint.text(c, 'RADIATION', w / 2, h * 0.82, { size: 40, color: '#111', maxWidth: w - 20 });
    paint.text(c, 'AREA', w / 2, h * 0.93, { size: 36, color: '#111' });
  }), { glowLevel: 0.25 });
  warning.position.set(-0.075, 2.3, 0.8);
  warning.rotation.y = -Math.PI / 2;
  warning.name = 'radiation-warning';
  g.add(warning);

  // Lamp sign that lights up while a scan runs
  const lamp = signBoard(0.7, 0.2, canvasTexture(512, 144, (c, w, h) => {
    c.fillStyle = '#2a0707';
    c.fillRect(0, 0, w, h);
    paint.text(c, 'X-RAY IN USE', w / 2, h / 2, { size: 78, color: '#ff4a3d', maxWidth: w - 30 });
  }), { glowLevel: 0.12 });
  lamp.position.set(-0.075, 2.3, -0.7);
  lamp.rotation.y = -Math.PI / 2;
  lamp.name = 'scan-lamp';
  lamp.children.forEach((child) => { if (child.name === 'face') child.name = 'scan-lamp-face'; });
  g.add(lamp);

  return tag(g, 'Control booth partition', 'Lead-lined partition with a glass viewing window between scanner room and booth', 'Team leader');
}

// ---- Control console (desk, two monitors, keyboard, chair) -------------------------------------
// Front (+Z) is where the operator sits; the desk back faces the glass.
function createControlConsole() {
  const g = new THREE.Group();

  part(g, box([1.5, 0.04, 0.7], COLOR.desk, [0, 0.74, 0]), 'desk-top');
  for (const sx of [-1, 1]) {
    part(g, box([0.04, 0.72, 0.66], COLOR.frame, [sx * 0.73, 0.36, 0]), 'desk-side');
  }
  part(g, box([1.42, 0.45, 0.03], COLOR.frame, [0, 0.45, -0.3]), 'modesty-panel');

  // Monitors: one shows a CT slice, one shows study details
  const scanTexture = canvasTexture(256, 192, (c, w, h) => paint.ctSlice(c, w, h));
  const infoTexture = canvasTexture(256, 192, (c, w, h) => {
    c.fillStyle = '#04121c';
    c.fillRect(0, 0, w, h);
    paint.text(c, 'CT HEAD', 20, 26, { size: 22, color: '#7fe3ff', align: 'left' });
    ['Slice 042 / 128', 'kV 120   mA 200', 'Pitch 0.98', 'Patient: demo', 'Status: READY']
      .forEach((line, i) => paint.text(c, line, 20, 62 + i * 26, { size: 17, color: '#9fdcc0', weight: 'normal', align: 'left' }));
  });
  [[-0.35, scanTexture, 'ct-monitor-screen'], [0.35, infoTexture, 'ct-info-screen']].forEach(([x, texture, name]) => {
    part(g, box([0.12, 0.02, 0.1], COLOR.black, [x, 0.77, -0.08]), 'monitor-foot');
    part(g, box([0.04, 0.2, 0.03], COLOR.black, [x, 0.87, -0.1]), 'monitor-neck');
    part(g, box([0.5, 0.32, 0.03], COLOR.black, [x, 1.1, -0.1]), 'monitor-case');
    const screen = part(g, screenPlane(0.46, 0.28, texture, 0.9), name);
    screen.position.set(x, 1.1, -0.083);
  });
  part(g, box([0.42, 0.015, 0.14], COLOR.black, [0, 0.7675 + 0.012, 0.15]), 'keyboard');
  part(g, box([0.06, 0.02, 0.1], COLOR.black, [0.35, 0.775, 0.15]), 'mouse');

  // Operator chair (faces the desk, so its back is on the +Z side)
  part(g, cylinder(0.22, 0.06, COLOR.chair, [0, 0.5, 0.85], 20), 'seat');
  part(g, box([0.4, 0.45, 0.05], COLOR.chair, [0, 0.8, 1.07]), 'backrest');
  part(g, cylinder(0.03, 0.4, COLOR.dark, [0, 0.27, 0.85], 10), 'stem');
  part(g, cylinder(0.25, 0.04, COLOR.dark, [0, 0.04, 0.85], 5), 'star-base');

  return tag(g, 'Control console', 'Operator desk with two monitors showing a CT slice and study data', 'Team leader');
}

// ---- X-ray viewer (light box) on the wall -----------------------------------------------------
function createXrayViewer() {
  const texture = canvasTexture(384, 256, (c, w, h) => {
    c.fillStyle = '#f4f7fa';
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(w * 0.17, h * 0.06);
    c.scale(0.66, 0.88);
    paint.xray(c, w, h);
    c.restore();
  });
  const board = signBoard(0.95, 0.65, texture, { depth: 0.06, frame: COLOR.frame, glowLevel: 0.95 });
  return tag(board, 'X-ray viewer', 'Wall-mounted light box with a chest X-ray film', 'Team leader');
}

export function buildRadiology() {
  const zone = new THREE.Group();
  zone.name = 'radiology-zone';
  zone.add(
    placeExtra(createCtScanner(), 'ctScanner'),
    placeExtra(createBoothPartition(), 'boothPartition'),
    placeExtra(createControlConsole(), 'controlConsole'),
    placeExtra(createXrayViewer(), 'xrayViewer'),
  );
  return zone;
}