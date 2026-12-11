// Owner: Member 9, Modeller E (wall and ceiling details)
// Replace each placeholder with a function that builds the real object from primitives.
// Rules: origin at the base of the object, front faces +Z, sizes in metres, use tag() and place().
// Also add window blinds at WINDOWS (core/layout.js).
// Put the fan blades in a child group named 'fan-rotor' (Member 12 spins it).
import * as THREE from 'three';
import { placeholder } from '../core/helpers.js';

export function buildWallCeiling() {
  const zone = new THREE.Group();
  zone.name = 'wall-ceiling-zone';
  zone.add(
    placeholder('Wall clock', 'wallClock', [0.45, 0.45, 0.06], 'Member 9'),
    placeholder('Notice board', 'noticeBoard', [1.2, 0.8, 0.05], 'Member 9'),
    placeholder('Ceiling lights', 'ceilingLights', [0.9, 0.05, 0.3], 'Member 9'),
    placeholder('Ceiling fan', 'ceilingFan', [1.2, 0.1, 0.12], 'Member 9'),
  );
  return zone;
}
