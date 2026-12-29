// Owner: Team leader. The north wing ("annex") and the doorways that connect it to the main building.
//
//   openMainBuildingWalls(world)  cuts a door into the back wall (to the corridor) and one into the
//                                 front wall (emergency entrance) of Member 2's room, WITHOUT editing
//                                 room.js: the wall piece is replaced by pieces around the opening and
//                                 stays in the same group, so "Hide front wall" still works.
//   buildAnnex()                  corridor + five rooms: floors, walls with doorways, ceilings, lights,
//                                 door signs, handrails, benches and exit signs.
//
// Plan (top view, +Z down the page):
//
//        x=-13      -8.5     -3.5          2.5      7         13
//   z=-14.5  +--------+--------+-----------+--------+----------+
//            |MATERN. |PHARMACY| OPERATING | STERILE|   LAB    |
//   z=-8.4   +--==----+--==----+----===----+--==--=-+--==------+   (== = door)
//            |             CORRIDOR (2.2 m)                    |
//   z=-6.15  +---------+  main building back wall  +-----------+
//                          (door to the corridor at x = 6)
import * as THREE from 'three';
import { tag } from '../core/helpers.js';
import { ANNEX, MAIN_DOORS } from '../core/layoutExtras.js';
import {
  box, part, rod, slab, wallRun, ceilingPlane, lightPanel, canvasTexture, paint, signBoard,
} from '../core/builders.js';

const COLOR = {
  wall: 0xf2efe8,
  floorCorridor: 0xdcd8cd,
  frame: 0x455a64,
  rail: 0xb0bec5,
  bench: 0x607d8b,
  seat: 0x90a4ae,
};
const H = ANNEX.height;
const T = ANNEX.wall;
const ROOM_KEYS = Object.keys(ANNEX.rooms);

// ---- Doorways in the main building ---------------------------------------------------------------
export function openMainBuildingWalls(world) {
  Object.values(MAIN_DOORS).forEach(({ wall, at, width, top }) => {
    const group = world.getObjectByName(wall);
    if (!group) return;
    const x0 = at - width / 2;
    const x1 = at + width / 2;
    const piece = group.children.find((mesh) => {
      if (!mesh.isMesh || !mesh.geometry.parameters) return false;
      const { width: w } = mesh.geometry.parameters;
      return mesh.position.x - w / 2 <= x0 + 1e-6 && mesh.position.x + w / 2 >= x1 - 1e-6;
    });
    if (!piece) return;
    const { width: w, height: h, depth: d } = piece.geometry.parameters;
    const px0 = piece.position.x - w / 2;
    const px1 = piece.position.x + w / 2;
    const z0 = piece.position.z - d / 2;
    const z1 = piece.position.z + d / 2;
    const colour = piece.material.color.getHex();
    group.remove(piece);
    group.add(
      slab(px0, x0, 0, h, z0, z1, colour), // wall on one side of the doorway
      slab(x1, px1, 0, h, z0, z1, colour), // wall on the other side
      slab(x0, x1, top, h, z0, z1, colour), // header above
      // door frame: two jambs and a head, slightly deeper than the wall
      slab(x0 - 0.05, x0, 0, top + 0.05, z0 - 0.02, z1 + 0.02, COLOR.frame),
      slab(x1, x1 + 0.05, 0, top + 0.05, z0 - 0.02, z1 + 0.02, COLOR.frame),
      slab(x0 - 0.05, x1 + 0.05, top, top + 0.05, z0 - 0.02, z1 + 0.02, COLOR.frame),
    );
  });
}

// ---- The annex ---------------------------------------------------------------------------------------
function buildFloors() {
  const g = new THREE.Group();
  const zS = -6.15;
  const zD = ANNEX.zDivider;
  g.add(slab(-13.075, 13.075, -0.1, 0, zD, zS, COLOR.floorCorridor)); // corridor
  ROOM_KEYS.forEach((key) => {
    const { x0, x1, colour } = ANNEX.rooms[key];
    const floor = slab(x0, x1, -0.1, 0, ANNEX.zNorth - T / 2, zD, colour);
    floor.name = `floor-${key}`;
    g.add(floor);
  });
  g.add(slab(5.3, 6.7, -0.1, 0, -6.15, -6.0, COLOR.floorCorridor)); // threshold under the door to the main building
  return tag(g, 'Annex floors', 'Floor slabs of the corridor and the five rooms, one colour per department', 'Team leader');
}

function buildWalls() {
  const g = new THREE.Group();
  const opts = { height: H, thickness: T, color: COLOR.wall };
  const doors = ROOM_KEYS.map((k) => ({ at: ANNEX.rooms[k].doorAt, width: ANNEX.rooms[k].doorWidth, top: 2.3 }));

  // Corridor side walls and the two end walls (full depth of the wing)
  g.add(wallRun('x', ANNEX.zCorridorWall, -13, -7.15, [], opts));
  g.add(wallRun('x', ANNEX.zCorridorWall, 7.15, 13, [], opts));
  g.add(wallRun('z', -13, ANNEX.zCorridorWall, ANNEX.zNorth, [], opts));
  g.add(wallRun('z', 13, ANNEX.zCorridorWall, ANNEX.zNorth, [], opts));
  // Wall between corridor and rooms, with the five doorways
  g.add(wallRun('x', ANNEX.zDivider, -13, 13, doors, opts));
  // North outer wall
  g.add(wallRun('x', ANNEX.zNorth, -13, 13, [], opts));
  // Walls between the rooms. The theatre/sterile wall gets a 1 m pass-through door.
  ANNEX.xLines.slice(1, -1).forEach((x) => {
    const openings = x === 2.5 ? [{ at: -11.5, width: 1.0, top: 2.1 }] : [];
    g.add(wallRun('z', x, ANNEX.zDivider, ANNEX.zNorth, openings, opts));
  });

  // Door frames (dark) around each doorway, on the corridor side
  doors.forEach(({ at, width }) => {
    part(g, slab(at - width / 2 - 0.05, at - width / 2, 0, 2.35, ANNEX.zDivider - 0.09, ANNEX.zDivider + 0.09, COLOR.frame), 'door-jamb');
    part(g, slab(at + width / 2, at + width / 2 + 0.05, 0, 2.35, ANNEX.zDivider - 0.09, ANNEX.zDivider + 0.09, COLOR.frame), 'door-jamb');
    part(g, slab(at - width / 2 - 0.05, at + width / 2 + 0.05, 2.3, 2.35, ANNEX.zDivider - 0.09, ANNEX.zDivider + 0.09, COLOR.frame), 'door-head');
  });
  return tag(g, 'Annex walls', 'Walls of the corridor and rooms, built from boxes around each doorway', 'Team leader');
}

function buildCeilings() {
  const g = new THREE.Group();
  const zS = -6.15;
  g.add(ceilingPlane(-13, 13, ANNEX.zDivider, zS));
  ROOM_KEYS.forEach((key) => {
    const { x0, x1 } = ANNEX.rooms[key];
    g.add(ceilingPlane(x0, x1, ANNEX.zNorth, ANNEX.zDivider));
    const cx = (x0 + x1) / 2;
    g.add(lightPanel(cx - 0.9, ANNEX.roomCentreZ - 1.3), lightPanel(cx + 0.9, ANNEX.roomCentreZ + 1.3));
  });
  [-10.5, -6, -1.5, 3, 7.5, 11].forEach((x) => g.add(lightPanel(x, -7.24, 1.2, 0.35)));
  return tag(g, 'Annex ceilings', 'Ceiling planes (face down) and glowing light panels', 'Team leader');
}

function buildDoorSigns() {
  const g = new THREE.Group();
  ROOM_KEYS.forEach((key) => {
    const { doorAt, doorWidth, label, sign } = ANNEX.rooms[key];
    const texture = canvasTexture(512, 128, (c, w, h) => {
      c.fillStyle = sign;
      c.fillRect(0, 0, w, h);
      paint.text(c, label, w / 2, h / 2, { size: 64, color: '#ffffff', maxWidth: w - 30 });
    });
    const width = Math.max(1.5, doorWidth + 0.3);
    const board = signBoard(width, width / 4, texture, { depth: 0.03, glowLevel: 0.35 });
    board.position.set(doorAt, 2.7, ANNEX.zDivider + T / 2 + 0.001);
    board.name = `door-sign-${key}`;
    g.add(board);
  });
  return tag(g, 'Door signs', 'Department names above the five doors', 'Team leader');
}

// Handrails between the doors, two benches and two green exit signs
function buildCorridorFittings() {
  const g = new THREE.Group();
  const doorEdges = ROOM_KEYS.map((k) => [ANNEX.rooms[k].doorAt - ANNEX.rooms[k].doorWidth / 2 - 0.1, ANNEX.rooms[k].doorAt + ANNEX.rooms[k].doorWidth / 2 + 0.1]);
  let start = -12.9;
  [...doorEdges, [12.95, 13]].forEach(([a, b]) => {
    if (a - start > 0.3) {
      part(g, rod([start, 0.9, ANNEX.zDivider + 0.14], [a, 0.9, ANNEX.zDivider + 0.14], 0.025, COLOR.rail), 'handrail');
      [start + 0.1, a - 0.1].forEach((x) => part(g, box([0.03, 0.03, 0.07], COLOR.rail, [x, 0.9, ANNEX.zDivider + 0.1]), 'bracket'));
    }
    start = b;
  });

  [-10, 9.5].forEach((x) => {
    const bench = new THREE.Group();
    bench.name = 'bench';
    bench.position.set(x, 0, -6.45);
    bench.rotation.y = Math.PI; // faces north, away from the south wall
    part(bench, box([1.6, 0.06, 0.4], COLOR.seat, [0, 0.45, 0]), 'seat');
    part(bench, box([1.6, 0.4, 0.05], COLOR.seat, [0, 0.68, -0.18]), 'back');
    [-0.7, 0.7].forEach((lx) => part(bench, box([0.06, 0.45, 0.36], COLOR.bench, [lx, 0.225, 0]), 'leg'));
    g.add(bench);
  });

  const exitTexture = canvasTexture(256, 96, (c, w, h) => {
    c.fillStyle = '#1b5e20';
    c.fillRect(0, 0, w, h);
    paint.text(c, 'EXIT', w / 2 + 14, h / 2, { size: 64, color: '#ffffff' });
  });
  [[-12.9, Math.PI / 2], [12.9, -Math.PI / 2]].forEach(([x, rotationY]) => {
    const sign = signBoard(0.6, 0.22, exitTexture, { depth: 0.03, glowLevel: 1 });
    sign.position.set(x, 2.55, -7.3);
    sign.rotation.y = rotationY;
    sign.name = 'exit-sign';
    g.add(sign);
  });
  return tag(g, 'Corridor fittings', 'Handrails, two benches and exit signs along the corridor', 'Team leader');
}

export function buildAnnex() {
  const zone = new THREE.Group();
  zone.name = 'annex-zone';
  zone.add(buildFloors(), buildWalls(), buildCeilings(), buildDoorSigns(), buildCorridorFittings());
  return zone;
}