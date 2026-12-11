// Owner: Member 2, Scene architect
import * as THREE from 'three';
import { box } from '../core/helpers.js';
import { ROOM } from '../core/layout.js';

export function buildRoom() {
  const room = new THREE.Group();
  room.name = 'room';
  const floor = box([ROOM.width, 0.1, ROOM.depth], 0xd9d4c7, [0, -0.05, 0]);
  floor.name = 'floor';
  room.add(floor, new THREE.GridHelper(ROOM.depth, ROOM.depth)); // grid: 1 square = 1 m
  // TODO: walls, window openings, ceiling, floor texture hook
  return room;
}
