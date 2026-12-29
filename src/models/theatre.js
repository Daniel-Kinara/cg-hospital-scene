// Owner: Team leader. Annex room 3: Operating theatre (surgical suite), 5.85 x 5.95 m.
// Objects: operating table (pedestal + segmented, articulated top + arm boards), overhead surgical
// lights on articulated ceiling arms, anaesthesia machine with gas tanks, Mayo stand with instruments,
// instrument back table, scrub sink, wall display, "in surgery" lamp.
// Coordinates are ROOM-LOCAL: origin = middle of the floor, +Z towards the corridor door.
import * as THREE from 'three';
import { tag } from '../core/helpers.js';
import { placeRoom } from '../core/layoutExtras.js';
import {
  box, cylinder, part, rod, wheel, sphere, glow, glassBox, canvasTexture, paint, signBoard, screenPlane, Bulk, solid,
} from '../core/builders.js';

const COLOR = {
  steel: 0xcfd8dc,
  steelDark: 0x90a4ae,
  dark: 0x37474f,
  pad: 0x2a6f97,
  white: 0xf5f7f8,
  drape: 0x2e7d6b,
  pod: 0xfff3c4,
};

// ---- Operating table ----------------------------------------------------------------------------------------
// Head at -Z. The top has three sections joined by hinges: the head end tilts up, the leg end tilts down.
// Each hinge is a Group, so rotating it moves the section with it (parent-child transform).
function createOperatingTable() {
  const g = new THREE.Group();

  part(g, box([0.9, 0.08, 0.6], COLOR.dark, [0, 0.04, 0]), 'base');
  part(g, cylinder(0.14, 0.2, COLOR.steelDark, [0, 0.18, 0], 20), 'column-skirt');
  part(g, cylinder(0.1, 0.6, COLOR.steel, [0, 0.45, 0], 20), 'pedestal');
  part(g, box([0.5, 0.1, 0.4], COLOR.steelDark, [0, 0.78, 0]), 'cradle');

  const section = (name, length, z0, tilt, hingeZ) => {
    const hinge = new THREE.Group();
    hinge.name = `hinge-${name}`;
    hinge.position.set(0, 0.9, hingeZ);
    hinge.rotation.x = tilt;
    part(hinge, box([0.55, 0.06, length], COLOR.steel, [0, 0, z0]), `${name}-frame`);
    part(hinge, box([0.52, 0.045, length - 0.04], COLOR.pad, [0, 0.05, z0]), `${name}-pad`);
    g.add(hinge);
    return hinge;
  };
  section('torso', 0.9, 0, 0, 0);
  const head = section('head', 0.5, -0.25, 0.25, -0.45);
  part(head, sphere(0.13, COLOR.pad, [0, 0.08, -0.42], [1, 0.45, 1]), 'head-rest');
  section('leg', 0.7, 0.35, 0.2, 0.45);

  // Arm boards: folded out sideways on small hinges
  [-1, 1].forEach((side) => {
    const arm = new THREE.Group();
    arm.name = 'arm-board';
    arm.position.set(side * 0.3, 0.9, -0.2);
    arm.rotation.y = side * 0.2; // slightly angled forward
    part(arm, box([0.7, 0.03, 0.16], COLOR.steel, [side * 0.35, 0, 0]), 'board');
    part(arm, box([0.66, 0.035, 0.14], COLOR.pad, [side * 0.35, 0.03, 0]), 'pad');
    g.add(arm);
  });
  [-1, 1].forEach((side) => part(g, box([0.02, 0.03, 0.9], COLOR.steelDark, [side * 0.29, 0.94, 0]), 'side-rail'));
  return tag(g, 'Operating table', 'Pedestal table with a segmented, articulated top and two arm boards', 'Team leader');
}

// ---- Surgical lights on articulated arms ------------------------------------------------------------------------
function lightHead(x, z) {
  const head = new THREE.Group();
  head.name = 'light-head';
  head.position.set(x, 2.42, z);
  part(head, cylinder(0.36, 0.07, COLOR.white, [0, 0, 0], 32), 'housing');
  part(head, sphere(0.34, COLOR.steel, [0, 0.03, 0], [1, 0.25, 1]), 'dome');
  // Ring of 12 light pods plus one in the middle, underneath
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    part(head, glow(cylinder(0.035, 0.02, COLOR.pod, [Math.cos(a) * 0.26, -0.045, Math.sin(a) * 0.26], 10), 0xfff3c4, 1.4), 'pod');
  }
  part(head, glow(cylinder(0.05, 0.02, COLOR.pod, [0, -0.045, 0], 12), 0xfff3c4, 1.4), 'centre-pod');
  part(head, cylinder(0.025, 0.12, 0x1e88e5, [0, -0.1, 0], 10), 'sterile-handle');
  return head;
}

function createSurgicalLights() {
  const g = new THREE.Group();
  part(g, cylinder(0.14, 0.1, COLOR.steelDark, [0, 3.15, 0], 20), 'ceiling-mount');
  part(g, rod([0, 3.15, 0], [0, 2.92, 0], 0.045, COLOR.steel), 'stem');
  part(g, sphere(0.06, COLOR.steelDark, [0, 2.92, 0]), 'joint');
  [-1, 1].forEach((side) => {
    const x = side * 0.72;
    part(g, rod([0, 2.92, 0], [x, 2.92, 0], 0.03, COLOR.steel), 'arm');
    part(g, sphere(0.05, COLOR.steelDark, [x, 2.92, 0]), 'elbow');
    part(g, rod([x, 2.92, 0], [x, 2.46, 0], 0.025, COLOR.steel), 'drop');
    g.add(lightHead(x, 0));
  });
  return tag(g, 'Surgical lights', 'Two light heads with 13 pods each on articulated ceiling arms', 'Team leader');
}

// ---- Anaesthesia machine -------------------------------------------------------------------------------------------
function createAnaesthesiaMachine() {
  const g = new THREE.Group();
  part(g, box([0.6, 0.95, 0.55], COLOR.white, [0, 0.58, 0]), 'cabinet');
  [0.3, 0.55, 0.8].forEach((y, i) => part(g, box([0.54, 0.2, 0.02], COLOR.steelDark, [0, y + 0.1, 0.285]), `drawer-${i + 1}`));
  part(g, box([0.7, 0.04, 0.6], COLOR.steel, [0, 1.07, 0]), 'work-surface');
  [[-0.25, -0.2], [0.25, -0.2], [-0.25, 0.2], [0.25, 0.2]].forEach(([x, z]) => part(g, wheel(0.055, 0.04, COLOR.dark, [x, 0.055, z]), 'caster'));

  // Monitor on an arm: breathing waveforms
  const screenTexture = canvasTexture(256, 176, (c, w, h) => {
    c.fillStyle = '#021014';
    c.fillRect(0, 0, w, h);
    [['#4cff7a', 36], ['#ffd54f', 84], ['#4fc3f7', 132]].forEach(([colour, y], row) => {
      c.strokeStyle = colour;
      c.lineWidth = 2;
      c.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const v = row === 0 ? Math.sin(x / 11) * 14 : row === 1 ? Math.abs(Math.sin(x / 30)) * -26 + 12 : Math.sin(x / 20) * 12;
        if (x === 0) c.moveTo(x, y + v); else c.lineTo(x, y + v);
      }
      c.stroke();
    });
    paint.text(c, 'O2 38%  EtCO2 36', 8, 168, { size: 14, color: '#cfeaf5', align: 'left', weight: 'normal' });
  });
  part(g, rod([0.2, 1.09, -0.2], [0.2, 1.5, -0.2], 0.022, COLOR.steelDark), 'monitor-arm');
  part(g, box([0.46, 0.34, 0.06], COLOR.dark, [0.05, 1.62, -0.18]), 'monitor-case');
  const screen = part(g, screenPlane(0.42, 0.29, screenTexture, 0.9), 'monitor-screen');
  screen.position.set(0.05, 1.62, -0.148);

  // Vaporisers, flowmeter tubes
  [[-0.22, 0x7e57c2], [-0.08, 0xfdd835], [0.06, 0x42a5f5]].forEach(([x, c]) => {
    part(g, box([0.11, 0.22, 0.12], c, [x, 1.2, 0.05]), 'vaporiser');
    part(g, cylinder(0.03, 0.03, COLOR.dark, [x, 1.325, 0.05], 12), 'vaporiser-knob');
  });
  [[0.18, 0x4caf50], [0.24, 0x2196f3], [0.30, 0xffffff]].forEach(([x, c]) => part(g, glow(cylinder(0.01, 0.26, c, [x, 1.22, 0.2], 8), c, 0.6), 'flow-tube'));

  // Breathing circuit and bellows
  const hose = (x, r) => {
    const mesh = part(g, solid(new THREE.TorusGeometry(r, 0.014, 8, 24, Math.PI), 0x90caf9, [x, 1.1, 0.3]), 'breathing-hose');
    mesh.rotation.z = 0; // arc over the front edge
  };
  hose(-0.12, 0.12);
  hose(0.12, 0.12);
  part(g, glassBox([0.18, 0.26, 0.18], [-0.27, 1.23, 0.2], 0xcfe8ff, 0.35), 'bellows-housing');
  part(g, sphere(0.07, 0xffffff, [-0.27, 1.15, 0.2], [1, 0.8, 1]), 'bellows-bag');

  // Gas tanks on the back: oxygen (white) and nitrous oxide (blue)
  [[-0.15, COLOR.white, 'oxygen'], [0.15, 0x1565c0, 'nitrous-oxide']].forEach(([x, c, n]) => {
    part(g, cylinder(0.075, 0.75, c, [x, 0.55, -0.36], 20), `tank-${n}`);
    part(g, sphere(0.075, c, [x, 0.925, -0.36], [1, 0.7, 1]), `tank-${n}-shoulder`);
    part(g, cylinder(0.02, 0.06, 0xc6a700, [x, 1.0, -0.36], 10), `valve-${n}`);
  });
  return tag(g, 'Anaesthesia machine', 'Wheeled workstation with monitor, vaporisers, bellows and two gas tanks', 'Team leader');
}

// ---- Mayo stand: a tray on a cantilever arm ------------------------------------------------------------------------
function createMayoStand() {
  const g = new THREE.Group();
  part(g, box([0.6, 0.04, 0.06], COLOR.steelDark, [0, 0.07, 0]), 'base-bar');
  part(g, box([0.06, 0.04, 0.5], COLOR.steelDark, [0, 0.07, 0]), 'base-cross');
  [[-0.3, 0], [0.3, 0], [0, -0.25], [0, 0.25]].forEach(([x, z]) => part(g, wheel(0.04, 0.03, COLOR.dark, [x, 0.04, z]), 'caster'));
  part(g, cylinder(0.02, 0.9, COLOR.steel, [0, 0.52, 0], 12), 'pole');
  part(g, box([0.5, 0.03, 0.05], COLOR.steel, [-0.25, 0.98, 0]), 'cantilever-arm');
  part(g, box([0.5, 0.02, 0.36], COLOR.steel, [-0.5, 1.0, 0]), 'tray');
  [[0, 0.18, 0.5, 0.025], [0, -0.18, 0.5, 0.025], [-0.25, 0, 0.025, 0.36], [0.25, 0, 0.025, 0.36]].forEach(([dx, dz, w, d]) => {
    part(g, box([w, 0.03, d], COLOR.steelDark, [-0.5 + dx, 1.025, dz]), 'tray-rim');
  });
  part(g, box([0.4, 0.008, 0.28], COLOR.drape, [-0.5, 1.014, 0]), 'sterile-drape');
  const tools = new Bulk();
  [[-0.62, 0.08, 0.1], [-0.55, 0.0, 0.12], [-0.46, -0.06, 0.1], [-0.4, 0.07, 0.09], [-0.58, -0.09, 0.08]].forEach(([x, z, l], i) => {
    tools.box([l, 0.012, 0.014], 0xe0e0e0, [x, 1.026, z], [0, i * 0.5, 0]);
    tools.box([0.03, 0.012, 0.03], 0xb0bec5, [x + l / 2, 1.026, z], [0, i * 0.5, 0]);
  });
  g.add(tools.build('instruments'));
  return tag(g, 'Mayo stand', 'Stainless-steel instrument tray on a cantilevered, wheeled stand', 'Team leader');
}

function createInstrumentTable() {
  const g = new THREE.Group();
  part(g, box([1.3, 0.04, 0.6], COLOR.steel, [0, 0.9, 0]), 'top');
  part(g, box([1.2, 0.03, 0.5], COLOR.steel, [0, 0.25, 0]), 'lower-shelf');
  [-0.6, 0.6].forEach((x) => [-0.25, 0.25].forEach((z) => part(g, rod([x, 0, z], [x, 0.9, z], 0.018, COLOR.steelDark), 'leg')));
  part(g, box([1.2, 0.01, 0.5], COLOR.drape, [0, 0.925, 0]), 'sterile-drape');
  const tools = new Bulk();
  [-0.45, 0, 0.45].forEach((x, t) => {
    tools.box([0.32, 0.02, 0.22], 0xb0bec5, [x, 0.94, 0]); // tray
    for (let i = 0; i < 6; i += 1) tools.box([0.12, 0.012, 0.012], 0xeeeeee, [x - 0.02, 0.958, -0.08 + i * 0.03], [0, 0.1 * (i + t), 0]);
  });
  g.add(tools.build('instruments'));
  return tag(g, 'Instrument table', 'Back table with a sterile drape and three instrument trays', 'Team leader');
}

// ---- Scrub sink ----------------------------------------------------------------------------------------------------------
function createScrubSink() {
  const g = new THREE.Group();
  part(g, box([1.4, 0.8, 0.55], COLOR.steel, [0, 0.4, 0]), 'cabinet');
  part(g, box([1.44, 0.05, 0.6], COLOR.steelDark, [0, 0.825, 0]), 'worktop');
  [-0.33, 0.33].forEach((x) => part(g, box([0.5, 0.02, 0.38], 0x607d8b, [x, 0.855, 0.02]), 'basin'));
  part(g, box([1.44, 0.45, 0.03], COLOR.steel, [0, 1.07, -0.28]), 'backsplash');
  [-0.33, 0.33].forEach((x) => {
    part(g, rod([x, 0.85, -0.2], [x, 1.2, -0.2], 0.018, COLOR.steelDark), 'tap-stem');
    part(g, rod([x, 1.2, -0.2], [x, 1.18, 0.0], 0.018, COLOR.steelDark), 'tap-spout');
  });
  part(g, box([0.18, 0.28, 0.1], 0xe3f2fd, [0.0, 1.4, -0.24]), 'soap-dispenser');
  part(g, box([0.3, 0.3, 0.12], COLOR.white, [0.5, 1.4, -0.23]), 'towel-dispenser');
  return tag(g, 'Scrub sink', 'Two-bay stainless scrub sink with goose-neck taps and soap dispenser', 'Team leader');
}

function createWallDisplay() {
  const texture = canvasTexture(384, 216, (c, w, h) => {
    c.fillStyle = '#10151a';
    c.fillRect(0, 0, w, h);
    const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 90);
    g.addColorStop(0, '#d9604c');
    g.addColorStop(1, '#3a1410');
    c.fillStyle = g;
    c.beginPath();
    c.arc(w / 2, h / 2, 90, 0, Math.PI * 2);
    c.fill();
    paint.text(c, 'LAPAROSCOPE  CAM 1', 10, 14, { size: 14, color: '#9be7ff', align: 'left', weight: 'normal' });
  });
  const board = signBoard(1.0, 0.58, texture, { depth: 0.05, frame: 0x101418, glowLevel: 0.8 });
  return tag(board, 'Surgical display', 'Wall-mounted monitor showing a laparoscope camera image', 'Team leader');
}

function createLamp() {
  const texture = canvasTexture(256, 64, (c, w, h) => {
    c.fillStyle = '#7f0000';
    c.fillRect(0, 0, w, h);
    paint.text(c, 'IN SURGERY', w / 2, h / 2, { size: 40, color: '#ffffff', maxWidth: w - 20 });
  });
  return tag(signBoard(0.6, 0.15, texture, { depth: 0.03, glowLevel: 1.0 }), 'Surgery lamp', 'Red sign above the door: operation in progress', 'Team leader');
}

function createWasteBin() {
  const g = new THREE.Group();
  part(g, cylinder(0.17, 0.45, 0x1565c0, [0, 0.225, 0], 16), 'bin');
  part(g, cylinder(0.18, 0.03, COLOR.steelDark, [0, 0.46, 0], 16), 'lid');
  return tag(g, 'Surgical waste bin', 'Blue bin for operating-theatre waste', 'Team leader');
}

export function buildTheatre() {
  const zone = new THREE.Group();
  zone.name = 'theatre-zone';
  const put = (object, x, y, z, rotationY = 0) => {
    object.position.set(x, y, z);
    object.rotation.y = rotationY;
    zone.add(object);
  };
  put(createOperatingTable(), 0, 0, -0.2);
  put(createSurgicalLights(), 0, 0, -0.2);
  put(createAnaesthesiaMachine(), -1.35, 0, -1.55, Math.PI / 2);
  put(createMayoStand(), 1.2, 0, 0.6);
  put(createInstrumentTable(), 1.9, 0, -2.0, -Math.PI / 2 + Math.PI / 2);
  put(createScrubSink(), -2.62, 0, 1.4, Math.PI / 2);
  put(createWallDisplay(), 0, 1.7, -2.94);
  put(createLamp(), 0, 2.65, 2.9, Math.PI);
  put(createWasteBin(), -1.1, 0, 1.2);
  return placeRoom(zone, 'theatre');
}