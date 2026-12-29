// Owner: Team leader. The grounds around the hospital: lawn, forecourt, ambulance lane, road with a dashed
// centre line, trees, street lamps, bollards and the entrance name sign.
// Ground level is 0.13 m below the floor of the building, which is why the emergency entrance has a ramp.
import * as THREE from 'three';
import { tag } from '../core/helpers.js';
import {
  box, cylinder, part, rod, sphere, glow, slab, canvasTexture, paint, signBoard, Bulk,
} from '../core/builders.js';

const COLOR = { lawn: 0x5f8f4e, forecourt: 0xbdb9ae, asphalt: 0x3b3f44, road: 0x2f3338, trunk: 0x6d4c41 };
export const GROUND_TOP = -0.13;

function createGround() {
  const g = new THREE.Group();
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ color: COLOR.lawn, roughness: 1 }));
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(0, -0.25, 0);
  lawn.receiveShadow = true;
  part(g, lawn, 'lawn');
  part(g, slab(-17, 17, -0.25, GROUND_TOP, 6.15, 14.15, COLOR.forecourt), 'forecourt');
  part(g, slab(6.3, 10.1, -0.25, GROUND_TOP + 0.012, 6.15, 14.15, COLOR.asphalt), 'ambulance-lane');
  part(g, slab(-45, 45, -0.25, GROUND_TOP, 17.5, 23.5, COLOR.road), 'road');
  part(g, slab(-17, 17, -0.25, GROUND_TOP + 0.04, 14.15, 14.35, 0x9e9a90), 'kerb');

  // Road marking: dashed centre line, plus a painted "AMBULANCE ONLY" on the lane
  const dashes = new Bulk();
  for (let x = -42; x < 42; x += 3) dashes.box([1.6, 0.004, 0.14], 0xf5f5f5, [x, GROUND_TOP + 0.003, 20.5]);
  [[6.3, 6.15], [10.1, 6.15]].forEach(([x, z]) => dashes.box([0.12, 0.004, 8.0], 0xf5f5f5, [x, GROUND_TOP + 0.017, z + 4.0]));
  g.add(dashes.build('road-markings'));
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 1.0),
    new THREE.MeshStandardMaterial({
      map: canvasTexture(512, 150, (c, w, h) => {
        c.fillStyle = 'rgba(0,0,0,0)';
        c.clearRect(0, 0, w, h);
        paint.text(c, 'AMBULANCE ONLY', w / 2, h / 2, { size: 74, color: '#fdd835', maxWidth: w - 20 });
      }),
      transparent: true,
      roughness: 0.9,
    }),
  );
  label.rotation.x = -Math.PI / 2; // lies on the ground; its top edge points to -Z
  label.position.set(8.2, GROUND_TOP + 0.02, 13.2);
  part(g, label, 'ambulance-only-text');
  return tag(g, 'Grounds', 'Lawn, forecourt, ambulance lane and road with markings', 'Team leader');
}

function tree(x, z, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, -0.25, z);
  g.scale.setScalar(scale);
  part(g, cylinder(0.14, 1.7, COLOR.trunk, [0, 0.85, 0], 8), 'trunk');
  [[0, 2.3, 0, 1.0], [0.5, 2.0, 0.2, 0.7], [-0.45, 2.05, -0.2, 0.75]].forEach(([dx, y, dz, r], i) => {
    part(g, sphere(r, i % 2 ? 0x4e8f44 : 0x3f7d3a, [dx, y, dz], [1, 0.9, 1]), 'foliage');
  });
  return g;
}

function createTrees() {
  const g = new THREE.Group();
  [[-13, 15.8, 1.1], [-5.5, 15.6, 0.9], [13.5, 15.8, 1.1], [-17.5, 8, 1.2], [18, 5, 1.0], [-19, -8, 1.2], [19.5, -10, 1.1]].forEach(([x, z, s]) => g.add(tree(x, z, s)));
  return tag(g, 'Trees', 'Trees made from a cylinder trunk and squashed spheres', 'Team leader');
}

function streetLamp(x, z) {
  const g = new THREE.Group();
  g.position.set(x, GROUND_TOP, z);
  part(g, cylinder(0.12, 0.12, 0x37474f, [0, 0.06, 0], 12), 'base');
  part(g, cylinder(0.05, 4.6, 0x455a64, [0, 2.4, 0], 10), 'pole');
  part(g, rod([0, 4.6, 0], [0.9, 4.75, 0], 0.035, 0x455a64), 'arm');
  part(g, glow(box([0.5, 0.08, 0.22], 0xfff3c4, [0.95, 4.72, 0]), 0xfff3c4, 1.6), 'lamp-head');
  return g;
}

function createStreetLamps() {
  const g = new THREE.Group();
  [[-6, 12.5], [-13, 12.5], [11.5, 12.5], [15, 12.5], [-8.5, -16.3]].forEach(([x, z]) => g.add(streetLamp(x, z)));
  return tag(g, 'Street lamps', 'Lamp posts around the forecourt', 'Team leader');
}

function createBollards() {
  const g = new THREE.Group();
  const stripes = canvasTexture(32, 64, (c, w, h) => {
    c.fillStyle = '#212121';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#fdd835';
    c.fillRect(0, 10, w, 14);
    c.fillRect(0, 38, w, 14);
  });
  for (let x = -15; x <= 15; x += 2.5) {
    if (x > 1.5 && x < 10.5) continue; // leave the ambulance lane and the entrance open
    const bollard = cylinder(0.09, 0.8, 0xffffff, [x, GROUND_TOP + 0.4, 13.7], 10);
    bollard.material.map = stripes;
    bollard.name = 'bollard';
    g.add(bollard);
  }
  return tag(g, 'Bollards', 'Striped bollards along the edge of the forecourt', 'Team leader');
}

function createSiteSign() {
  const g = new THREE.Group();
  g.position.set(-10.5, GROUND_TOP, 13.2);
  const texture = canvasTexture(768, 288, (c, w, h) => {
    c.fillStyle = '#0d47a1';
    c.fillRect(0, 0, w, h);
    paint.cross(c, 110, h / 2, 130, '#ffffff');
    paint.text(c, 'GENERAL', w / 2 + 90, 90, { size: 90, color: '#ffffff' });
    paint.text(c, 'HOSPITAL', w / 2 + 90, 180, { size: 90, color: '#ffffff' });
    paint.text(c, 'Emergency 24 hours', w / 2 + 90, 245, { size: 36, color: '#bbdefb', weight: 'normal', maxWidth: w - 230 });
  });
  [-1.5, 1.5].forEach((x) => part(g, box([0.14, 2.2, 0.14], 0x455a64, [x, 1.1, 0]), 'post'));
  const board = signBoard(3.6, 1.35, texture, { depth: 0.1, glowLevel: 0.3 });
  board.position.set(0, 1.55, 0.05);
  g.add(board);
  return tag(g, 'Entrance sign', 'Free-standing hospital name sign near the road', 'Team leader');
}

export function buildSite() {
  const zone = new THREE.Group();
  zone.name = 'grounds-zone';
  zone.add(createGround(), createTrees(), createStreetLamps(), createBollards(), createSiteSign());
  return zone;
}