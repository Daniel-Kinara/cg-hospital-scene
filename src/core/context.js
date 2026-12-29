// The one object every module receives. Modules talk to each other only through this.
import * as THREE from 'three';

export function createContext(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101820);

  const world = new THREE.Group(); // root of the hospital hierarchy
  world.name = 'hospital';
  scene.add(world);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(11, 10, 16); // the starting view; the Reset button in camera/navigation.js returns here
  camera.lookAt(0, 0, 0);

  const listeners = { camera: [], select: [] };

  return {
    renderer, scene, world, camera,
    selected: null,
    updates: [], // functions (deltaSeconds, elapsedSeconds) run every frame
    setCamera(next) { this.camera = next; listeners.camera.forEach((fn) => fn(next)); },
    onCameraChange(fn) { listeners.camera.push(fn); },
    select(object) { this.selected = object; listeners.select.forEach((fn) => fn(object)); },
    onSelect(fn) { listeners.select.push(fn); },
  };
}