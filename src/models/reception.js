// Owner:Peris - Member 5, Modeller A (reception)
// Every object below follows the team rules:
//   - origin at the base of the object (floor level, centred on its footprint)
//   - the front faces +Z
//   - sizes in metres
//   - built only from primitives (boxes and cylinders) in a THREE.Group
//   - tag() makes it clickable, place() puts it where core/layout.js says
// The monitor's screen mesh is named 'monitor-screen' (Member 12 makes it blink).

import * as THREE from 'three';
import { box , cylinder , tag , place } from '../core/helpers.js';

// One palette for the whole zone, so the objects look like they belong together
const COLOR = {
  counter: 0x5f7d8c,   // blue-grey counter body
  counterTop: 0xeceff1,
  panel: 0x78909c,
  dark: 0x37474f,      // frames, legs, plastic
  black: 0x1c1f22,
  seat: 0x26a69a,      // hospital teal for the waiting seats
  staffSeat: 0x455a64,
  wood: 0xa1887f,
  woodDark: 0x6d4c41,
};

// Adds a named mesh to a group and returns it (names show up when debugging)
function part(group, mesh, name) {
  mesh.name = name;
  group.add(mesh);
  return mesh;
}

// Reception desk: 2.2 m wide, 0.7 m deep, counter top at exactly 1.1 m
// (the layout puts the computer at y = 1.1, so the top surface must be 1.1)

function createDesk() {
  const g = new THREE.Group();
  part(g, box([2.0, 0.08, 0.45], COLOR.dark, [0, 0.04, -0.05]), 'plinth');            // recessed base
  part(g, box([2.1, 0.96, 0.5], COLOR.counter, [0, 0.56, -0.05]), 'body');             // main cabinet, y 0.08 to 1.04
  for (const x of [-0.7, 0, 0.7]) {
    part(g, box([0.6, 0.6, 0.02], COLOR.panel, [x, 0.58, 0.21]), `front-panel-${x}`); // decorative front panels
  }
  part(g, box([2.2, 0.06, 0.7], COLOR.counterTop, [0, 1.07, 0]), 'top');              // top slab, surface at y = 1.10
  part(g, box([2.2, 0.12, 0.04], COLOR.counterTop, [0, 1.16, 0.31]), 'ledge');         // raised visitor-side ledge
  return place(tag(g, 'Reception desk',
    'Counter built from 7 boxes: plinth, body, three front panels, top slab and a raised ledge. Top surface at 1.1 m.',
    'Member 5'), 'receptionDesk');
}

// Computer: its origin is on the desk top (the layout sets y = 1.1)

function createComputer() {
  const g = new THREE.Group();
  part(g, cylinder(0.1, 0.02, COLOR.black, [0, 0.01, 0], 24), 'stand-base');
  part(g, box([0.04, 0.18, 0.03], COLOR.black, [0, 0.11, -0.02]), 'stand-neck');
  part(g, box([0.5, 0.3, 0.03], COLOR.black, [0, 0.33, 0]), 'monitor-frame');           // y 0.18 to 0.48
  const screen = part(g, box([0.46, 0.26, 0.005], 0x1e3a5f, [0, 0.33, 0.0175]), 'monitor-screen');
  screen.material.emissive.set(0x2f7fd9);                                               // glow; Member 12 can animate this
  screen.material.emissiveIntensity = 0.7;
  part(g, box([0.4, 0.015, 0.14], COLOR.dark, [0, 0.0075, 0.16]), 'keyboard');
  part(g, box([0.05, 0.02, 0.08], COLOR.dark, [0.3, 0.01, 0.16]), 'mouse');
  return place(tag(g, 'Computer',
    'Monitor, stand, keyboard and mouse as a group. The screen mesh is named monitor-screen and glows.',
    'Member 5'), 'computer');
}

// Staff chair: office chair with six spokes, casters, arms and a tilted backrest

function createStaffChair() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI) / 3;
    const spoke = part(g, box([0.5, 0.03, 0.05], COLOR.dark, [0, 0.07, 0]), `spoke-${i}`);
    spoke.rotation.y = angle;
    for (const side of [-1, 1]) {
      // caster at each end of the spoke
      part(g, cylinder(0.03, 0.06, COLOR.black, [side * 0.25 * Math.cos(angle), 0.03, -side * 0.25 * Math.sin(angle)], 12), `caster-${i}-${side}`);
    }
  }
  part(g, cylinder(0.03, 0.3, COLOR.dark, [0, 0.22, 0], 12), 'gas-column');
  part(g, box([0.2, 0.03, 0.2], COLOR.dark, [0, 0.385, 0]), 'seat-mount');
  part(g, box([0.5, 0.06, 0.5], COLOR.staffSeat, [0, 0.43, 0]), 'seat');                  // seat top at y 0.46
  part(g, box([0.05, 0.25, 0.04], COLOR.dark, [0, 0.58, -0.22]), 'back-post');
  const back = part(g, box([0.46, 0.42, 0.05], COLOR.staffSeat, [0, 0.74, -0.24]), 'backrest');
  back.rotation.x = -0.1;                                                                // lean back slightly
  for (const side of [-1, 1]) {
    part(g, box([0.03, 0.16, 0.03], COLOR.dark, [side * 0.25, 0.54, -0.02]), `arm-post-${side}`);
    part(g, box([0.05, 0.03, 0.3], COLOR.dark, [side * 0.25, 0.625, 0.02]), `arm-rest-${side}`);
  }
  return place(tag(g, 'Staff chair',
    'Office chair: three crossed spokes with six casters, a gas column, seat, tilted backrest and two armrests.',
    'Member 5'), 'staffChair');
}

// One waiting seat: cushion, backrest and the armrest on its right-hand side.
// The first seat of the bench also gets a left armrest, so the bench has four.
// Origin on the floor, centred on the seat. This one function is reused three times.

function createSeat(number, withLeftArm = false) {
  const seat = new THREE.Group();
  seat.name = `Seat ${number}`;
  part(seat, box([0.56, 0.06, 0.5], COLOR.seat, [0, 0.45, 0]), 'cushion');               // seat top at y 0.48
  part(seat, box([0.56, 0.4, 0.06], COLOR.seat, [0, 0.65, -0.22]), 'backrest');          // top at y 0.85
  const arms = withLeftArm ? [-0.3, 0.3] : [0.3];
  for (const x of arms) {
    part(seat, box([0.03, 0.14, 0.03], COLOR.dark, [x, 0.55, 0]), `arm-post-${x}`);
    part(seat, box([0.05, 0.03, 0.4], COLOR.dark, [x, 0.635, -0.02]), `arm-rest-${x}`);
  }
  return seat;
}

// Waiting bench: a shared frame (four legs, two rails) carrying three copies of createSeat().
// Total width 1.8 m, faces +Z (the layout rotates it to face the coffee table)
function createWaitingSeats() {
  const g = new THREE.Group();
  for (const x of [-0.82, 0.82]) {
    for (const z of [-0.18, 0.18]) {
      part(g, cylinder(0.03, 0.4, COLOR.dark, [x, 0.2, z], 12), `leg-${x}-${z}`);
    }
  }
  for (const z of [-0.18, 0.18]) {
    part(g, box([1.8, 0.04, 0.05], COLOR.dark, [0, 0.39, z]), `rail-${z}`);               // frame under the seats
  }
  [-0.6, 0, 0.6].forEach((x, i) => {
    const seat = createSeat(i + 1, i === 0);
    seat.position.x = x;                                                                  // child transform inside the bench
    g.add(seat);
  });
  return place(tag(g, 'Waiting seats',
    'Three-seat waiting bench: a shared frame of four legs and two rails, carrying three copies of one seat function.',
    'Member 5'), 'waitingSeats');
}

// Coffee table: square top, four legs, lower shelf and two magazines

function createCoffeeTable() {
  const g = new THREE.Group();
  part(g, box([0.8, 0.04, 0.8], COLOR.wood, [0, 0.43, 0]), 'top');                      // surface at y 0.45
  part(g, box([0.7, 0.02, 0.7], COLOR.woodDark, [0, 0.15, 0]), 'shelf');
  for (const x of [-0.34, 0.34]) {
    for (const z of [-0.34, 0.34]) {
      part(g, cylinder(0.025, 0.41, COLOR.woodDark, [x, 0.205, z], 12), `leg-${x}-${z}`);
    }
  }
  part(g, box([0.28, 0.015, 0.2], 0xe57373, [-0.1, 0.4625, 0.05]), 'magazine-1');
  const second = part(g, box([0.26, 0.015, 0.19], 0x64b5f6, [-0.08, 0.4775, 0.04]), 'magazine-2');
  second.rotation.y = 0.35;                                                              // slightly turned, so it looks real
  return place(tag(g, 'Coffee table',
    'Square table: top, lower shelf, four legs and two magazines. Surface at 0.45 m.',
    'Member 5'), 'coffeeTable');
}


export function buildReception() {
  const zone = new THREE.Group();
  zone.name = 'reception-zone';
  zone.add(
    createDesk(),
    createComputer(),
    createStaffChair(),
    createWaitingSeats(),
    createCoffeeTable(),
  );
  return zone;
}
