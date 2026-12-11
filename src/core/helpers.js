// Shared building blocks so every modeller works the same way.
import * as THREE from 'three';
import { LAYOUT } from './layout.js';

export function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({ color, ...options });
}

function mesh(geometry, mat, [x, y, z]) {
  const m = new THREE.Mesh(geometry, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// size = [width, height, depth]; position = centre of the box
export function box(size, color, position = [0, 0, 0]) {
  return mesh(new THREE.BoxGeometry(...size), material(color), position);
}

export function cylinder(radius, height, color, position = [0, 0, 0], segments = 20) {
  return mesh(new THREE.CylinderGeometry(radius, radius, height, segments), material(color), position);
}

// Makes a group clickable and describes it for the info panel
export function tag(group, name, description, owner) {
  group.name = name;
  group.userData = { selectable: true, label: name, description, owner };
  return group;
}

// Puts an object where the floor plan says
export function place(object, key) {
  const { position, rotationY = 0 } = LAYOUT[key];
  object.position.set(...position);
  object.rotation.y = rotationY;
  return object;
}

// Temporary grey box. Replace it with your real model.
export function placeholder(name, key, size, owner) {
  const group = tag(new THREE.Group(), name, 'Placeholder, not modelled yet', owner);
  group.add(box(size, 0x9aa5b1, [0, size[1] / 2, 0]));
  return place(group, key);
}
