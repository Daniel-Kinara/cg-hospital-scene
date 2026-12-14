// Owner: Team leader. Inpatient ward extras that complete the bed area of Member 6:
// overbed table, vital-signs monitor on a stand (live ECG trace), bed-head services panel.
// The monitor screen is named 'patient-monitor-screen'; animation/extrasAnimation.js redraws it.
import * as THREE from 'three';
import { tag } from '../core/helpers.js';
import { placeExtra } from '../core/layoutExtras.js';
import {
  box, cylinder, part, rod, wheel, canvasTexture, paint, screenPlane, signBoard, glow,
} from '../core/builders.js';

const COLOR = {
  steel: 0xb0bec5,
  steelDark: 0x78909c,
  dark: 0x37474f,
  black: 0x1c1f22,
  wood: 0xd7b98e,
  white: 0xf5f7f8,
};

// Overbed table: the post stands beside the bed, the top reaches over it.
// Origin = foot of the post; the top extends towards -X.
function createOverbedTable() {
  const g = new THREE.Group();
  for (const sz of [-1, 1]) {
    part(g, box([0.4, 0.035, 0.05], COLOR.steel, [-0.2, 0.07, sz * 0.2]), 'base-leg');
    for (const x of [-0.38, 0]) {
      part(g, wheel(0.035, 0.025, COLOR.black, [x, 0.035, sz * 0.2]), 'caster');
    }
  }
  part(g, box([0.05, 0.035, 0.45], COLOR.steel, [0, 0.07, 0]), 'base-cross');
  part(g, rod([0, 0.07, 0], [0, 0.82, 0], 0.02, COLOR.steelDark), 'post');
  part(g, box([0.3, 0.03, 0.06], COLOR.steelDark, [-0.1, 0.82, 0]), 'support-arm');
  part(g, box([0.9, 0.03, 0.42], COLOR.wood, [-0.4, 0.85, 0]), 'table-top');
  part(g, box([0.9, 0.02, 0.02], COLOR.steel, [-0.4, 0.875, 0.2]), 'front-lip');
  return tag(g, 'Overbed table', 'Height-adjustable table that reaches over the bed', 'Team leader');
}

// Monitor stand: five-leg base on casters, pole, monitor head (screen faces +Z)
function createPatientMonitor() {
  const g = new THREE.Group();
  for (let i = 0; i < 5; i += 1) {
    const arm = new THREE.Group();
    arm.rotation.y = (i * 2 * Math.PI) / 5;
    part(arm, box([0.04, 0.03, 0.3], COLOR.dark, [0, 0.07, 0.15]), 'leg');
    part(arm, wheel(0.035, 0.025, COLOR.black, [0, 0.035, 0.3]), 'caster');
    g.add(arm);
  }
  part(g, cylinder(0.05, 0.06, COLOR.dark, [0, 0.075, 0], 16), 'hub');
  part(g, rod([0, 0.07, 0], [0, 1.35, 0], 0.025, COLOR.steelDark), 'pole');
  part(g, box([0.3, 0.1, 0.2], COLOR.white, [0, 0.9, 0.1]), 'accessory-basket');
  part(g, box([0.5, 0.34, 0.14], COLOR.dark, [0, 1.52, 0.03]), 'monitor-case');
  part(g, box([0.08, 0.1, 0.1], COLOR.steelDark, [0, 1.38, 0.02]), 'mount');

  const texture = canvasTexture(320, 192, (c, w, h) => {
    c.fillStyle = '#000';
    c.fillRect(0, 0, w, h);
    paint.text(c, 'HR 72', 10, 18, { size: 22, color: '#4cff7a', align: 'left' });
    paint.text(c, 'SpO2 98%', 130, 18, { size: 22, color: '#4fc3f7', align: 'left' });
    paint.text(c, 'BP 120/80', 10, 48, { size: 20, color: '#ffe082', align: 'left' });
  });
  const screen = part(g, screenPlane(0.44, 0.26, texture, 0.95), 'patient-monitor-screen');
  screen.position.set(0, 1.52, 0.1015);
  screen.userData = { texture };
  return tag(g, 'Patient monitor', 'Vital-signs monitor on a wheeled stand with a live ECG trace', 'Team leader');
}

// Bed-head services panel on the wall: oxygen, medical air, vacuum, sockets, call button
function createBedHeadPanel() {
  const g = new THREE.Group();
  part(g, box([1.3, 0.3, 0.06], COLOR.white, [0, 0, 0.03]), 'panel');
  const outlets = [[-0.5, 0xffffff, 'oxygen'], [-0.35, 0xffd600, 'vacuum'], [-0.2, 0x90caf9, 'medical-air']];
  outlets.forEach(([x, color, name]) => {
    const outlet = part(g, cylinder(0.035, 0.03, color, [x, 0.04, 0.075], 16), `outlet-${name}`);
    outlet.rotation.x = Math.PI / 2;
  });
  for (const x of [0.1, 0.22, 0.34]) {
    part(g, box([0.08, 0.08, 0.02], COLOR.dark, [x, 0.04, 0.07]), 'socket');
  }
  const call = part(g, cylinder(0.035, 0.02, 0xd32f2f, [0.52, 0.0, 0.07], 16), 'call-button');
  call.rotation.x = Math.PI / 2;
  glow(call, 0xd32f2f, 0.4);
  const label = signBoard(0.5, 0.06, canvasTexture(256, 32, (c, w, h) => {
    c.fillStyle = '#263238';
    c.fillRect(0, 0, w, h);
    paint.text(c, 'O2    VAC    AIR', w / 2 - 70, h / 2, { size: 20, color: '#ffffff', maxWidth: w - 20 });
  }), { depth: 0.01, glowLevel: 0.2 });
  label.position.set(-0.35, -0.08, 0.06);
  g.add(label);
  return tag(g, 'Bed-head panel', 'Medical gas outlets (oxygen, vacuum, air), sockets and nurse-call button', 'Team leader');
}

export function buildWardExtras() {
  const zone = new THREE.Group();
  zone.name = 'ward-extras-zone';
  zone.add(
    placeExtra(createOverbedTable(), 'overbedTable'),
    placeExtra(createPatientMonitor(), 'patientMonitor'),
    placeExtra(createBedHeadPanel(), 'bedHeadPanel'),
  );
  return zone;
}