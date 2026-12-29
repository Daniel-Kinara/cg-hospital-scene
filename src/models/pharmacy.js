// Owner: Team leader. Annex room 2: Pharmacy / medication store.
// Objects: dispensing counter with a glass partition and pass-through window, two tall medicine racks
// stocked with colour-coded pill bottles and boxes, controlled-drug safe, glass-front vaccine fridge,
// hanging sign, health posters.
// Coordinates are ROOM-LOCAL: origin = middle of the floor, +Z towards the corridor door, 4.85 x 5.95 m.
import * as THREE from 'three';
import { tag } from '../core/helpers.js';
import { placeRoom } from '../core/layoutExtras.js';
import {
  box, cylinder, part, rod, glow, glassBox, canvasTexture, paint, signBoard, Bulk, solid,
} from '../core/builders.js';

const COLOR = {
  white: 0xf3f5f6,
  cabinet: 0xdfe6e9,
  stone: 0x8d9aa3,
  steel: 0xb0bec5,
  steelDark: 0x546e7a,
  frame: 0x37474f,
  rack: 0x90a4ae,
  back: 0xcfd8dc,
};

// ---- Medicine rack, fully stocked -----------------------------------------------------------------------
// Front faces +Z. Five shelves; each shelf has its own colour of bottle and box so the stock looks sorted.
const SHELF_Y = [0.25, 0.7, 1.15, 1.6, 2.05];
const BOTTLE = [0xd98a2b, 0x2f6fb5, 0x3c9d5c, 0xf4f4f4, 0xd98a2b]; // bottle colour per shelf
const CAP = [0xffffff, 0xffffff, 0xffeb3b, 0xe53935, 0x1e88e5];
const MEDBOX = [0xf5f5f5, 0x90caf9, 0xf8bbd0, 0xfff176, 0xa5d6a7];

function createRack(length, name) {
  const g = new THREE.Group();
  part(g, box([length, 2.25, 0.02], COLOR.back, [0, 1.125, -0.19]), 'back-panel');
  [-length / 2, 0, length / 2].forEach((x) => {
    [-0.19, 0.19].forEach((z) => part(g, box([0.04, 2.25, 0.04], COLOR.rack, [x, 1.125, z]), 'upright'));
  });
  SHELF_Y.forEach((y, i) => part(g, box([length, 0.03, 0.4], COLOR.rack, [0, y, 0]), `shelf-${i + 1}`));
  part(g, box([length, 0.03, 0.4], COLOR.rack, [0, 2.25, 0]), 'top');

  // Stock: alternate bottles and boxes along each shelf. A small hash gives each item its own height.
  const stock = new Bulk();
  SHELF_Y.forEach((y, row) => {
    const top = y + 0.015;
    for (let i = 0, x = -length / 2 + 0.1; x < length / 2 - 0.08; i += 1, x += 0.13) {
      const jitter = 0.5 + 0.5 * Math.sin(i * 12.9898 + row * 78.233);
      if ((i + row) % 2 === 0) {
        stock.cylinder(0.034, 0.11, BOTTLE[row], [x, top + 0.055, 0.05], 6);
        stock.cylinder(0.036, 0.025, CAP[row], [x, top + 0.1225, 0.05], 6);
      } else {
        const h = 0.11 + 0.05 * jitter;
        stock.box([0.09, h, 0.05], MEDBOX[row], [x, top + h / 2, 0.06]);
      }
      stock.box([0.1, 0.13 + 0.04 * jitter, 0.06], MEDBOX[(row + 2) % 5], [x + 0.01, top + 0.075, -0.1]); // back row
    }
  });
  g.add(stock.build('stock'));
  return tag(g, name, 'Tall medicine rack with colour-coded pill bottles and medicine boxes', 'Team leader');
}

// ---- Dispensing counter with glass partition and pass-through window --------------------------------------
function createCounter() {
  const g = new THREE.Group();
  const L = 3.5;
  part(g, box([L, 0.1, 0.5], COLOR.frame, [0, 0.05, 0]), 'toe-kick');
  part(g, box([L, 0.85, 0.6], COLOR.cabinet, [0, 0.525, 0]), 'cabinet');
  part(g, box([L + 0.04, 0.05, 0.72], COLOR.stone, [0, 0.975, 0]), 'worktop');

  // Glass wall above the counter: left, right and a small panel above the window opening
  const bar = (x0, x1, y, h, w = 0.05) => part(g, box([x1 - x0, h, w], COLOR.frame, [(x0 + x1) / 2, y, 0]), 'frame-bar');
  part(g, glassBox([1.375, 1.2, 0.03], [-1.0625, 1.6, 0]), 'glass-left');
  part(g, glassBox([1.375, 1.2, 0.03], [1.0625, 1.6, 0]), 'glass-right');
  part(g, glassBox([0.75, 0.75, 0.03], [0, 1.825, 0]), 'glass-above-window');
  bar(-L / 2, L / 2, 2.2, 0.05); // top rail
  bar(-L / 2, L / 2, 1.0 + 0.015, 0.03); // bottom rail on the worktop
  [-L / 2 + 0.025, -0.375, 0.375, L / 2 - 0.025].forEach((x) => part(g, box([0.05, 1.2, 0.05], COLOR.frame, [x, 1.6, 0]), 'mullion'));
  bar(-0.375, 0.375, 1.45, 0.04); // lower edge of the glass above the opening

  // The pass-through: a steel tray that sticks through the opening, and a speaking grille
  part(g, box([0.6, 0.02, 0.4], COLOR.steel, [0, 1.01, 0]), 'pass-through-tray');
  part(g, box([0.6, 0.06, 0.02], COLOR.steel, [0, 1.04, 0.2]), 'tray-lip');
  const grille = part(g, cylinder(0.06, 0.012, COLOR.steelDark, [0.9, 1.55, 0.02], 16), 'speaking-grille');
  grille.rotation.x = Math.PI / 2;

  // Staff side: monitor and label printer on the worktop (they face -Z, towards the staff)
  const desk = new THREE.Group();
  desk.name = 'staff-computer';
  desk.position.set(1.1, 1.0, -0.12);
  desk.rotation.y = Math.PI;
  part(desk, box([0.14, 0.02, 0.1], COLOR.frame, [0, 0.01, 0]), 'foot');
  part(desk, box([0.04, 0.14, 0.03], COLOR.frame, [0, 0.09, 0]), 'neck');
  part(desk, box([0.4, 0.26, 0.03], COLOR.frame, [0, 0.28, 0]), 'case');
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.22),
    new THREE.MeshStandardMaterial({
      map: canvasTexture(128, 80, (c, w, h) => {
        c.fillStyle = '#e3f2fd';
        c.fillRect(0, 0, w, h);
        paint.text(c, 'Rx 0412', 8, 12, { size: 12, color: '#0d47a1', align: 'left' });
        [0, 1, 2, 3].forEach((i) => { c.fillStyle = '#90caf9'; c.fillRect(8, 24 + i * 14, w - 16, 9); });
      }),
      emissive: 0xffffff,
      emissiveIntensity: 0.4,
    }),
  );
  screen.position.set(0, 0.28, 0.0165);
  part(desk, screen, 'screen');
  g.add(desk);
  part(g, box([0.3, 0.1, 0.2], COLOR.white, [-1.2, 1.05, -0.1]), 'label-printer');

  return tag(g, 'Dispensing counter', 'Counter with a glass barrier, a pass-through window and a steel tray', 'Team leader');
}

// ---- Controlled-substance safe: heavy steel box, round dial, lever handle, keypad ------------------------
function createSafe() {
  const g = new THREE.Group();
  part(g, box([0.7, 0.8, 0.6], COLOR.steelDark, [0, 0.4, 0]), 'body');
  part(g, box([0.62, 0.72, 0.04], 0x78909c, [0, 0.4, 0.31]), 'door');
  part(g, box([0.66, 0.76, 0.02], COLOR.frame, [0, 0.4, 0.29]), 'door-frame');
  const dial = part(g, cylinder(0.08, 0.04, COLOR.steel, [0.13, 0.5, 0.35], 24), 'dial');
  dial.rotation.x = Math.PI / 2;
  const dialRing = part(g, solid(new THREE.TorusGeometry(0.09, 0.008, 8, 24), COLOR.frame, [0.13, 0.5, 0.352]), 'dial-ring');
  dialRing.castShadow = false;
  part(g, box([0.012, 0.06, 0.012], 0xe53935, [0.13, 0.55, 0.375]), 'dial-pointer');
  const handle = part(g, rod([-0.2, 0.3, 0.34], [-0.2, 0.55, 0.34], 0.02, COLOR.steel), 'handle');
  part(g, rod([-0.2, 0.55, 0.34], [-0.2, 0.55, 0.31], 0.015, COLOR.steel), 'handle-stem');
  handle.castShadow = true;
  part(g, glow(box([0.12, 0.05, 0.012], 0x69f0ae, [0.13, 0.3, 0.338]), 0x69f0ae, 0.8), 'keypad-display');
  part(g, box([0.12, 0.08, 0.012], COLOR.frame, [0.13, 0.22, 0.338]), 'keypad');
  const label = signBoard(0.4, 0.07, canvasTexture(256, 44, (c, w, h) => {
    c.fillStyle = '#b71c1c';
    c.fillRect(0, 0, w, h);
    paint.text(c, 'CONTROLLED DRUGS', w / 2, h / 2, { size: 26, color: '#ffffff', maxWidth: w - 10 });
  }), { depth: 0.01, glowLevel: 0.3 });
  label.position.set(0, 0.72, 0.331);
  g.add(label);
  [-0.3, 0.3].forEach((x) => part(g, box([0.06, 0.03, 0.5], COLOR.frame, [x, 0.015, 0]), 'foot'));
  return tag(g, 'Controlled-drug safe', 'Steel lockbox with a combination dial, lever handle and keypad', 'Team leader');
}

// ---- Vaccine / insulin refrigerator with a glass door ------------------------------------------------------
function createFridge() {
  const g = new THREE.Group();
  const W = 0.75;
  const Hh = 1.9;
  const D = 0.7;
  part(g, box([0.04, Hh, D], COLOR.white, [-W / 2 + 0.02, Hh / 2, 0]), 'side-left');
  part(g, box([0.04, Hh, D], COLOR.white, [W / 2 - 0.02, Hh / 2, 0]), 'side-right');
  part(g, box([W, Hh, 0.04], COLOR.white, [0, Hh / 2, -D / 2 + 0.02]), 'back');
  part(g, box([W, 0.06, D], COLOR.white, [0, 0.03, 0]), 'bottom');
  part(g, box([W, 0.06, D], COLOR.white, [0, Hh - 0.03, 0]), 'top');
  part(g, box([W - 0.08, Hh - 0.12, 0.01], 0xe8f4f8, [0, Hh / 2, -D / 2 + 0.045]), 'inner-back');

  // Four shelves with vials and insulin pens (colour-coded boxes)
  const stock = new Bulk();
  const colours = [0x1e88e5, 0xffffff, 0xff9800, 0x43a047];
  [0.35, 0.78, 1.21, 1.64].forEach((y, row) => {
    part(g, box([W - 0.08, 0.02, D - 0.1], COLOR.steel, [0, y, 0.0]), `shelf-${row + 1}`);
    for (let i = 0; i < 5; i += 1) {
      stock.box([0.1, 0.1, 0.12], colours[(i + row) % 4], [-0.27 + i * 0.135, y + 0.06, -0.08]);
      stock.cylinder(0.025, 0.09, colours[(i + row + 1) % 4], [-0.25 + i * 0.135, y + 0.055, 0.12], 6);
    }
  });
  g.add(stock.build('stock'));

  part(g, glassBox([W - 0.04, Hh - 0.3, 0.03], [0, 0.95, D / 2], 0xbfe3f2, 0.22), 'glass-door');
  [[-1, 'frame-left'], [1, 'frame-right']].forEach(([s, n]) => part(g, box([0.04, Hh - 0.3, 0.05], COLOR.frame, [s * (W / 2 - 0.02), 0.95, D / 2]), n));
  part(g, box([W, 0.04, 0.05], COLOR.frame, [0, 0.1, D / 2]), 'frame-bottom');
  part(g, rod([-W / 2 + 0.09, 0.5, D / 2 + 0.05], [-W / 2 + 0.09, 1.4, D / 2 + 0.05], 0.015, COLOR.steel), 'door-handle');

  const display = signBoard(0.3, 0.12, canvasTexture(192, 72, (c, w, h) => {
    c.fillStyle = '#04210f';
    c.fillRect(0, 0, w, h);
    paint.text(c, '4.0 \u00b0C', w / 2, h * 0.4, { size: 40, color: '#69f0ae' });
    paint.text(c, 'VACCINES / INSULIN', w / 2, h * 0.82, { size: 14, color: '#a5d6a7', weight: 'normal' });
  }), { depth: 0.02, glowLevel: 0.9 });
  display.position.set(0, Hh - 0.1, D / 2 + 0.01);
  g.add(display);
  return tag(g, 'Vaccine fridge', 'Glass-front pharmaceutical refrigerator with a temperature display', 'Team leader');
}

function createSign() {
  const g = new THREE.Group();
  const texture = canvasTexture(640, 160, (c, w, h) => {
    c.fillStyle = '#2e7d32';
    c.fillRect(0, 0, w, h);
    paint.cross(c, 80, h / 2, 90, '#ffffff');
    paint.text(c, 'PHARMACY', w / 2 + 60, h / 2, { size: 92, color: '#ffffff', maxWidth: w - 220 });
  });
  g.add(signBoard(1.9, 0.48, texture, { mount: 'centre', glowLevel: 0.4 }));
  [-0.8, 0.8].forEach((x) => part(g, rod([x, 0.24, 0], [x, 0.7, 0], 0.008, COLOR.steelDark, 6), 'hanger')); // reaches the ceiling at y = 3.2
  return tag(g, 'Pharmacy sign', 'Double-sided green hanging sign above the counter', 'Team leader');
}

function createPosters() {
  const g = new THREE.Group();
  const make = (texture, z) => {
    const poster = signBoard(0.6, 0.85, texture, { depth: 0.02, frame: 0xffffff, glowLevel: 0.25 });
    poster.position.set(-2.42, 1.55, z);
    poster.rotation.y = Math.PI / 2; // on the west wall, facing +X
    g.add(poster);
  };
  make(canvasTexture(240, 340, (c, w, h) => {
    c.fillStyle = '#e3f2fd'; c.fillRect(0, 0, w, h);
    paint.text(c, 'WASH YOUR', w / 2, 50, { size: 34, color: '#0d47a1' });
    paint.text(c, 'HANDS', w / 2, 90, { size: 44, color: '#0d47a1' });
    c.fillStyle = '#29b6f6';
    [0, 1, 2].forEach((i) => { c.beginPath(); c.arc(w / 2, 170 + i * 50, 26, 0, Math.PI * 2); c.fill(); });
    paint.text(c, '20 seconds', w / 2, 320, { size: 26, color: '#0d47a1', weight: 'normal' });
  }), 1.2);
  make(canvasTexture(240, 340, (c, w, h) => {
    c.fillStyle = '#fff8e1'; c.fillRect(0, 0, w, h);
    paint.text(c, 'TAKE AS', w / 2, 60, { size: 40, color: '#e65100' });
    paint.text(c, 'DIRECTED', w / 2, 105, { size: 40, color: '#e65100' });
    paint.cross(c, w / 2, 210, 90, '#2e7d32');
    paint.text(c, 'Ask your pharmacist', w / 2, 300, { size: 22, color: '#555', weight: 'normal', maxWidth: w - 20 });
  }), 2.2);
  return tag(g, 'Health posters', 'Two wall posters drawn on canvas textures', 'Team leader');
}

export function buildPharmacy() {
  const zone = new THREE.Group();
  zone.name = 'pharmacy-zone';

  const put = (object, x, y, z, rotationY = 0) => {
    object.position.set(x, y, z);
    object.rotation.y = rotationY;
    zone.add(object);
  };
  put(createCounter(), -0.6, 0, 0.4);
  put(createRack(2.2, 'Medicine rack (left)'), -1.2, 0, -2.75);
  put(createRack(2.2, 'Medicine rack (right)'), 1.2, 0, -2.75);
  put(createSafe(), -2.05, 0, -1.4, Math.PI / 2);
  put(createFridge(), 2.0, 0, -0.9, -Math.PI / 2);
  put(createSign(), -0.6, 2.5, 0.4);
  put(createPosters(), 0, 0, 0);

  return placeRoom(zone, 'pharmacy');
}