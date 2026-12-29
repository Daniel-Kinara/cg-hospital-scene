// Owner: Team leader. Zone 1 extras (entrance and signage) and the wayfinding for the whole building.
// Objects: hospital name sign, 3D red cross emblem (two intersecting cubes), emergency sign,
// waiting-room TV, exit sign, two overhead direction signs, coloured floor lines.
// Signs are drawn on canvas textures, so the project needs no image files.
import * as THREE from 'three';
import { tag } from '../core/helpers.js';
import { placeExtra } from '../core/layoutExtras.js';
import { box, part, rod, canvasTexture, paint, signBoard, glow } from '../core/builders.js';

const COLOR = { frame: 0x263238, plate: 0xf5f7f8, red: 0xd32f2f, steel: 0x78909c };

function createHospitalSign() {
  const texture = canvasTexture(1024, 160, (c, w, h) => {
    c.fillStyle = '#0d47a1';
    c.fillRect(0, 0, w, h);
    paint.cross(c, 90, h / 2, 100, '#ffffff');
    paint.text(c, 'GENERAL HOSPITAL', w / 2 + 70, h / 2, { size: 100, color: '#ffffff', maxWidth: w - 260 });
  });
  return tag(signBoard(3.4, 0.52, texture, { glowLevel: 0.3 }), 'Hospital sign', 'Name sign above the main entrance (outside)', 'Team leader');
}

// Two red cubes that intersect to make a cross, on a white plate
function createCrossEmblem() {
  const g = new THREE.Group();
  part(g, box([1.2, 1.2, 0.06], COLOR.plate, [0, 0, 0.03]), 'plate');
  part(g, box([0.9, 0.3, 0.12], COLOR.red, [0, 0, 0.09]), 'cube-horizontal');
  part(g, box([0.3, 0.9, 0.12], COLOR.red, [0, 0, 0.09]), 'cube-vertical');
  return tag(g, 'Red cross emblem', 'Hospital emblem built from two intersecting red cubes', 'Team leader');
}

function createEmergencySign() {
  const texture = canvasTexture(512, 256, (c, w, h) => {
    c.fillStyle = '#b71c1c';
    c.fillRect(0, 0, w, h);
    paint.cross(c, w / 2, 90, 110, '#ffffff');
    paint.text(c, 'EMERGENCY', w / 2, 205, { size: 78, color: '#ffffff', maxWidth: w - 40 });
  });
  return tag(signBoard(1.4, 0.7, texture, { glowLevel: 0.35 }), 'Emergency sign', 'Red emergency entrance sign (outside)', 'Team leader');
}

function createWallTv() {
  const texture = canvasTexture(640, 360, (c, w, h) => {
    const gradient = c.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#0d47a1');
    gradient.addColorStop(1, '#1976d2');
    c.fillStyle = gradient;
    c.fillRect(0, 0, w, h);
    paint.text(c, 'WELCOME', w / 2, 70, { size: 70, color: '#ffffff' });
    paint.text(c, 'Now serving:  A-023', w / 2, 165, { size: 54, color: '#ffeb3b', maxWidth: w - 60 });
    paint.text(c, 'Visiting hours 14:00 - 20:00', w / 2, 250, { size: 36, color: '#e3f2fd', weight: 'normal', maxWidth: w - 60 });
    paint.text(c, 'Please sanitise your hands', w / 2, 305, { size: 30, color: '#bbdefb', weight: 'normal', maxWidth: w - 60 });
  });
  const g = signBoard(1.1, 0.65, texture, { depth: 0.05, frame: 0x101418, glowLevel: 0.75 });
  part(g, box([0.2, 0.15, 0.04], COLOR.frame, [0, 0, -0.02]), 'wall-bracket');
  return tag(g, 'Waiting room TV', 'Wall-mounted information screen in the waiting area', 'Team leader');
}

function createExitSign() {
  const texture = canvasTexture(384, 128, (c, w, h) => {
    c.fillStyle = '#1b5e20';
    c.fillRect(0, 0, w, h);
    paint.text(c, 'EXIT', w / 2 + 20, h / 2, { size: 92, color: '#ffffff' });
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(24, h / 2);
    c.lineTo(70, h / 2 - 28);
    c.lineTo(70, h / 2 + 28);
    c.fill();
  });
  return tag(signBoard(0.7, 0.25, texture, { depth: 0.05, glowLevel: 1.0 }), 'Exit sign', 'Illuminated emergency exit sign above the door', 'Team leader');
}

// Hanging direction sign: two rods to the ceiling (3.2 m)
function createDirectionSign(left, right, name) {
  const g = new THREE.Group();
  const texture = canvasTexture(1024, 200, (c, w, h) => {
    c.fillStyle = '#0d47a1';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffffff';
    c.fillRect(w / 2 - 3, 20, 6, h - 40);
    paint.text(c, `\u2190 ${left}`, w * 0.25, h / 2, { size: 74, color: '#ffffff', maxWidth: w / 2 - 50 });
    paint.text(c, `${right} \u2192`, w * 0.75, h / 2, { size: 74, color: '#ffffff', maxWidth: w / 2 - 50 });
  });
  g.add(signBoard(2.6, 0.5, texture, { mount: 'centre', glowLevel: 0.35 }));
  for (const sx of [-1, 1]) {
    part(g, rod([sx * 1.0, 0.25, 0], [sx * 1.0, 0.58, 0], 0.01, COLOR.steel, 6), 'hanger');
  }
  return tag(g, name, 'Overhead direction sign with arrows (visible from both sides)', 'Team leader');
}

// Floor lines in world coordinates (y = 0.003, just above the floor). Red leads to Emergency,
// blue leads to Radiology, like the colour-coded lines in real hospitals.
// Replaces Member 7's wall board, which was mounted above the radiology scanner instead of the desk
function createReceptionSign() {
  const g = new THREE.Group();
  const texture = canvasTexture(640, 160, (c, w, h) => {
    c.fillStyle = '#00796b';
    c.fillRect(0, 0, w, h);
    paint.text(c, 'RECEPTION', w / 2, h / 2, { size: 100, color: '#ffffff', maxWidth: w - 40 });
  });
  g.add(signBoard(1.9, 0.48, texture, { mount: 'centre', glowLevel: 0.4 }));
  [-0.8, 0.8].forEach((x) => part(g, rod([x, 0.24, 0], [x, 0.7, 0], 0.008, COLOR.steel, 6), 'hanger'));
  return tag(g, 'Reception sign', 'Hanging sign above the reception desk (replaces the misplaced wall board)', 'Team leader');
}

function createWayfinding() {
  const g = new THREE.Group();
  const WIDTH = 0.1;
  const line = (points, color, name) => {
    const lineGroup = new THREE.Group();
    lineGroup.name = name;
    for (let i = 0; i < points.length - 1; i += 1) {
      const [x1, z1] = points[i];
      const [x2, z2] = points[i + 1];
      const dx = x2 - x1;
      const dz = z2 - z1;
      const size = Math.abs(dx) > Math.abs(dz) ? [Math.abs(dx) + WIDTH, 0.004, WIDTH] : [WIDTH, 0.004, Math.abs(dz) + WIDTH];
      const segment = box(size, color, [(x1 + x2) / 2, 0.004, (z1 + z2) / 2]);
      segment.castShadow = false;
      glow(segment, color, 0.25);
      lineGroup.add(segment);
    }
    g.add(lineGroup);
  };
  line([[0.5, 5.6], [0.5, 3.2], [2.1, 3.2]], 0xd32f2f, 'line-emergency');
  line([[-0.4, 5.6], [-0.4, 3.6], [-2.6, 3.6], [-2.6, -2.6]], 0x1e88e5, 'line-radiology');
  line([[0.8, 5.6], [0.8, 4.0], [5.0, 4.0], [5.0, 1.5], [5.0, -1.5], [5.0, -5.6], [5.95, -5.6]], 0x43a047, 'line-annex');
  return tag(g, 'Wayfinding lines', 'Coloured floor lines: red to Emergency, blue to Radiology', 'Team leader');
}

export function buildSignage() {
  const zone = new THREE.Group();
  zone.name = 'signage-zone';
  zone.add(
    placeExtra(createHospitalSign(), 'hospitalSign'),
    placeExtra(createCrossEmblem(), 'crossEmblem'),
    placeExtra(createEmergencySign(), 'emergencySign'),
    placeExtra(createWallTv(), 'wallTv'),
    placeExtra(createExitSign(), 'exitSign'),
    placeExtra(createReceptionSign(), 'receptionSign'),
    placeExtra(createDirectionSign('RECEPTION', 'EMERGENCY', 'Direction sign A'), 'directionA'),
    placeExtra(createDirectionSign('RADIOLOGY', 'ANNEX  →', 'Direction sign B'), 'directionB'),
    placeExtra(createWayfinding(), 'wayfinding'),
  );
  return zone;
}
