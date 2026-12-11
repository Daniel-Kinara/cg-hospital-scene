// Owner: Member 10, Lighting and materials
import * as THREE from 'three';

export function setupLighting(ctx) {
  // Temporary lights so the team can see their models
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(5, 8, 6);
  ctx.scene.add(new THREE.HemisphereLight(0xffffff, 0x555555, 1.2), sun);
  // TODO: final lights, shadows, palette, textures, controls in #panel-lighting
}
