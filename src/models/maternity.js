// Owner: Team leader. Annex room 1: Maternity and neonatal corner, 4.35 x 5.95 m.
// Objects: two neonatal incubators (wheeled base, transparent hood, access ports, monitor, warming lamp),
// a bassinet with a baby, a rocking armchair and a wall poster.
// Coordinates are ROOM-LOCAL: origin = middle of the floor, +Z towards the corridor door.
import * as THREE from 'three';
import { tag } from '../core/helpers.js';
import { placeRoom } from '../core/layoutExtras.js';
import {
  box, cylinder, part, rod, wheel, sphere, glow, glassBox, canvasTexture, paint, signBoard, solid,
} from '../core/builders.js';

const COLOR = {
  white: 0xf5f7f8,
  steel: 0xb0bec5,
  dark: 0x37474f,
  mattress: 0xbbdefb,
  skin: 0xffcc80,
  blanket: 0xf8bbd0,
  chair: 0xb39ddb,
};

function addBaby(group, x, y, z, blanket) {
  part(group, sphere(0.065, COLOR.skin, [x - 0.17, y + 0.04, z], [1, 1, 1]), 'baby-head');
  part(group, sphere(0.068, 0xffffff, [x - 0.17, y + 0.075, z], [1, 0.5, 1]), 'baby-cap');
  const body = part(group, cylinder(0.07, 0.3, blanket, [x + 0.03, y + 0.05, z], 12), 'baby-wrapped');
  body.rotation.z = Math.PI / 2;
}

// ---- Neonatal incubator -----------------------------------------------------------------------------------------------------
function createIncubator(withBaby) {
  const g = new THREE.Group();
  part(g, box([0.9, 0.62, 0.55], COLOR.white, [0, 0.4, 0]), 'cabinet');
  [0.28, 0.5].forEach((y, i) => {
    part(g, box([0.8, 0.18, 0.02], COLOR.steel, [0, y, 0.285]), `drawer-${i + 1}`);
    part(g, box([0.2, 0.025, 0.03], COLOR.dark, [0, y + 0.04, 0.3]), 'drawer-handle');
  });
  [[-0.38, -0.2], [0.38, -0.2], [-0.38, 0.2], [0.38, 0.2]].forEach(([x, z]) => part(g, wheel(0.05, 0.04, COLOR.dark, [x, 0.05, z]), 'caster'));
  part(g, box([0.95, 0.04, 0.62], COLOR.steel, [0, 0.73, 0]), 'platform');

  // Hood: translucent acrylic box with a white frame, a hinged top and two round access ports
  part(g, glassBox([0.86, 0.4, 0.52], [0, 0.95, 0], 0xcfeaff, 0.2), 'acrylic-hood');
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => part(g, box([0.03, 0.42, 0.03], COLOR.white, [sx * 0.43, 0.95, sz * 0.26]), 'hood-post')));
  [0.75, 1.15].forEach((y) => {
    part(g, box([0.9, 0.03, 0.03], COLOR.white, [0, y, 0.26]), 'hood-rail');
    part(g, box([0.9, 0.03, 0.03], COLOR.white, [0, y, -0.26]), 'hood-rail');
  });
  [-0.17, 0.17].forEach((x) => {
    part(g, solid(new THREE.TorusGeometry(0.055, 0.011, 8, 20), COLOR.white, [x, 0.95, 0.265]), 'access-port');
    part(g, cylinder(0.045, 0.006, 0x90a4ae, [x, 0.95, 0.262], 16), 'port-cover').rotation.x = Math.PI / 2;
  });
  part(g, box([0.78, 0.04, 0.46], COLOR.mattress, [0, 0.77, 0]), 'mattress');
  if (withBaby) {
    addBaby(g, 0.05, 0.8, 0, COLOR.blanket);
    part(g, box([0.34, 0.04, 0.2], 0xfff9c4, [0.12, 0.84, 0]), 'blanket');
  }

  // Monitor and warming lamp on a mast at the back
  part(g, rod([0.4, 0.75, -0.25], [0.4, 1.55, -0.25], 0.02, COLOR.steel), 'mast');
  const texture = canvasTexture(240, 150, (c, w, h) => {
    c.fillStyle = '#04141c';
    c.fillRect(0, 0, w, h);
    paint.text(c, '36.8 \u00b0C', 12, 30, { size: 34, color: '#ffd54f', align: 'left' });
    paint.text(c, 'HR 142', 12, 76, { size: 28, color: '#69f0ae', align: 'left' });
    paint.text(c, 'SpO2 97%', 12, 114, { size: 24, color: '#4fc3f7', align: 'left' });
  });
  const monitor = signBoard(0.3, 0.19, texture, { depth: 0.04, frame: COLOR.dark, glowLevel: 0.9 });
  monitor.position.set(0.4, 1.2, -0.22);
  monitor.rotation.y = 0;
  g.add(monitor);
  part(g, rod([-0.4, 0.75, -0.25], [-0.4, 1.5, -0.25], 0.015, COLOR.steel), 'lamp-mast');
  part(g, rod([-0.4, 1.5, -0.25], [-0.1, 1.5, 0.0], 0.015, COLOR.steel), 'lamp-arm');
  part(g, cylinder(0.1, 0.05, COLOR.white, [-0.1, 1.48, 0.0], 18), 'lamp-housing');
  part(g, glow(cylinder(0.08, 0.01, 0xffb74d, [-0.1, 1.45, 0.0], 18), 0xff9800, 1.6), 'warming-lamp');
  part(g, cylinder(0.035, 0.1, 0xe3f2fd, [-0.38, 0.8, -0.1], 10), 'humidifier');
  return tag(g, 'Neonatal incubator', 'Wheeled incubator with an acrylic hood, access ports, monitor and warming lamp', 'Team leader');
}

function createBassinet() {
  const g = new THREE.Group();
  [[-0.32, -0.2], [0.32, -0.2], [-0.32, 0.2], [0.32, 0.2]].forEach(([x, z]) => {
    part(g, rod([x, 0.08, z], [x, 0.7, z], 0.016, COLOR.steel), 'leg');
    part(g, wheel(0.04, 0.03, COLOR.dark, [x, 0.04, z]), 'caster');
  });
  part(g, box([0.7, 0.03, 0.45], COLOR.steel, [0, 0.3, 0]), 'lower-shelf');
  const tub = part(g, glassBox([0.7, 0.24, 0.42], [0, 0.82, 0], 0xb3e5fc, 0.45), 'tub');
  tub.renderOrder = 1;
  part(g, box([0.72, 0.03, 0.44], COLOR.white, [0, 0.69, 0]), 'tub-base');
  part(g, box([0.64, 0.05, 0.36], 0xfff9c4, [0, 0.725, 0]), 'mattress');
  addBaby(g, 0.04, 0.76, 0, 0xc5e1a5);
  part(g, box([0.14, 0.09, 0.01], COLOR.white, [-0.2, 0.9, 0.215]), 'name-card');
  return tag(g, 'Bassinet', 'Clear baby cot on a wheeled stand, with a sleeping baby', 'Team leader');
}

function createArmchair() {
  const g = new THREE.Group();
  part(g, box([0.62, 0.14, 0.58], COLOR.chair, [0, 0.42, 0]), 'seat');
  const back = part(g, box([0.62, 0.62, 0.12], COLOR.chair, [0, 0.8, -0.27]), 'backrest');
  back.rotation.x = -0.15;
  [-1, 1].forEach((s) => part(g, box([0.1, 0.22, 0.52], COLOR.chair, [s * 0.36, 0.58, 0]), 'armrest'));
  [[-0.27, -0.24], [0.27, -0.24], [-0.27, 0.24], [0.27, 0.24]].forEach(([x, z]) => part(g, box([0.05, 0.35, 0.05], COLOR.dark, [x, 0.175, z]), 'leg'));
  return tag(g, 'Maternity armchair', 'Upholstered armchair for feeding and rest', 'Team leader');
}

function createPoster() {
  const texture = canvasTexture(240, 330, (c, w, h) => {
    c.fillStyle = '#fce4ec';
    c.fillRect(0, 0, w, h);
    paint.text(c, 'WELCOME', w / 2, 44, { size: 38, color: '#ad1457' });
    paint.text(c, 'LITTLE ONE', w / 2, 88, { size: 38, color: '#ad1457' });
    c.fillStyle = '#f48fb1';
    c.beginPath();
    c.arc(w / 2, 190, 62, 0, Math.PI * 2);
    c.fill();
    paint.heart(c, w / 2, 190, 40, '#ffffff');
    paint.text(c, 'Skin-to-skin saves lives', w / 2, 290, { size: 20, color: '#6a1b4d', weight: 'normal', maxWidth: w - 20 });
  });
  const poster = signBoard(0.6, 0.82, texture, { depth: 0.02, frame: 0xffffff, glowLevel: 0.25 });
  return tag(poster, 'Maternity poster', 'Wall poster about skin-to-skin contact', 'Team leader');
}

export function buildMaternity() {
  const zone = new THREE.Group();
  zone.name = 'maternity-zone';
  const put = (object, x, y, z, rotationY = 0) => {
    object.position.set(x, y, z);
    object.rotation.y = rotationY;
    zone.add(object);
  };
  put(createIncubator(true), -0.95, 0, -1.9);
  put(createIncubator(false), 0.95, 0, -1.9);
  put(createBassinet(), 0, 0, 0.2);
  put(createArmchair(), -1.4, 0, 1.6, Math.PI / 6);
  put(createPoster(), -2.17, 1.55, 0.4, Math.PI / 2);
  return placeRoom(zone, 'maternity');
}