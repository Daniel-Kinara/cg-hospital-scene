// Partitions that give Emergency and the inpatient ward their own enclosed rooms.
// The north opening is kept aligned with the annex connection; the south openings
// lead into the public hospital circulation area.
import * as THREE from 'three';
import { box, material, tag } from '../core/helpers.js';
import { createCeilingFan } from '../models/wallCeiling.js';

const WALL = 0xf2efe8;
const FRAME = 0x455a64;
const GLASS = 0xb8dce8;
const H = 3.2;
const T = 0.15;

function slab(x0, x1, y0, y1, z0, z1, colour = WALL) {
  return box([x1 - x0, y1 - y0, z1 - z0], colour, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
}

function wallWithDoor(axis, fixed, start, end, centre, width, front = false) {
  const a = centre - width / 2;
  const b = centre + width / 2;
  const pieces = [];
  const along = (u0, u1, y0, y1) => axis === 'x'
    ? slab(u0, u1, y0, y1, fixed - T / 2, fixed + T / 2)
    : slab(fixed - T / 2, fixed + T / 2, y0, y1, u0, u1);
  pieces.push(along(start, a, 0, H), along(b, end, 0, H), along(a, b, 2.3, H));
  const jamb = (u) => axis === 'x'
    ? slab(u - 0.04, u + 0.04, 0, 2.34, fixed - T / 2 - 0.03, fixed + T / 2 + 0.03, FRAME)
    : slab(fixed - T / 2 - 0.03, fixed + T / 2 + 0.03, 0, 2.34, u - 0.04, u + 0.04, FRAME);
  pieces.push(jamb(a), jamb(b));
  pieces.push(axis === 'x'
    ? slab(a, b, 2.3, 2.38, fixed - T / 2 - 0.03, fixed + T / 2 + 0.03, FRAME)
    : slab(fixed - T / 2 - 0.03, fixed + T / 2 + 0.03, 2.3, 2.38, a, b, FRAME));
  if (front) {
    // High, clear vision panels make the enclosed clinical rooms easy to identify.
    pieces.push(axis === 'x'
      ? slab(start, end, 2.45, 2.85, fixed - 0.012, fixed + 0.012, GLASS)
      : slab(fixed - 0.012, fixed + 0.012, 2.45, 2.85, start, end, GLASS));
  }
  return pieces;
}

function createWardDoor() {
  const g = new THREE.Group();
  g.name = 'ward-door';
  g.position.set(5.0, 0, -1.59);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.22, 0.055), material(0x9fc9d2, { transparent: true, opacity: 0.68, roughness: 0.25 }));
  panel.name = 'ward-door-panel';
  panel.position.set(0, 1.11, 0);
  panel.userData.closedX = 0;
  panel.userData.openX = 1.18;
  panel.castShadow = true;
  g.add(panel);
  const track = box([2.1, 0.07, 0.26], FRAME, [0, 2.385, 0]);
  g.add(track);
  return tag(g, 'Inpatient ward sliding door', 'Automatic glass door; opens when approached and closes after the path clears', 'Team leader');
}

export function buildClinicalRooms() {
  const g = new THREE.Group();
  g.name = 'clinical-rooms-zone';
  // ER enclosure occupies the front right bay, with a public entrance and an
  // interior passage into the clinical circulation spine.
  g.add(...wallWithDoor('x', 6.0, 1.55, 6.85, 5.0, 1.8, true));
  g.add(...wallWithDoor('z', 1.55, 1.5, 6.0, 4.0, 1.4, false));
  g.add(slab(6.85 - T / 2, 6.85 + T / 2, 0, H, 1.5, 6.0));
  g.add(...wallWithDoor('x', 1.5, 1.55, 6.85, 5.0, 1.4, false));
  // Inpatient ward occupies the back right bay around the existing beds. Its
  // north door aligns with the annex corridor opening in the main building.
  g.add(...wallWithDoor('x', -1.5, 1.55, 6.85, 5.0, 1.6, true));
  g.add(slab(1.55 - T / 2, 1.55 + T / 2, 0, H, -6.0, -1.5));
  g.add(slab(6.85 - T / 2, 6.85 + T / 2, 0, H, -6.0, -1.5));
  g.add(...wallWithDoor('x', -6.0, 1.55, 6.85, 5.95, 1.4, false));
  g.add(createWardDoor());
  g.add(
    createCeilingFan('Emergency room ceiling fan', [4.2, 3.0, 3.8]),
    createCeilingFan('Inpatient ward ceiling fan', [4.2, 3.0, -3.8]),
  );
  return tag(g, 'Emergency and inpatient enclosures', 'Separate enclosed emergency and ward rooms with framed, glazed access doors', 'Team leader');
}
