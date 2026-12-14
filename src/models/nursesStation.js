// Owner: Team leader. Zone 5 of the plan: Nurses' station (centre left of the room).
// An octagonal counter built from 7 rotated segments (the 8th side is left open for the staff),
// three monitors, a phone, a chart stack, two stools and a hanging sign.
import * as THREE from 'three';
import { tag } from '../core/helpers.js';
import { placeExtra } from '../core/layoutExtras.js';
import {
  box, cylinder, part, solid, canvasTexture, paint, signBoard, screenPlane, rod,
} from '../core/builders.js';

const COLOR = {
  panel: 0x5f8f8b,
  panelDark: 0x3e6663,
  top: 0xeceff1,
  shelf: 0xcfd8dc,
  plinth: 0x37474f,
  black: 0x1c1f22,
  stool: 0x455a64,
  chart: 0x1976d2,
  paper: 0xfafafa,
};

const APOTHEM = 1.0; // distance from the centre to the middle of each side

// One side of the octagon as a trapezoid prism (an extruded shape). Its end faces are cut on the
// 22.5 degree mitre line, so neighbouring sides meet exactly with no notches at the corners.
//   zIn / zOut = inner and outer face, measured from the middle of the side (+Z points outwards)
function slab(zIn, zOut, y0, height, color) {
  const t = Math.tan(Math.PI / 8);
  const halfIn = (APOTHEM + zIn) * t;
  const halfOut = (APOTHEM + zOut) * t;
  const shape = new THREE.Shape(); // drawn with y = -z, because rotateX(-90 deg) turns y into -z
  shape.moveTo(-halfIn, -zIn);
  shape.lineTo(halfIn, -zIn);
  shape.lineTo(halfOut, -zOut);
  shape.lineTo(-halfOut, -zOut);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
  geometry.rotateX(-Math.PI / 2); // the extrusion now points up (+Y)
  geometry.translate(0, y0, 0);
  return solid(geometry, color);
}

function createStation() {
  const g = new THREE.Group();

  // Seven sides of the octagon. Side k faces the direction angle = k * 45 degrees from +Z.
  for (let k = 0; k < 8; k += 1) {
    if (k === 4) continue; // the side facing -Z stays open: that is where the staff walk in
    const angle = (k * Math.PI) / 4;
    const side = new THREE.Group();
    side.name = `side-${k}`;
    side.position.set(Math.sin(angle) * APOTHEM, 0, Math.cos(angle) * APOTHEM);
    side.rotation.y = angle; // local +Z now points away from the centre
    part(side, slab(-0.25, 0.25, 0, 0.1, COLOR.plinth), 'plinth');
    part(side, slab(-0.21, 0.21, 0.1, 0.95, k % 2 ? COLOR.panelDark : COLOR.panel), 'front-panel');
    part(side, slab(-0.27, 0.35, 1.05, 0.05, COLOR.top), 'transaction-top');
    part(side, slab(-0.45, -0.1, 0.76, 0.04, COLOR.shelf), 'work-shelf');
    g.add(side);
  }

  // Monitors on the front, front-right and front-left sides; they face the staff (the centre)
  const screenTexture = canvasTexture(256, 160, (c, w, h) => {
    c.fillStyle = '#071a24';
    c.fillRect(0, 0, w, h);
    paint.text(c, 'PATIENT LIST', 12, 18, { size: 16, color: '#7fe3ff', align: 'left' });
    for (let i = 0; i < 6; i += 1) {
      c.fillStyle = i === 2 ? '#1565c0' : '#12303f';
      c.fillRect(10, 36 + i * 20, w - 20, 16);
      paint.text(c, `Bed ${i + 1}   Stable`, 16, 44 + i * 20, { size: 12, color: '#cfeaf5', weight: 'normal', align: 'left' });
    }
  });
  [0, 1, 7].forEach((k) => {
    const angle = (k * Math.PI) / 4;
    const radius = APOTHEM - 0.08;
    const monitor = new THREE.Group();
    monitor.name = 'station-monitor';
    monitor.position.set(Math.sin(angle) * radius, 1.1, Math.cos(angle) * radius);
    monitor.rotation.y = angle + Math.PI; // faces the centre
    part(monitor, box([0.14, 0.02, 0.1], COLOR.black, [0, 0.01, 0]), 'foot');
    part(monitor, box([0.04, 0.16, 0.03], COLOR.black, [0, 0.1, 0]), 'neck');
    part(monitor, box([0.46, 0.3, 0.03], COLOR.black, [0, 0.3, 0]), 'case');
    const screen = part(monitor, screenPlane(0.42, 0.26, screenTexture, 0.8), 'screen');
    screen.position.set(0, 0.3, 0.0165);
    g.add(monitor);
  });

  // Phone and a stack of charts on the work shelf
  const phone = new THREE.Group();
  phone.name = 'phone';
  const phoneAngle = (2 * Math.PI) / 4;
  phone.position.set(Math.sin(phoneAngle) * (APOTHEM - 0.3), 0.8, Math.cos(phoneAngle) * (APOTHEM - 0.3));
  phone.rotation.y = phoneAngle + Math.PI;
  part(phone, box([0.16, 0.04, 0.2], COLOR.black, [0, 0.02, 0]), 'phone-base');
  part(phone, box([0.05, 0.03, 0.18], COLOR.stool, [0, 0.055, 0]), 'handset');
  g.add(phone);

  const charts = new THREE.Group();
  charts.name = 'chart-stack';
  const chartAngle = (6 * Math.PI) / 4;
  charts.position.set(Math.sin(chartAngle) * (APOTHEM - 0.3), 0.8, Math.cos(chartAngle) * (APOTHEM - 0.3));
  charts.rotation.y = chartAngle + Math.PI;
  part(charts, box([0.24, 0.03, 0.32], COLOR.paper, [0, 0.015, 0]), 'papers');
  part(charts, box([0.25, 0.02, 0.33], COLOR.chart, [0, 0.04, 0]), 'clipboard');
  g.add(charts);

  // Two stools inside the ring
  [[0.25, 0.1], [-0.3, 0.35]].forEach(([x, z], i) => {
    const stool = new THREE.Group();
    stool.name = `stool-${i + 1}`;
    stool.position.set(x, 0, z);
    part(stool, cylinder(0.19, 0.07, COLOR.stool, [0, 0.62, 0], 20), 'seat');
    part(stool, cylinder(0.025, 0.5, COLOR.plinth, [0, 0.33, 0], 10), 'pole');
    part(stool, cylinder(0.21, 0.035, COLOR.plinth, [0, 0.0175, 0], 20), 'base');
    const footrest = part(stool, solid(new THREE.TorusGeometry(0.17, 0.012, 8, 24), COLOR.black, [0, 0.28, 0]), 'footrest');
    footrest.rotation.x = Math.PI / 2;
    g.add(stool);
  });

  return tag(g, "Nurses' station", 'Octagonal counter with three monitors, a phone, charts and two stools', 'Team leader');
}

function createStationSign() {
  const g = new THREE.Group();
  const texture = canvasTexture(768, 192, (c, w, h) => {
    c.fillStyle = '#0d47a1';
    c.fillRect(0, 0, w, h);
    paint.cross(c, 90, h / 2, 100, '#ffffff');
    paint.text(c, "NURSES' STATION", w / 2 + 70, h / 2, { size: 84, color: '#ffffff', maxWidth: w - 240 });
  });
  g.add(signBoard(1.7, 0.42, texture, { mount: 'centre', glowLevel: 0.35 }));
  for (const sx of [-1, 1]) {
    part(g, rod([sx * 0.7, 0.21, 0], [sx * 0.7, 0.7, 0], 0.008, COLOR.plinth, 6), 'hanger');
  }
  return tag(g, "Nurses' station sign", 'Double-sided ceiling-hung sign above the nurses station', 'Team leader');
}

export function buildNursesStation() {
  const zone = new THREE.Group();
  zone.name = 'nurses-station-zone';
  zone.add(
    placeExtra(createStation(), 'nursesStation'),
    placeExtra(createStationSign(), 'stationSign'),
  );
  return zone;
}