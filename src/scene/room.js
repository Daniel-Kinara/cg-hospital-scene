// Owner: Member 2, Scene architect
// Builds the room shell: floor, four walls (with a doorway and window openings),
// window glass and ceiling.
//
// Units: 1 = 1 metre. The origin is the centre of the floor.
// The INNER faces of the walls sit exactly on the floor edges (x = +-7, z = +-6),
// so the wall boxes are centred half a wall-thickness outside the room.
import * as THREE from 'three';
import { box, material, tag } from '../core/helpers.js';
import { addButton } from '../ui/dom.js';
import { ROOM, WINDOWS, DOOR } from '../core/layout.js';

const WALL_COLOUR = 0xf2efe8;

const halfW = ROOM.width / 2; // 7
const halfD = ROOM.depth / 2; // 6
const t = ROOM.wallThickness; // 0.15

// A box described by its bounds instead of its centre and size.
// It makes wall pieces easy to reason about: "from x0 to x1, from y0 to y1, from z0 to z1".
function slab(x0, x1, y0, y1, z0, z1, colour = WALL_COLOUR) {
  return box(
    [x1 - x0, y1 - y0, z1 - z0],
    colour,
    [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2],
  );
}

// Back wall: one solid piece. It is longer than the room so the corners are filled.
function buildBackWall() {
  const wall = new THREE.Group();
  tag(wall, 'wall-back', 'Back wall, solid, 14.3 m x 3.2 m', 'Member 2');
  wall.add(slab(-halfW - t, halfW + t, 0, ROOM.height, -halfD - t, -halfD));
  return wall;
}

// Left wall: one solid piece.
function buildLeftWall() {
  const wall = new THREE.Group();
  tag(wall, 'wall-left', 'Left wall, solid, 12 m x 3.2 m', 'Member 2');
  wall.add(slab(-halfW - t, -halfW, 0, ROOM.height, -halfD, halfD));
  return wall;
}

// Front wall: a box cannot have a hole, so build it from three pieces around the doorway:
// left of the door, right of the door, and a header above the door.
function buildFrontWall() {
  const wall = new THREE.Group();
  tag(wall, 'wall-front', 'Front wall with a 1.8 m x 2.3 m doorway', 'Member 2');
  const z0 = halfD;
  const z1 = halfD + t;
  const d = DOOR.width / 2;
  wall.add(
    slab(-halfW - t, -d, 0, ROOM.height, z0, z1), // left of the door
    slab(d, halfW + t, 0, ROOM.height, z0, z1), // right of the door
    slab(-d, d, DOOR.height, ROOM.height, z0, z1), // header above the door
  );
  return wall;
}

// Right wall: cut one opening for every entry in WINDOWS (core/layout.js).
// Walk along the wall from z = -6 to z = +6 and build:
//   - a full-height pillar for every gap between windows,
//   - a piece below each window (sill) and a piece above it (lintel).
function buildRightWall() {
  const wall = new THREE.Group();
  tag(wall, 'wall-right', 'Right wall with two window openings', 'Member 2');
  const x0 = halfW;
  const x1 = halfW + t;

  const openings = WINDOWS.filter((w) => w.wall === 'right')
    .map((w) => ({
      zStart: w.centre[2] - w.width / 2,
      zEnd: w.centre[2] + w.width / 2,
      yStart: w.centre[1] - w.height / 2,
      yEnd: w.centre[1] + w.height / 2,
    }))
    .sort((a, b) => a.zStart - b.zStart);

  let z = -halfD; // how far along the wall we have built
  for (const o of openings) {
    if (o.zStart > z) wall.add(slab(x0, x1, 0, ROOM.height, z, o.zStart)); // pillar
    wall.add(
      slab(x0, x1, 0, o.yStart, o.zStart, o.zEnd), // below the window
      slab(x0, x1, o.yEnd, ROOM.height, o.zStart, o.zEnd), // above the window
    );
    z = o.zEnd;
  }
  if (z < halfD) wall.add(slab(x0, x1, 0, ROOM.height, z, halfD)); // last pillar
  return wall;
}

// Glass: a thin transparent plane in each opening.
function buildWindows() {
  const windows = new THREE.Group();
  windows.name = 'windows';
  const glass = material(0x9fd3ff, {
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
    roughness: 0.05,
  });
  WINDOWS.forEach((w, i) => {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w.width, w.height), glass);
    tag(pane, `window-glass-${i + 1}`, 'Window glass, transparent plane', 'Member 2');
    pane.rotation.y = Math.PI / 2; // the plane is built facing +Z; turn it to sit in the right wall
    pane.position.set(halfW + t / 2, w.centre[1], w.centre[2]);
    windows.add(pane);
  });
  return windows;
}

// Ceiling: a plane at the top of the walls. Planes are visible from one side only
// (back-face culling), so it is turned to face DOWN: you see it from inside the room,
// and it disappears when the camera looks from above.
function buildCeiling() {
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM.width, ROOM.depth),
    material(0xffffff),
  );
  tag(ceiling, 'ceiling', 'Ceiling plane at 3.2 m, faces down', 'Member 2');
  ceiling.rotation.x = Math.PI / 2; // normal turns from +Z to -Y (pointing down)
  ceiling.position.y = ROOM.height;
  ceiling.receiveShadow = true;
  return ceiling;
}

// Hierarchy: room > floor / walls > wall pieces, windows > glass, ceiling
export function buildRoom() {
  const room = new THREE.Group();
  room.name = 'room';

  // Floor: keep the name 'floor' so the lighting member can put a texture on it.
  const floor = box([ROOM.width, 0.1, ROOM.depth], 0xd9d4c7, [0, -0.05, 0]);
  tag(floor, 'floor', 'Floor slab, 14 m x 12 m', 'Member 2'); // keeps the name 'floor' for the texture hook

  const walls = new THREE.Group();
  walls.name = 'walls';
  const frontWall = buildFrontWall();
  walls.add(buildBackWall(), buildLeftWall(), frontWall, buildRightWall());

  // Lets the camera look into the room from the front during the demo
  addButton('panel-camera', 'Hide front wall', (event) => {
    frontWall.visible = !frontWall.visible;
    event.target.textContent = frontWall.visible ? 'Hide front wall' : 'Show front wall';
  });

  room.add(
    floor,
    new THREE.GridHelper(ROOM.depth, ROOM.depth), // grid: 1 square = 1 m
    walls,
    buildWindows(),
    buildCeiling(),
  );
  return room;
}