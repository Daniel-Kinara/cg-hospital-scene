// Owner: Team leader. Annex room 5: Pathology and diagnostic laboratory, 5.85 x 5.95 m.
// Objects: wall bench and island bench with stools, central reagent rack, two microscopes
// (stacked cylinders + angled prisms), centrifuge, blood analyser, test-tube rack,
// biosafety cabinet and fume hood, each with an exhaust duct to the ceiling.
// Coordinates are ROOM-LOCAL: origin = middle of the floor, +Z towards the corridor door.
import * as THREE from 'three';
import { tag } from '../core/helpers.js';
import { placeRoom } from '../core/layoutExtras.js';
import {
  box, cylinder, part, rod, wheel, glow, glassBox, canvasTexture, paint, signBoard, screenPlane, Bulk, solid,
} from '../core/builders.js';

const COLOR = {
  benchTop: 0x37474f,   // chemical-resistant epoxy
  cabinet: 0xeceff1,
  steel: 0xb0bec5,
  steelDark: 0x607d8b,
  dark: 0x263238,
  white: 0xf5f7f8,
  stool: 0x546e7a,
};

// ---- Benches --------------------------------------------------------------------------------------------------
function createBench(length, depth, name, description) {
  const g = new THREE.Group();
  part(g, box([length, 0.1, depth - 0.1], COLOR.dark, [0, 0.05, 0]), 'plinth');
  part(g, box([length, 0.8, depth], COLOR.cabinet, [0, 0.5, 0]), 'cabinet');
  for (let x = -length / 2 + length / 6; x < length / 2; x += length / 3) {
    part(g, box([length / 3 - 0.04, 0.7, 0.01], COLOR.steel, [x - length / 6 + length / 6, 0.5, depth / 2 + 0.002]), 'door');
    part(g, box([0.1, 0.02, 0.02], COLOR.steelDark, [x, 0.75, depth / 2 + 0.02]), 'handle');
  }
  part(g, box([length + 0.04, 0.05, depth + 0.06], COLOR.benchTop, [0, 0.925, 0]), 'worktop');
  return tag(g, name, description, 'Team leader');
}

function createStool() {
  const g = new THREE.Group();
  part(g, cylinder(0.18, 0.06, COLOR.stool, [0, 0.62, 0], 18), 'seat');
  part(g, cylinder(0.025, 0.5, COLOR.steelDark, [0, 0.34, 0], 8), 'pole');
  part(g, cylinder(0.22, 0.03, COLOR.dark, [0, 0.015, 0], 5), 'star-base');
  const ring = part(g, solid(new THREE.TorusGeometry(0.15, 0.01, 6, 18), COLOR.steel, [0, 0.28, 0]), 'footrest');
  ring.rotation.x = Math.PI / 2;
  return tag(g, 'Lab stool', 'Height-adjustable stool on a star base', 'Team leader');
}

// ---- Reagent rack: two shelves of bottles in the middle of the island bench ---------------------------------------
function createReagentRack() {
  const g = new THREE.Group();
  [-1.0, 1.0].forEach((x) => part(g, box([0.03, 0.7, 0.3], COLOR.steelDark, [x, 0.35, 0]), 'upright'));
  [0.0, 0.32, 0.64].forEach((y, i) => part(g, box([2.03, 0.025, 0.3], COLOR.steel, [0, y + 0.0125, 0]), `shelf-${i + 1}`));
  const stock = new Bulk();
  const colours = [0x6d4c41, 0xe0f2f1, 0x1e88e5, 0x8bc34a];
  [0.0, 0.32].forEach((y, row) => {
    for (let i = 0; i < 12; i += 1) {
      const x = -0.9 + i * 0.165;
      const c = colours[(i + row) % 4];
      stock.cylinder(0.04, 0.17, c, [x, y + 0.025 + 0.085, 0.0], 8);
      stock.cylinder(0.018, 0.05, c, [x, y + 0.025 + 0.195, 0.0], 6);
      stock.cylinder(0.02, 0.025, 0xfafafa, [x, y + 0.025 + 0.24, 0.0], 6);
    }
  });
  g.add(stock.build('reagents'));
  return tag(g, 'Reagent rack', 'Two-shelf rack with colour-coded reagent bottles', 'Team leader');
}

// ---- Compound microscope: base, angled arm, tilted tube, eyepiece, objective turret, stage ---------------------------
function createMicroscope() {
  const g = new THREE.Group();
  part(g, box([0.2, 0.03, 0.26], COLOR.white, [0, 0.015, 0]), 'base');
  const arm = part(g, box([0.05, 0.3, 0.05], COLOR.white, [0, 0.17, -0.09]), 'arm'); // angled prism
  arm.rotation.x = -0.28;
  part(g, box([0.06, 0.05, 0.14], COLOR.white, [0, 0.31, -0.02]), 'head-block');
  const tube = part(g, cylinder(0.027, 0.2, COLOR.dark, [0, 0.36, 0.02], 14), 'body-tube');
  tube.rotation.x = 0.55; // tilted towards the viewer
  const eyepiece = part(g, cylinder(0.018, 0.07, COLOR.dark, [0, 0.43, 0.075], 12), 'eyepiece');
  eyepiece.rotation.x = 0.55;
  part(g, cylinder(0.045, 0.025, COLOR.steelDark, [0, 0.235, 0.05], 16), 'turret');
  [-0.02, 0.0, 0.02].forEach((dx, i) => part(g, cylinder(0.008 + i * 0.002, 0.05, COLOR.steel, [dx, 0.2, 0.05 + dx], 8), 'objective'));
  part(g, box([0.14, 0.012, 0.13], COLOR.dark, [0, 0.12, 0.05]), 'stage');
  part(g, box([0.03, 0.01, 0.045], 0xcfe8ff, [0, 0.13, 0.05]), 'slide');
  part(g, cylinder(0.02, 0.05, COLOR.dark, [0, 0.07, 0.04], 10), 'condenser');
  [-1, 1].forEach((side) => {
    const knob = part(g, cylinder(0.025, 0.03, COLOR.steelDark, [side * 0.045, 0.1, -0.1], 12), 'focus-knob');
    knob.rotation.z = Math.PI / 2;
  });
  part(g, glow(box([0.04, 0.01, 0.04], 0xfff3c4, [0, 0.035, 0.05]), 0xfff3c4, 1.0), 'lamp');
  return tag(g, 'Microscope', 'Compound microscope built from stacked cylinders and angled prisms', 'Team leader');
}

function createCentrifuge() {
  const g = new THREE.Group();
  part(g, box([0.44, 0.28, 0.42], COLOR.white, [0, 0.14, 0]), 'body');
  const lid = part(g, cylinder(0.19, 0.06, COLOR.dark, [0, 0.31, 0], 24), 'lid');
  lid.material.transparent = true;
  lid.material.opacity = 0.85;
  part(g, cylinder(0.03, 0.02, COLOR.steel, [0, 0.35, 0], 10), 'lid-knob');
  part(g, glow(box([0.14, 0.05, 0.01], 0x69f0ae, [0.08, 0.2, 0.211]), 0x69f0ae, 0.9), 'display');
  [-0.12, -0.05].forEach((x) => {
    const k = part(g, cylinder(0.02, 0.02, COLOR.dark, [x, 0.2, 0.215], 10), 'knob');
    k.rotation.x = Math.PI / 2;
  });
  [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]].forEach(([x, z]) => part(g, box([0.04, 0.02, 0.04], COLOR.dark, [x, -0.0, z]), 'foot'));
  return tag(g, 'Centrifuge', 'Benchtop centrifuge with a round lid and a speed display', 'Team leader');
}

function createBloodAnalyser() {
  const g = new THREE.Group();
  part(g, box([0.56, 0.42, 0.48], COLOR.white, [0, 0.21, 0]), 'body');
  part(g, box([0.56, 0.04, 0.5], COLOR.steelDark, [0, 0.44, 0]), 'top-cover');
  const texture = canvasTexture(256, 160, (c, w, h) => {
    c.fillStyle = '#0a1a2a';
    c.fillRect(0, 0, w, h);
    paint.text(c, 'CBC  RESULTS', 10, 14, { size: 14, color: '#7fe3ff', align: 'left' });
    [['WBC', 7.2, '#69f0ae'], ['RBC', 4.8, '#69f0ae'], ['HGB', 13.9, '#69f0ae'], ['PLT', 215, '#ffd54f']].forEach(([n, v, col], i) => {
      paint.text(c, n, 12, 42 + i * 24, { size: 14, color: '#cfd8dc', align: 'left', weight: 'normal' });
      c.fillStyle = '#1b3a4b';
      c.fillRect(64, 34 + i * 24, 120, 12);
      c.fillStyle = col;
      c.fillRect(64, 34 + i * 24, 40 + (i * 23) % 70, 12);
      paint.text(c, String(v), 244, 42 + i * 24, { size: 14, color: col, align: 'right', weight: 'normal' });
    });
  });
  const screen = part(g, screenPlane(0.34, 0.21, texture, 0.9), 'screen');
  screen.position.set(-0.06, 0.28, 0.241);
  part(g, box([0.18, 0.035, 0.16], COLOR.steel, [0.2, 0.12, 0.3]), 'sample-drawer');
  part(g, glow(cylinder(0.012, 0.01, 0x69f0ae, [0.22, 0.34, 0.241], 10), 0x69f0ae, 1.2), 'status-led').rotation.x = Math.PI / 2;
  return tag(g, 'Blood analyser', 'Haematology analyser with a results screen and a sample drawer', 'Team leader');
}

function createTubeRack() {
  const g = new THREE.Group();
  part(g, box([0.34, 0.015, 0.1], COLOR.steelDark, [0, 0.04, 0]), 'rack-deck');
  part(g, box([0.34, 0.015, 0.1], COLOR.steelDark, [0, 0.0075, 0]), 'rack-base');
  [-0.165, 0.165].forEach((x) => part(g, box([0.012, 0.05, 0.1], COLOR.steelDark, [x, 0.025, 0]), 'rack-end'));
  const tubes = new Bulk();
  const caps = [0x7e57c2, 0xe53935, 0xfdd835, 0x43a047];
  for (let i = 0; i < 8; i += 1) {
    const x = -0.14 + i * 0.04;
    tubes.cylinder(0.008, 0.1, 0xe3f2fd, [x, 0.1, 0], 6);
    tubes.cylinder(0.0095, 0.02, caps[i % 4], [x, 0.16, 0], 6);
    tubes.cylinder(0.0075, 0.04, caps[(i + 1) % 4] === 0xe53935 ? 0xc62828 : 0xb71c1c, [x, 0.085, 0], 6); // blood
  }
  g.add(tubes.build('tubes'));
  return tag(g, 'Test-tube rack', 'Rack with eight capped sample tubes', 'Team leader');
}

// ---- Biosafety cabinet ----------------------------------------------------------------------------------------------
function createBiosafetyCabinet() {
  const g = new THREE.Group();
  const W = 1.3;
  const D = 0.75;
  part(g, box([W, 0.75, D], COLOR.cabinet, [0, 0.375, 0]), 'base-stand');
  part(g, box([W, 0.04, D], COLOR.steel, [0, 0.77, 0]), 'work-surface');
  [-1, 1].forEach((s) => part(g, box([0.05, 0.9, D], COLOR.cabinet, [s * (W / 2 - 0.025), 1.24, 0]), 'side-wall'));
  part(g, box([W, 0.9, 0.04], COLOR.steel, [0, 1.24, -D / 2 + 0.02]), 'back-wall');
  part(g, box([W, 0.12, D], COLOR.cabinet, [0, 1.75, 0]), 'canopy');
  part(g, box([W, 0.3, D - 0.05], COLOR.cabinet, [0, 1.96, -0.02]), 'filter-plenum');
  const sash = part(g, glassBox([W - 0.1, 0.62, 0.03], [0, 1.3, D / 2 - 0.05], 0xbfe8ff, 0.22), 'glass-sash');
  sash.rotation.x = -0.2; // sloped front window
  part(g, box([W - 0.1, 0.05, 0.05], COLOR.steelDark, [0, 0.99, D / 2 - 0.02]), 'air-grille');
  part(g, glow(box([0.08, 0.03, 0.01], 0x69f0ae, [0.5, 1.68, D / 2 + 0.003]), 0x69f0ae, 1.2), 'airflow-led');
  part(g, glow(box([W - 0.3, 0.015, 0.03], 0xb388ff, [0, 1.62, 0.1]), 0xb388ff, 0.6), 'uv-lamp');
  part(g, cylinder(0.13, 1.05, COLOR.steel, [0.35, 2.67, -0.05], 18), 'exhaust-duct');
  part(g, cylinder(0.17, 0.04, COLOR.steelDark, [0.35, 2.15, -0.05], 18), 'duct-flange');
  const dishes = new Bulk();
  [[-0.3, 0.1], [-0.1, 0.0], [0.2, 0.15], [0.4, -0.05]].forEach(([x, z], i) => {
    dishes.cylinder(0.05, 0.015, i % 2 ? 0xffe082 : 0xf8bbd0, [x, 0.8, z], 14);
    dishes.cylinder(0.052, 0.008, 0xe3f2fd, [x, 0.815, z], 14);
  });
  g.add(dishes.build('petri-dishes'));
  return tag(g, 'Biosafety cabinet', 'Glass-fronted cabinet with an exhaust duct that leads to the ceiling', 'Team leader');
}

// ---- Fume hood ----------------------------------------------------------------------------------------------------------
function createFumeHood() {
  const g = new THREE.Group();
  const W = 1.5;
  const D = 0.8;
  part(g, box([W, 0.85, D], COLOR.cabinet, [0, 0.425, 0]), 'base-cabinet');
  part(g, box([W, 0.04, D], COLOR.benchTop, [0, 0.87, 0]), 'work-surface');
  [-1, 1].forEach((s) => part(g, box([0.06, 1.3, D], COLOR.white, [s * (W / 2 - 0.03), 1.55, 0]), 'side-wall'));
  part(g, box([W, 1.3, 0.05], COLOR.white, [0, 1.55, -D / 2 + 0.025]), 'back-wall');
  part(g, box([W, 0.3, D], COLOR.white, [0, 2.35, 0]), 'canopy');
  part(g, glassBox([W - 0.14, 0.95, 0.03], [0, 1.65, D / 2 - 0.05], 0xcfe8ff, 0.2), 'glass-sash');
  part(g, box([W - 0.14, 0.04, 0.05], COLOR.steelDark, [0, 1.15, D / 2 - 0.03]), 'sash-handle');
  [-0.45, 0.45].forEach((x) => {
    const tap = part(g, cylinder(0.02, 0.1, 0xffd600, [x, 1.0, -0.25], 8), 'gas-tap');
    tap.rotation.x = Math.PI / 2;
  });
  part(g, cylinder(0.14, 0.68, COLOR.steelDark, [0, 2.86, -0.1], 18), 'exhaust-duct'); // up to the ceiling at 3.2 m
  part(g, cylinder(0.19, 0.04, COLOR.dark, [0, 2.52, -0.1], 18), 'duct-flange');
  // Glassware inside: conical flask, beaker, round-bottom flask
  const flask = part(g, solid(new THREE.CylinderGeometry(0.025, 0.07, 0.14, 14), 0xb3e5fc, [-0.35, 1.0, 0.05]), 'conical-flask');
  flask.material.transparent = true;
  flask.material.opacity = 0.7;
  const beaker = part(g, cylinder(0.05, 0.12, 0xe1f5fe, [0.1, 0.99, 0.0], 14), 'beaker');
  beaker.material.transparent = true;
  beaker.material.opacity = 0.65;
  part(g, cylinder(0.04, 0.05, 0xffab91, [0.1, 0.96, 0.0], 14), 'liquid');
  return tag(g, 'Fume hood', 'Enclosed workstation with a glass sash, gas taps and an exhaust duct to the ceiling', 'Team leader');
}

export function buildLaboratory() {
  const zone = new THREE.Group();
  zone.name = 'laboratory-zone';
  const put = (object, x, y, z, rotationY = 0) => {
    object.position.set(x, y, z);
    object.rotation.y = rotationY;
    zone.add(object);
    return object;
  };

  // Wall bench along the north wall, with the equipment on top
  put(createBench(5.0, 0.7, 'Wall bench', 'Long chemical-resistant bench with cupboards'), 0, 0, -2.6);
  const top = 0.95;
  put(createMicroscope(), -2.0, top, -2.6, 0.1);
  put(createMicroscope(), -1.35, top, -2.6, -0.12);
  put(createCentrifuge(), -0.35, top, -2.6);
  put(createBloodAnalyser(), 0.65, top, -2.6);
  put(createTubeRack(), 1.55, top, -2.5);
  put(createTubeRack(), 2.05, top, -2.5, 0.2);

  // Island bench with the reagent rack in the middle and four stools
  put(createBench(2.6, 0.8, 'Island bench', 'Free-standing bench with a central reagent rack'), 0, 0, 0.3);
  const rack = createReagentRack();
  rack.scale.set(0.7, 1, 1);
  put(rack, 0, top, 0.3);
  [[-0.8, 1.15], [0.8, 1.15], [-0.8, -0.55], [0.8, -0.55]].forEach(([x, z]) => put(createStool(), x, 0, z));

  // Biosafety cabinet on the west wall and fume hood on the east wall (fronts face the room)
  put(createBiosafetyCabinet(), -2.5, 0, -0.5, Math.PI / 2);
  put(createFumeHood(), 2.5, 0, -0.5, -Math.PI / 2);
  return placeRoom(zone, 'lab');
}