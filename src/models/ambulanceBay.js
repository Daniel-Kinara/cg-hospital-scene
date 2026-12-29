// Owner: Team leader. Exterior emergency entrance: ambulance, covered canopy with thick pillars, access ramp
// with handrails, and automatic glass sliding doors (they open when the camera comes close, or with key D).
// Names used by animation/extrasAnimation.js: 'er-door-left', 'er-door-right', 'beacon-red', 'beacon-blue'.
import * as THREE from 'three';
import { tag } from '../core/helpers.js';
import { MAIN_DOORS } from '../core/layoutExtras.js';
import { GROUND_TOP } from '../scene/site.js';
import {
  box, cylinder, part, rod, wheel, glow, glassBox, slab, canvasTexture, paint, signBoard,
} from '../core/builders.js';

const COLOR = {
  white: 0xf4f6f7,
  red: 0xd32f2f,
  dark: 0x263238,
  glass: 0x1b2a33,
  steel: 0xb0bec5,
  concrete: 0xcfd2d4,
};

const DOOR_X = MAIN_DOORS.emergency.at; // 5.0
const DOOR_W = MAIN_DOORS.emergency.width; // 1.8

// ---- Ambulance (nose towards +Z) --------------------------------------------------------------------------------------
function createAmbulance() {
  const g = new THREE.Group();
  part(g, box([2.1, 0.9, 5.6], COLOR.white, [0, 0.85, 0]), 'lower-body');
  part(g, box([2.1, 1.45, 3.4], COLOR.white, [0, 2.02, -1.0]), 'patient-compartment');
  part(g, box([2.0, 0.95, 1.5], COLOR.white, [0, 1.77, 1.45]), 'cab');
  const windscreen = part(g, box([1.8, 0.72, 0.04], COLOR.glass, [0, 1.8, 2.22]), 'windscreen');
  windscreen.rotation.x = -0.35;
  [-1, 1].forEach((s) => {
    part(g, box([0.03, 0.5, 0.95], COLOR.glass, [s * 1.01, 1.85, 1.45]), 'side-window');
    part(g, box([0.03, 0.36, 0.7], COLOR.glass, [s * 1.06, 2.25, -1.0]), 'compartment-window');
    part(g, box([0.03, 0.22, 5.4], COLOR.red, [s * 1.06, 1.0, 0]), 'stripe');
    part(g, box([0.03, 0.06, 5.4], 0x1565c0, [s * 1.06, 0.82, 0]), 'stripe-blue');
    part(g, box([0.03, 0.18, 0.6], 0xb71c1c, [s * 1.06, 1.57, -1.0]), 'cross-horizontal-mark');
    part(g, box([0.18, 0.2, 0.2], COLOR.dark, [s * 1.2, 1.9, 2.0]), 'mirror');
    part(g, wheel(0.45, 0.28, COLOR.dark, [s * 1.0, 0.45, 1.75]), 'wheel-front');
    part(g, wheel(0.45, 0.28, COLOR.dark, [s * 1.0, 0.45, -1.7]), 'wheel-rear');
    part(g, wheel(0.22, 0.3, COLOR.steel, [s * 1.0, 0.45, 1.75]), 'hubcap');
    part(g, wheel(0.22, 0.3, COLOR.steel, [s * 1.0, 0.45, -1.7]), 'hubcap');
    part(g, glow(box([0.3, 0.2, 0.04], 0xfff59d, [s * 0.7, 1.0, 2.81]), 0xfff59d, 1.5), 'headlight');
    part(g, glow(box([0.2, 0.5, 0.04], 0xff1744, [s * 0.9, 1.0, -2.81]), 0xff1744, 0.8), 'tail-light');
    // Red cross on each side of the patient compartment
    part(g, box([0.03, 0.62, 0.17], COLOR.red, [s * 1.06, 2.0, -2.1]), 'cross-vertical');
    part(g, box([0.03, 0.17, 0.62], COLOR.red, [s * 1.06, 2.0, -2.1]), 'cross-horizontal');
    const text = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.3),
      new THREE.MeshStandardMaterial({
        map: canvasTexture(512, 100, (c, w, h) => {
          c.fillStyle = '#f4f6f7';
          c.fillRect(0, 0, w, h);
          paint.text(c, 'AMBULANCE', w / 2, h / 2, { size: 80, color: '#0d47a1', maxWidth: w - 20 });
        }),
      }),
    );
    text.position.set(s * 1.062, 1.7, -0.3);
    text.rotation.y = s * Math.PI / 2;
    part(g, text, 'side-text');
  });
  part(g, box([2.0, 0.22, 0.2], COLOR.dark, [0, 0.55, 2.8]), 'front-bumper');
  part(g, box([1.0, 0.32, 0.03], COLOR.dark, [0, 0.98, 2.81]), 'grille');
  part(g, box([2.0, 0.2, 0.2], COLOR.dark, [0, 0.55, -2.8]), 'rear-bumper');
  part(g, box([0.02, 1.35, 0.02], COLOR.dark, [0, 1.95, -2.71]), 'rear-door-line');
  const mirrored = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 0.24),
    new THREE.MeshStandardMaterial({
      map: canvasTexture(512, 72, (c, w, h) => {
        c.fillStyle = '#d32f2f';
        c.fillRect(0, 0, w, h);
        c.translate(w, 0);
        c.scale(-1, 1); // mirrored text, readable in a rear-view mirror
        paint.text(c, 'AMBULANCE', w / 2, h / 2, { size: 58, color: '#ffffff', maxWidth: w - 20 });
      }),
    }),
  );
  mirrored.position.set(0, 1.22, 2.815);
  part(g, mirrored, 'front-text');

  // Roof light bar: red on the left, blue on the right (animated), plus two rear strobes
  part(g, box([1.6, 0.08, 0.32], COLOR.dark, [0, 2.29, 1.35]), 'light-bar-base');
  part(g, glow(box([0.72, 0.11, 0.26], COLOR.red, [-0.38, 2.37, 1.35]), 0xff1744, 1.0), 'beacon-red');
  part(g, glow(box([0.72, 0.11, 0.26], 0x1565c0, [0.38, 2.37, 1.35]), 0x2979ff, 1.0), 'beacon-blue');
  part(g, glow(box([0.22, 0.12, 0.12], COLOR.red, [-0.9, 2.8, -2.65]), 0xff1744, 1.0), 'beacon-red');
  part(g, glow(box([0.22, 0.12, 0.12], 0x1565c0, [0.9, 2.8, -2.65]), 0x2979ff, 1.0), 'beacon-blue');
  part(g, box([0.6, 0.1, 0.8], COLOR.steel, [0, 2.8, -1.2]), 'roof-vent');
  part(g, rod([0.7, 2.75, 0.4], [0.7, 3.4, 0.35], 0.012, COLOR.dark, 6), 'antenna');
  return tag(g, 'Ambulance', 'Box ambulance with a cab, four wheels, red stripe and flashing red/blue roof beacons', 'Team leader');
}

// ---- Canopy with thick pillars and a lit fascia -----------------------------------------------------------------------
function createCanopy() {
  const g = new THREE.Group();
  part(g, slab(1.8, 9.9, 3.3, 3.5, 6.15, 11.6, COLOR.concrete), 'roof-slab');
  part(g, slab(1.8, 9.9, 2.95, 3.55, 11.5, 11.6, COLOR.red), 'fascia');
  const board = signBoard(5.2, 0.5, canvasTexture(1024, 100, (c, w, h) => {
    c.fillStyle = '#d32f2f';
    c.fillRect(0, 0, w, h);
    paint.cross(c, 120, h / 2, 72, '#ffffff');
    paint.text(c, 'EMERGENCY  \u2022  AMBULANCE ENTRANCE', w / 2 + 70, h / 2, { size: 66, color: '#ffffff', maxWidth: w - 280 });
  }), { depth: 0.03, glowLevel: 0.6 });
  board.position.set(5.85, 3.25, 11.6);
  g.add(board);
  [[2.4, 11.2], [9.5, 11.2]].forEach(([x, z]) => {
    part(g, box([0.6, 0.15, 0.6], COLOR.concrete, [x, GROUND_TOP + 0.075, z]), 'pillar-plinth');
    part(g, cylinder(0.2, 3.3 - GROUND_TOP - 0.15, 0xe0e3e5, [x, (3.3 + GROUND_TOP + 0.15) / 2, z], 20), 'pillar');
    part(g, cylinder(0.3, 0.12, COLOR.concrete, [x, 3.24, z], 20), 'capital');
    part(g, box([0.4, 0.5, 0.4], 0xfdd835, [x, 0.3, z]), 'warning-band').scale.set(1, 0.4, 1);
  });
  [3.0, 5.85, 8.7].forEach((x) => part(g, glow(box([0.9, 0.04, 0.35], 0xfff8e1, [x, 3.27, 9.0]), 0xfff3c4, 1.3), 'canopy-light'));
  return tag(g, 'Canopy', 'Covered carport roof on two thick pillars with a lit EMERGENCY fascia', 'Team leader');
}

// ---- Ramp: sloped box + handrails ------------------------------------------------------------------------------------------------
function createRamp() {
  const g = new THREE.Group();
  const z0 = 6.15; // at the building
  const z1 = 9.0;  // where it meets the forecourt
  const rise = -GROUND_TOP; // 0.13 m
  const length = Math.hypot(z1 - z0, rise);
  const ramp = part(g, box([2.2, 0.06, length], 0x9e9e9e, [5.0, -0.03 + GROUND_TOP / 2, (z0 + z1) / 2]), 'ramp-surface');
  ramp.rotation.x = Math.atan2(rise, z1 - z0); // low end towards +Z
  part(g, box([1.8, 0.05, 0.9], COLOR.concrete, [DOOR_X, -0.075, 6.6]), 'landing');
  // Anti-slip stripes
  for (let z = 6.8; z < 9.0; z += 0.35) {
    const y = -(z - z0) / (z1 - z0) * rise + 0.002;
    const stripe = part(g, box([2.1, 0.01, 0.06], 0x616161, [5.0, y - 0.0, z]), 'grip-stripe');
    stripe.rotation.x = ramp.rotation.x;
  }
  // Handrails on both sides
  [3.9, 6.1].forEach((x) => {
    part(g, rod([x, 0.9, 6.3], [x, 0.78 + GROUND_TOP, 9.0], 0.03, 0x1565c0), 'handrail');
    part(g, rod([x, 0.45, 6.3], [x, 0.33 + GROUND_TOP, 9.0], 0.02, 0x1565c0), 'handrail-lower');
    [6.3, 7.3, 8.3, 9.0].forEach((z) => {
      const top = 0.9 - ((z - 6.3) / 2.7) * (0.9 - (0.78 + GROUND_TOP));
      const base = -((z - z0) / (z1 - z0)) * rise;
      part(g, rod([x, base, z], [x, top, z], 0.022, 0x1565c0, 8), 'rail-post');
    });
  });
  return tag(g, 'Access ramp', 'Gentle slope (about 4.6 %) with handrails for wheelchairs and stretchers', 'Team leader');
}

// ---- Automatic sliding glass doors (inside face of the front wall, so they slide along the wall) ----------------------
function createSlidingDoors() {
  const g = new THREE.Group();
  g.name = 'er-doors';
  const panelWidth = DOOR_W / 2 + 0.05;
  [-1, 1].forEach((side) => {
    const panel = new THREE.Group();
    panel.name = side < 0 ? 'er-door-left' : 'er-door-right';
    const closedX = DOOR_X + side * (panelWidth / 2 - 0.05);
    panel.position.set(closedX, 0, 5.93);
    panel.userData = { closedX, openX: DOOR_X + side * (panelWidth / 2 + 0.85) };
    part(panel, glassBox([panelWidth - 0.1, 2.25, 0.03], [0, 1.15, 0], 0xb3e5fc, 0.25), 'glass');
    part(panel, box([panelWidth, 0.06, 0.06], 0x455a64, [0, 2.28, 0]), 'top-rail');
    part(panel, box([panelWidth, 0.1, 0.06], 0x455a64, [0, 0.05, 0]), 'bottom-rail');
    [-1, 1].forEach((s) => part(panel, box([0.05, 2.3, 0.06], 0x455a64, [s * (panelWidth / 2 - 0.025), 1.15, 0]), 'stile'));
    g.add(panel);
  });
  part(g, box([DOOR_W + 0.1, 0.2, 0.2], 0x37474f, [DOOR_X, 2.45, 5.88]), 'door-header');
  part(g, glow(box([0.1, 0.04, 0.05], 0x69f0ae, [DOOR_X, 2.37, 5.78]), 0x69f0ae, 1.2), 'sensor');
  part(g, slab(DOOR_X - DOOR_W / 2, DOOR_X + DOOR_W / 2, -0.1, 0, 6.0, 6.15, COLOR.concrete), 'threshold');
  return tag(g, 'Emergency sliding doors', 'Automatic glass doors: they slide open when the camera is close (key D toggles)', 'Team leader');
}

export function buildAmbulanceBay() {
  const zone = new THREE.Group();
  zone.name = 'ambulance-bay-zone';
  const ambulance = createAmbulance();
  ambulance.position.set(8.0, GROUND_TOP + 0.012, 10.0);
  zone.add(ambulance, createCanopy(), createRamp(), createSlidingDoors());
  return zone;
}