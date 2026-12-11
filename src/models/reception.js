// Owner: Member 5, Modeller A (reception)
// Replace each placeholder with a function that builds the real object from primitives.
// Rules: origin at the base of the object, front faces +Z, sizes in metres, use tag() and place().
import * as THREE from 'three';
import { placeholder,box,tag,place } from '../core/helpers.js';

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
    'mobiuskyle'), 'receptionDesk');
}

//Objects not modelled yet arestill placeholders
export function buildReception() {
  const zone = new THREE.Group();
  zone.name = 'reception-zone';
  zone.add(
    createDesk(),
    placeholder('Computer', 'computer', [0.5, 0.4, 0.1], 'Member 5'),
    placeholder('Staff chair', 'staffChair', [0.55, 0.9, 0.55], 'Member 5'),
    placeholder('Waiting seats', 'waitingSeats', [1.8, 0.85, 0.6], 'Member 5'),
    placeholder('Coffee table', 'coffeeTable', [0.8, 0.45, 0.8], 'Member 5'),
  );
  return zone;
}
