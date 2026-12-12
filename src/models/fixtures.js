// Owner: Member 7, Modeller C (fixtures)
// Origin at the base of each object, front faces +Z, sizes in metres.
// Door panels are named 'door-panel-left' and 'door-panel-right' (Member 12 animates them).
import * as THREE from 'three';
import { tag, place } from '../core/helpers.js';

// Small helpers so each object is easy to read
const material = (color) => new THREE.MeshStandardMaterial({ color });

function mesh(geometry, color, x, y, z) {
  const m = new THREE.Mesh(geometry, material(color));
  m.position.set(x, y, z);
  return m;
}

const box = (w, h, d, color, x, y, z) =>
  mesh(new THREE.BoxGeometry(w, h, d), color, x, y, z);

const cylinder = (rTop, rBottom, h, color, x, y, z) =>
  mesh(new THREE.CylinderGeometry(rTop, rBottom, h, 24), color, x, y, z);

function createCabinet() {
  const group = new THREE.Group();
  group.add(
    box(1.2, 1.8, 0.46, 0x8b5a2b, 0, 0.9, -0.02),        // body
    box(0.57, 1.7, 0.02, 0xa9713b, -0.295, 0.9, 0.22),   // left door
    box(0.57, 1.7, 0.02, 0xa9713b, 0.295, 0.9, 0.22),    // right door
    box(0.03, 0.25, 0.02, 0x333333, -0.06, 0.95, 0.24),  // left handle
    box(0.03, 0.25, 0.02, 0x333333, 0.06, 0.95, 0.24),   // right handle
  );
  tag(group, 'Cabinet', 'Two-door storage cabinet', 'Member 7');
  place(group, 'cabinet');
  return group;
}

function createWaterDispenser() {
  const group = new THREE.Group();
  const tapRed = cylinder(0.02, 0.02, 0.06, 0xcc3333, -0.08, 0.75, 0.22);
  const tapBlue = cylinder(0.02, 0.02, 0.06, 0x3366cc, 0.08, 0.75, 0.22);
  tapRed.rotation.x = Math.PI / 2;   // point the taps forward
  tapBlue.rotation.x = Math.PI / 2;
  group.add(
    box(0.4, 0.95, 0.4, 0xeeeeee, 0, 0.475, 0),          // body
    cylinder(0.05, 0.05, 0.05, 0x66aadd, 0, 0.975, 0),   // bottle neck
    cylinder(0.16, 0.16, 0.3, 0x66aadd, 0, 1.15, 0),     // bottle
    box(0.26, 0.02, 0.08, 0x777777, 0, 0.6, 0.22),       // drip tray
    tapRed,
    tapBlue,
  );
  tag(group, 'Water dispenser', 'Hot and cold drinking water', 'Member 7');
  place(group, 'waterDispenser');
  return group;
}

function createSignboard() {
  const group = new THREE.Group();

  // Draw the word on a 2D canvas, then use the canvas as a texture
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0b4f8a';
  ctx.fillRect(0, 0, 1024, 256);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 140px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RECEPTION', 512, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(1.52, 0.34),
    new THREE.MeshStandardMaterial({ map: texture }),
  );
  face.position.set(0, 0.2, 0.031);   // just in front of the board

  group.add(box(1.6, 0.4, 0.06, 0x222222, 0, 0.2, 0), face);
  tag(group, 'Signboard', 'Reception sign', 'Member 7');
  place(group, 'signboard');
  return group;
}

function createPlant() {
  const group = new THREE.Group();
  const rim = mesh(new THREE.TorusGeometry(0.2, 0.02, 8, 24), 0x9c4a2f, 0, 0.4, 0);
  rim.rotation.x = Math.PI / 2;       // lay the ring flat

  group.add(
    cylinder(0.2, 0.15, 0.4, 0xb35a3a, 0, 0.2, 0),       // pot
    rim,
    cylinder(0.025, 0.025, 0.4, 0x5b3a1e, 0, 0.6, 0),    // stem
  );

  const leaves = [[0, 0.92, 0, 0.18], [-0.11, 0.78, 0.04, 0.13], [0.11, 0.82, -0.04, 0.13]];
  for (const [x, y, z, r] of leaves) {
    group.add(mesh(new THREE.SphereGeometry(r, 16, 12), 0x2e7d32, x, y, z));
  }

  tag(group, 'Plant', 'Potted indoor plant', 'Member 7');
  place(group, 'plant');
  return group;
}

function createDoor() {
  const group = new THREE.Group();
  const frameColor = 0x5a5a5a;

  group.add(
    box(0.1, 2.2, 0.1, frameColor, -0.85, 1.1, 0),   // left post
    box(0.1, 2.2, 0.1, frameColor, 0.85, 1.1, 0),    // right post
    box(1.8, 0.1, 0.1, frameColor, 0, 2.25, 0),      // top beam
  );

  const sides = [['door-panel-left', -1], ['door-panel-right', 1]];
  for (const [name, side] of sides) {
    const panel = box(0.8, 2.2, 0.04, 0x9fc5d8, side * 0.4, 1.1, 0);
    panel.name = name;
    // The handle is a child of the panel, so it slides with it
    panel.add(box(0.03, 0.3, 0.03, 0x222222, -side * 0.3, 0, 0.035));
    group.add(panel);
  }

  tag(group, 'Door', 'Double sliding door', 'Member 7');
  place(group, 'door');
  return group;
}

export function buildFixtures() {
  const zone = new THREE.Group();
  zone.name = 'fixtures-zone';
  zone.add(
    createCabinet(),
    createWaterDispenser(),
    createSignboard(),
    createPlant(),
    createDoor(),
  );
  return zone;
}