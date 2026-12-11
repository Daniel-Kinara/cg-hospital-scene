// Owner: Member 5, Modeller A (reception)
// Replace each placeholder with a function that builds the real object from primitives.
// Rules: origin at the base of the object, front faces +Z, sizes in metres, use tag() and place().
// Name the monitor's screen mesh 'monitor-screen' (Member 12 makes it blink).
import * as THREE from 'three';
import { placeholder } from '../core/helpers.js';

export function buildReception() {
  const zone = new THREE.Group();
  zone.name = 'reception-zone';
  zone.add(
    placeholder('Reception desk', 'receptionDesk', [2.2, 1.1, 0.7], 'Member 5'),
    placeholder('Computer', 'computer', [0.5, 0.4, 0.1], 'Member 5'),
    placeholder('Staff chair', 'staffChair', [0.55, 0.9, 0.55], 'Member 5'),
    placeholder('Waiting seats', 'waitingSeats', [1.8, 0.85, 0.6], 'Member 5'),
    placeholder('Coffee table', 'coffeeTable', [0.8, 0.45, 0.8], 'Member 5'),
  );
  return zone;
}
