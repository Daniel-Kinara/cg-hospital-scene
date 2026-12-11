// Owner: Member 6, Modeller B (clinical)
// Replace each placeholder with a function that builds the real object from primitives.
// Rules: origin at the base of the object, front faces +Z, sizes in metres, use tag() and place().
import * as THREE from 'three';
import { placeholder } from '../core/helpers.js';

export function buildClinical() {
  const zone = new THREE.Group();
  zone.name = 'clinical-zone';
  zone.add(
    placeholder('Hospital bed', 'hospitalBed', [1, 0.7, 2.1], 'Member 6'),
    placeholder('IV stand', 'ivStand', [0.4, 1.8, 0.4], 'Member 6'),
    placeholder('Medical trolley', 'medicalTrolley', [0.8, 0.9, 0.5], 'Member 6'),
    placeholder('Wheelchair', 'wheelchair', [0.65, 0.95, 0.9], 'Member 6'),
  );
  return zone;
}
