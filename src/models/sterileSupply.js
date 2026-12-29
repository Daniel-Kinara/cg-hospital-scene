// Owner: Team leader. Annex room 4: Central sterile supply and utility room, 4.35 x 5.95 m.
// Objects: two autoclave / sterilisation units with pressure gauges, a steel prep table with sterile
// packs, a sterile-stock rack, colour-coded linen carts (blue clean / white soiled) and three locked
// biohazard / medical-waste bins.
// A 1 m pass-through in the west wall (x = -2.175) connects this room with the operating theatre.
// Coordinates are ROOM-LOCAL: origin = middle of the floor, +Z towards the corridor door.
import * as THREE from 'three';
import { tag } from '../core/helpers.js';
import { placeRoom } from '../core/layoutExtras.js';
import {
  box, cylinder, part, rod, wheel, glow, canvasTexture, paint, signBoard, gaugeTexture, Bulk, solid,
} from '../core/builders.js';

const COLOR = {
  steel: 0xcfd8dc,
  steelDark: 0x90a4ae,
  dark: 0x37474f,
  white: 0xf5f7f8,
  blue: 0x1e88e5,
  pack: 0xe3f2fd,
};

// ---- Autoclave: a stainless chamber with a round door, handwheel, gauge and control panel --------------------------
function createAutoclave() {
  const g = new THREE.Group();
  part(g, box([0.9, 0.08, 0.8], COLOR.dark, [0, 0.04, 0]), 'plinth');
  part(g, box([0.9, 1.05, 0.8], COLOR.steel, [0, 0.605, 0]), 'chamber');
  part(g, box([0.9, 0.2, 0.06], COLOR.dark, [0, 1.0, 0.43]), 'control-panel');

  const door = part(g, cylinder(0.33, 0.06, COLOR.steelDark, [0, 0.55, 0.43], 32), 'round-door');
  door.rotation.x = Math.PI / 2;
  const seal = part(g, solid(new THREE.TorusGeometry(0.33, 0.02, 8, 36), COLOR.dark, [0, 0.55, 0.46]), 'door-seal');
  seal.castShadow = false;
  // Handwheel: ring plus three spokes
  const wheelGroup = new THREE.Group();
  wheelGroup.name = 'handwheel';
  wheelGroup.position.set(0, 0.55, 0.5);
  wheelGroup.add(solid(new THREE.TorusGeometry(0.1, 0.014, 8, 24), COLOR.dark));
  [0, Math.PI / 3, (2 * Math.PI) / 3].forEach((a) => {
    const spoke = part(wheelGroup, box([0.2, 0.014, 0.014], COLOR.dark, [0, 0, 0]), 'spoke');
    spoke.rotation.z = a;
  });
  part(wheelGroup, cylinder(0.03, 0.04, COLOR.steelDark, [0, 0, 0], 12), 'hub').rotation.x = Math.PI / 2;
  g.add(wheelGroup);

  // Two round gauges (pressure, temperature) with a drawn dial, and a display
  [[-0.3, 0.7, 'BAR'], [-0.12, 0.45, '\u00b0C']].forEach(([x, value, label]) => {
    const gauge = new THREE.Mesh(new THREE.CircleGeometry(0.065, 24), new THREE.MeshStandardMaterial({ map: gaugeTexture(value, label), roughness: 0.4 }));
    gauge.position.set(x, 1.0, 0.4625);
    gauge.name = 'gauge';
    g.add(gauge);
    part(g, solid(new THREE.TorusGeometry(0.067, 0.008, 6, 24), COLOR.steel, [x, 1.0, 0.4635]), 'gauge-bezel');
  });
  const display = signBoard(0.28, 0.1, canvasTexture(224, 80, (c, w, h) => {
    c.fillStyle = '#04210f';
    c.fillRect(0, 0, w, h);
    paint.text(c, '134\u00b0C  18 min', w / 2, h * 0.38, { size: 28, color: '#69f0ae', maxWidth: w - 10 });
    paint.text(c, 'CYCLE 3 / STERILISING', w / 2, h * 0.78, { size: 14, color: '#a5d6a7', weight: 'normal' });
  }), { depth: 0.01, glowLevel: 0.9 });
  display.position.set(0.2, 1.0, 0.4625);
  g.add(display);
  part(g, glow(cylinder(0.014, 0.01, 0xff5252, [0.38, 1.04, 0.464], 10), 0xff5252, 1.2), 'status-led').rotation.x = Math.PI / 2;
  return tag(g, 'Autoclave', 'Steam steriliser with a round pressure door, handwheel, gauges and a control panel', 'Team leader');
}

// ---- Prep table and sterile stock ------------------------------------------------------------------------------------
function createPrepTable() {
  const g = new THREE.Group();
  part(g, box([1.4, 0.04, 0.7], COLOR.steel, [0, 0.9, 0]), 'top');
  part(g, box([1.3, 0.03, 0.6], COLOR.steel, [0, 0.28, 0]), 'lower-shelf');
  [-0.65, 0.65].forEach((x) => [-0.3, 0.3].forEach((z) => part(g, rod([x, 0, z], [x, 0.9, z], 0.02, COLOR.steelDark), 'leg')));
  const packs = new Bulk();
  [[-0.45, 0], [-0.1, 0.05], [0.3, -0.05]].forEach(([x, z], s) => {
    for (let i = 0; i < 3; i += 1) packs.box([0.28, 0.06, 0.2], i % 2 ? COLOR.pack : 0x90caf9, [x, 0.95 + i * 0.062, z], [0, 0.08 * (i + s), 0]);
  });
  packs.box([0.4, 0.015, 0.25], 0xb0bec5, [0.5, 0.93, 0.18]); // tray
  g.add(packs.build('sterile-packs'));
  return tag(g, 'Prep table', 'Stainless table with stacks of wrapped sterile instrument packs', 'Team leader');
}

function createStockRack() {
  const g = new THREE.Group();
  const L = 2.0;
  [-L / 2, L / 2].forEach((x) => [-0.18, 0.18].forEach((z) => part(g, box([0.04, 1.8, 0.04], COLOR.steelDark, [x, 0.9, z]), 'upright')));
  [0.3, 0.75, 1.2, 1.65].forEach((y, i) => part(g, box([L, 0.03, 0.4], COLOR.steel, [0, y, 0]), `shelf-${i + 1}`));
  const stock = new Bulk();
  [0.3, 0.75, 1.2, 1.65].forEach((y, row) => {
    for (let i = 0; i < 7; i += 1) stock.box([0.22, 0.14 + 0.03 * ((i + row) % 3), 0.28], (i + row) % 2 ? COLOR.pack : 0x90caf9, [-0.85 + i * 0.28, y + 0.09, 0]);
  });
  g.add(stock.build('sterile-stock'));
  return tag(g, 'Sterile stock rack', 'Four-shelf rack holding wrapped sterile packs', 'Team leader');
}

// ---- Linen carts ----------------------------------------------------------------------------------------------------------
function createLinenCart(colour, label, fabric) {
  const g = new THREE.Group();
  part(g, box([0.8, 0.05, 0.6], COLOR.steelDark, [0, 0.13, 0]), 'base');
  [[-0.35, -0.25], [0.35, -0.25], [-0.35, 0.25], [0.35, 0.25]].forEach(([x, z]) => part(g, wheel(0.06, 0.04, COLOR.dark, [x, 0.06, z]), 'caster'));
  part(g, box([0.78, 0.7, 0.58], colour, [0, 0.5, 0]), 'bin-body');
  part(g, box([0.74, 0.14, 0.54], fabric, [0, 0.9, 0]), 'linen-pile');
  part(g, box([0.4, 0.1, 0.3], 0xffffff, [0.05, 1.0, 0]), 'folded-sheets');
  [-1, 1].forEach((s) => part(g, rod([s * 0.38, 0.8, -0.3], [s * 0.38, 1.1, -0.3], 0.015, COLOR.steelDark), 'handle-post'));
  part(g, rod([-0.38, 1.1, -0.3], [0.38, 1.1, -0.3], 0.018, COLOR.steelDark), 'handle');
  const label3d = signBoard(0.5, 0.14, canvasTexture(256, 72, (c, w, h) => {
    c.fillStyle = colour === 0x1e88e5 ? '#0d47a1' : '#b71c1c';
    c.fillRect(0, 0, w, h);
    paint.text(c, label, w / 2, h / 2, { size: 36, color: '#ffffff', maxWidth: w - 12 });
  }), { depth: 0.01, glowLevel: 0.3 });
  label3d.position.set(0, 0.55, 0.29);
  g.add(label3d);
  return tag(g, label === 'CLEAN LINEN' ? 'Clean linen cart' : 'Soiled linen cart', 'Rolling laundry cart, colour-coded', 'Team leader');
}

// ---- Locked medical-waste bin ----------------------------------------------------------------------------------------------
function createWasteBin(colour, label, name) {
  const g = new THREE.Group();
  part(g, box([0.5, 0.85, 0.55], colour, [0, 0.52, 0]), 'body');
  part(g, box([0.54, 0.06, 0.59], 0x263238, [0, 0.98, 0]), 'lid');
  [-0.22, 0.22].forEach((x) => part(g, wheel(0.07, 0.04, COLOR.dark, [x, 0.07, -0.2]), 'wheel'));
  part(g, box([0.4, 0.07, 0.02], 0x263238, [0, 0.86, 0.275]), 'lock-bar');
  part(g, box([0.06, 0.07, 0.03], 0xffd600, [0, 0.82, 0.29]), 'padlock');
  part(g, solid(new THREE.TorusGeometry(0.018, 0.005, 6, 12, Math.PI), 0xb0bec5, [0, 0.86, 0.29]), 'padlock-shackle');
  const sign = signBoard(0.34, 0.34, canvasTexture(160, 160, (c, w, h) => {
    c.fillStyle = '#ffd600';
    c.fillRect(0, 0, w, h);
    paint.biohazard(c, w / 2, h * 0.4, w * 0.3);
    paint.text(c, label, w / 2, h * 0.88, { size: 20, color: '#111', maxWidth: w - 10 });
  }), { depth: 0.01, glowLevel: 0.25 });
  sign.position.set(0, 0.5, 0.275);
  g.add(sign);
  return tag(g, name, 'Locked wheeled bin for medical waste with a biohazard label', 'Team leader');
}

export function buildSterileSupply() {
  const zone = new THREE.Group();
  zone.name = 'sterile-supply-zone';
  const put = (object, x, z, rotationY = 0) => {
    object.position.set(x, 0, z);
    object.rotation.y = rotationY;
    zone.add(object);
  };
  put(createAutoclave(), -0.9, -2.5);
  put(createAutoclave(), 0.9, -2.5);
  put(createPrepTable(), 0, -0.6);
  put(createStockRack(), 1.95, -1.1, -Math.PI / 2);
  put(createLinenCart(COLOR.blue, 'CLEAN LINEN', 0xbbdefb), -1.55, 1.4, Math.PI / 2);
  put(createLinenCart(COLOR.white, 'SOILED LINEN', 0xd7ccc8), -1.55, 2.35, Math.PI / 2);
  put(createWasteBin(0xfdd835, 'CLINICAL', 'Medical waste bin (clinical)'), 1.75, 0.7, -Math.PI / 2);
  put(createWasteBin(0xc62828, 'ANATOMICAL', 'Medical waste bin (anatomical)'), 1.75, 1.55, -Math.PI / 2);
  put(createWasteBin(0x37474f, 'GENERAL', 'Medical waste bin (general)'), 1.75, 2.4, -Math.PI / 2);
  return placeRoom(zone, 'sterile');
}