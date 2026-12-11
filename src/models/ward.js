// Owner: Member 8, Modeller D (ward details)
// Replace each placeholder with a function that builds the real object from primitives.
// Rules: origin at the base of the object, front faces +Z, sizes in metres, use tag() and place().
import * as THREE from 'three';
import { placeholder } from '../core/helpers.js';

export function buildWard() {
  const zone = new THREE.Group();
  zone.name = 'ward-zone';
  zone.add(
    placeholder('Bedside locker', 'bedsideLocker', [0.5, 0.7, 0.5], 'Member 8'),
    placeholder('Curtain', 'curtain', [2.2, 2.2, 0.08], 'Member 8'),
    placeholder('Sink', 'sink', [0.6, 0.9, 0.45], 'Member 8'),
    placeholder('Waste bin', 'wasteBin', [0.35, 0.5, 0.35], 'Member 8'),
  );
  return zone;
}
