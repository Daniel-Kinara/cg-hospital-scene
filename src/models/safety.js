// Owner: Team leader. Infection control and safety equipment found in every hospital.
// Objects: 3 hand-sanitiser dispensers, 2 biohazard bins, sharps container, fire extinguisher,
// fire alarm call point, AED (defibrillator) cabinet.
// Wall items: the origin is on the wall and local +Z points into the room (see layoutExtras.js).
import * as THREE from 'three';
import { tag } from '../core/helpers.js';
import { placeExtra } from '../core/layoutExtras.js';
import {
  box, cylinder, part, rod, sphere, canvasTexture, paint, signBoard, glow,
} from '../core/builders.js';

const COLOR = {
  white: 0xf5f7f8,
  blue: 0x29b6f6,
  red: 0xc62828,
  redDark: 0x8e1b1b,
  yellow: 0xffd600,
  black: 0x1c1f22,
  steel: 0x90a4ae,
  dark: 0x37474f,
  green: 0x2e7d32,
};

function createSanitizer(name) {
  const g = new THREE.Group();
  part(g, box([0.1, 0.28, 0.02], COLOR.white, [0, 0, 0.01]), 'back-plate');
  part(g, box([0.09, 0.2, 0.06], COLOR.white, [0, 0.01, 0.05]), 'body');
  part(g, box([0.03, 0.14, 0.005], COLOR.blue, [0, 0.02, 0.083]), 'bottle-window');
  part(g, box([0.025, 0.1, 0.07], COLOR.steel, [0, -0.06, 0.1]), 'lever');
  part(g, box([0.05, 0.015, 0.05], COLOR.dark, [0, -0.15, 0.06]), 'drip-tray');
  return tag(g, name, 'Wall-mounted alcohol hand-rub dispenser', 'Team leader');
}

function createBioBin(name) {
  const g = new THREE.Group();
  part(g, box([0.42, 0.62, 0.36], COLOR.red, [0, 0.31, 0]), 'body');
  part(g, box([0.44, 0.06, 0.38], COLOR.redDark, [0, 0.65, 0]), 'lid');
  part(g, box([0.14, 0.02, 0.1], COLOR.black, [0, 0.685, 0.12]), 'lid-handle');
  part(g, box([0.14, 0.02, 0.1], COLOR.dark, [0, 0.03, 0.22]), 'foot-pedal');
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 0.26),
    new THREE.MeshStandardMaterial({
      map: canvasTexture(128, 128, (c, w, h) => {
        c.fillStyle = '#ffd600';
        c.fillRect(0, 0, w, h);
        paint.biohazard(c, w / 2, h / 2, w * 0.4);
      }),
      roughness: 0.6,
    }),
  );
  label.position.set(0, 0.34, 0.181);
  part(g, label, 'biohazard-label');
  return tag(g, name, 'Red foot-pedal bin for infectious waste with a biohazard label', 'Team leader');
}

function createSharps() {
  const g = new THREE.Group();
  part(g, box([0.2, 0.28, 0.1], COLOR.red, [0, 0, 0.05]), 'body');
  part(g, box([0.22, 0.06, 0.12], COLOR.yellow, [0, 0.16, 0.06]), 'lid');
  part(g, box([0.1, 0.012, 0.02], COLOR.black, [0, 0.0, 0.101]), 'slot');
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.12, 0.12),
    new THREE.MeshStandardMaterial({
      map: canvasTexture(64, 64, (c, w, h) => {
        c.fillStyle = '#ffd600';
        c.fillRect(0, 0, w, h);
        paint.biohazard(c, w / 2, h / 2, w * 0.4);
      }),
    }),
  );
  label.position.set(0, -0.07, 0.1012);
  part(g, label, 'label');
  return tag(g, 'Sharps container', 'Wall-mounted needle and blade disposal box', 'Team leader');
}

function createExtinguisher() {
  const g = new THREE.Group();
  part(g, box([0.14, 0.04, 0.02], COLOR.dark, [0, 0.8, 0.01]), 'bracket');
  part(g, box([0.14, 0.04, 0.02], COLOR.dark, [0, 0.45, 0.01]), 'bracket');
  part(g, cylinder(0.07, 0.45, COLOR.red, [0, 0.58, 0.09], 20), 'cylinder');
  part(g, sphere(0.07, COLOR.red, [0, 0.805, 0.09], [1, 0.45, 1]), 'shoulder');
  part(g, cylinder(0.028, 0.07, COLOR.black, [0, 0.86, 0.09], 10), 'neck');
  part(g, box([0.12, 0.03, 0.04], COLOR.black, [0.02, 0.9, 0.09]), 'lever');
  part(g, rod([0.05, 0.86, 0.1], [0.13, 0.6, 0.12], 0.01, COLOR.black, 6), 'hose');
  const sign = signBoard(0.3, 0.3, canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = '#c62828';
    c.fillRect(0, 0, w, h);
    paint.text(c, 'FIRE', w / 2, h * 0.38, { size: 44, color: '#ffffff' });
    paint.text(c, 'EXTING.', w / 2, h * 0.68, { size: 28, color: '#ffffff', maxWidth: w - 16 });
  }), { depth: 0.02, glowLevel: 0.3 });
  sign.position.y = 1.7;
  sign.name = 'fire-sign';
  g.add(sign);
  return tag(g, 'Fire extinguisher', 'Wall-mounted extinguisher on brackets with a sign above', 'Team leader');
}

function createAlarmPoint() {
  const g = new THREE.Group();
  part(g, box([0.1, 0.1, 0.03], COLOR.red, [0, 0, 0.015]), 'housing');
  part(g, box([0.06, 0.06, 0.006], COLOR.white, [0, 0, 0.033]), 'glass-plate');
  part(g, glow(box([0.03, 0.01, 0.006], COLOR.red, [0, 0.0, 0.038]), COLOR.red, 0.4), 'label');
  return tag(g, 'Fire alarm call point', 'Break-glass fire alarm button', 'Team leader');
}

function createAedCabinet() {
  const texture = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#1b5e20';
    c.fillRect(0, 0, w, h);
    paint.heart(c, w / 2, h * 0.42, 86, '#ffffff');
    paint.bolt(c, w / 2, h * 0.4, 96, '#1b5e20');
    paint.text(c, 'AED', w / 2, h * 0.86, { size: 62, color: '#ffffff' });
  });
  const g = signBoard(0.32, 0.32, texture, { depth: 0.12, frame: COLOR.green, glowLevel: 0.45 });
  return tag(g, 'AED cabinet', 'Wall cabinet for the automated external defibrillator', 'Team leader');
}

export function buildSafety() {
  const zone = new THREE.Group();
  zone.name = 'safety-zone';
  zone.add(
    placeExtra(createSanitizer('Sanitizer (entrance)'), 'sanitizerDoor'),
    placeExtra(createSanitizer('Sanitizer (ward)'), 'sanitizerWard'),
    placeExtra(createSanitizer('Sanitizer (waiting area)'), 'sanitizerLobby'),
    placeExtra(createBioBin('Biohazard bin (emergency)'), 'bioBinEmergency'),
    placeExtra(createBioBin('Biohazard bin (ward)'), 'bioBinWard'),
    placeExtra(createSharps(), 'sharps'),
    placeExtra(createExtinguisher(), 'extinguisher'),
    placeExtra(createAlarmPoint(), 'alarmPoint'),
    placeExtra(createAedCabinet(), 'aedCabinet'),
  );
  return zone;
}