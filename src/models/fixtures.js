// Owner: Member 7, Modeller C (fixtures)
// Replace each placeholder with a function that builds the real object from primitives.
// Rules: origin at the base of the object, front faces +Z, sizes in metres, use tag() and place().
// Name the two sliding door meshes 'door-panel-left' and 'door-panel-right' (Member 12 animates them).
import * as THREE from 'three';
import { placeholder } from '../core/helpers.js';

export function buildFixtures() {
  const zone = new THREE.Group();
  zone.name = 'fixtures-zone';
  zone.add(
    placeholder('Cabinet', 'cabinet', [1.2, 1.8, 0.5], 'Member 7'),
    placeholder('Water dispenser', 'waterDispenser', [0.4, 1.3, 0.4], 'Member 7'),
    placeholder('Signboard', 'signboard', [1.6, 0.4, 0.06], 'Member 7'),
    placeholder('Plant', 'plant', [0.5, 1.1, 0.5], 'Member 7'),
    placeholder('Door', 'door', [1.8, 2.3, 0.1], 'Member 7'),
  );
  return zone;
}
