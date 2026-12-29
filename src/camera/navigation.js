// Owner: Member 3, Camera and navigation
//
// What this file does
//   1. OrbitControls: left drag rotates, right drag pans, wheel zooms.
//   2. Keyboard: W A S D or the arrow keys walk the camera over the floor (Shift = faster).
//   3. Limits: min/max distance, never below the floor, target kept inside the room.
//   4. Buttons in #panel-camera: Reset, Top view, Reception view, Ward view (smooth fly-to).
//   5. Rebinds the controls when Member 4 swaps the camera (ctx.onCameraChange).
//   6. Resize for both camera types, so the picture is never stretched.
//
// Theory to be ready to explain
//   - View matrix: V = inverse(camera.matrixWorld). The camera never "moves" the world; it
//     moves the world the opposite way: p_view = V * p_world.
//   - Orbiting uses spherical coordinates around the target: radius (distance), theta (azimuth,
//     angle around +Y) and phi (polar angle, measured down from +Y). Dragging changes theta and
//     phi; the wheel changes the radius.
//       position = target + radius * (sin(phi) sin(theta), cos(phi), sin(phi) cos(theta))
//     Limiting phi to less than 90 degrees keeps the camera above the target's height, so it
//     cannot go under the floor.
//   - Aspect ratio = width / height. Perspective: camera.aspect. Orthographic: the frustum width
//     is height * aspect. If the aspect is not updated the image is stretched.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ROOM } from '../core/layout.js';
import { addButton, addText } from '../ui/dom.js';

// ---- Tunable numbers (metres, radians) ------------------------------------------------------
const LIMITS = {
  minDistance: 1.5,                  // closest the camera may get to its target
  maxDistance: 30,                   // furthest (well inside the camera far plane of 100)
  maxPolarAngle: Math.PI / 2 - 0.02, // just above the horizon: never looks up from below the floor
  minZoom: 0.4,                      // orthographic cameras zoom with camera.zoom, not distance
  maxZoom: 6,
};
const MIN_CAMERA_Y = 0.15; // hard safety net: the camera is never lower than this
const KEY_SPEED = 4;       // metres per second when walking with the keyboard
const KEY_BOOST = 2;       // Shift multiplier
const FLY_SECONDS = 0.8;   // duration of the preset view animation

// The target (the point we orbit around) must stay inside the room's footprint and height.
const TARGET_MIN = new THREE.Vector3(-ROOM.width / 2, 0, -ROOM.depth / 2);
const TARGET_MAX = new THREE.Vector3(ROOM.width / 2, ROOM.height, ROOM.depth / 2);

// Preset views: where the camera sits and what it looks at. +Z is towards the entrance.
const VIEWS = {
  reset:     { position: [11, 10, 16],    target: [0, 0, 0] },         // the starting view (same as core/context.js)
  top:       { position: [0, 15, 0.01],   target: [0, 0, 0] },         // plan view; tiny z avoids a degenerate "up"
  reception: { position: [0, 2.4, 5.6],   target: [-4.5, 0.8, 2.8] },  // from the door towards the front-left desk
  ward:      { position: [0.5, 2.8, 1.5], target: [4, 0.7, -3.8] },    // towards the bed in the back-right corner
};

const UP = new THREE.Vector3(0, 1, 0);
const DEFAULT_ORTHO_HALF_HEIGHT = 8;

export function setupNavigation(ctx) {
  let controls = null;
  let currentCamera = ctx.camera;
  let tween = null; // running fly-to animation, or null
  const keys = new Set();

  // ---- Resize (works for perspective and orthographic cameras) -------------------------------
  function fitCameraToWindow(camera) {
    const width = window.innerWidth;
    const height = window.innerHeight;
    if (width === 0 || height === 0) return; // minimised window: avoid dividing by zero
    const aspect = width / height;
    if (camera.isPerspectiveCamera) {
      camera.aspect = aspect;
    } else if (camera.isOrthographicCamera) {
      // Keep the vertical size of the view, and let the width follow the aspect ratio.
      const halfHeight = Math.abs(camera.top - camera.bottom) / 2 || DEFAULT_ORTHO_HALF_HEIGHT;
      camera.left = -halfHeight * aspect;
      camera.right = halfHeight * aspect;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
    }
    camera.updateProjectionMatrix();
  }

  function onResize() {
    ctx.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    ctx.renderer.setSize(window.innerWidth, window.innerHeight);
    fitCameraToWindow(ctx.camera);
  }
  window.addEventListener('resize', onResize);

  // ---- Controls ------------------------------------------------------------------------------
  function createControls(camera, target) {
    const next = new OrbitControls(camera, ctx.renderer.domElement);
    next.enableDamping = true;       // inertia, feels smoother
    next.dampingFactor = 0.08;
    next.screenSpacePanning = false; // right-drag slides over the floor, it never lifts the target
    next.minDistance = LIMITS.minDistance;
    next.maxDistance = LIMITS.maxDistance;
    next.minPolarAngle = 0;
    next.maxPolarAngle = LIMITS.maxPolarAngle;
    next.minZoom = LIMITS.minZoom;
    next.maxZoom = LIMITS.maxZoom;
    next.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.PAN,
    };
    next.target.copy(target);
    next.addEventListener('start', () => { tween = null; }); // user input cancels a fly-to
    next.update();
    return next;
  }

  // Called once now and again whenever Member 4 switches projection.
  function bindControls(camera) {
    const previous = currentCamera;
    const target = controls ? controls.target.clone() : new THREE.Vector3(...VIEWS.reset.target);
    if (controls) controls.dispose();

    // A brand-new camera sits at the origin: start it where the old one was so the view doesn't jump.
    if (camera !== previous && camera.position.lengthSq() < 1e-9) {
      camera.position.copy(previous.position);
      camera.quaternion.copy(previous.quaternion);
    }
    currentCamera = camera;
    tween = null;
    fitCameraToWindow(camera);
    controls = createControls(camera, target);
    ctx.controls = controls; // handy for other modules (read only, please)
  }

  bindControls(ctx.camera);
  ctx.onCameraChange((camera) => bindControls(camera));

  // ---- Keeping the camera inside the allowed space --------------------------------------------
  const before = new THREE.Vector3();
  const shift = new THREE.Vector3();
  function keepInside() {
    const camera = ctx.camera;
    before.copy(controls.target);
    controls.target.clamp(TARGET_MIN, TARGET_MAX);
    shift.subVectors(controls.target, before);
    if (shift.lengthSq() > 0) camera.position.add(shift); // move camera with target so the view is kept
    if (camera.position.y < MIN_CAMERA_Y) camera.position.y = MIN_CAMERA_Y;
  }

  // ---- Keyboard walking -------------------------------------------------------------------------
  const isDown = (...codes) => codes.some((code) => keys.has(code));
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const move = new THREE.Vector3();

  function walk(delta) {
    if (keys.size === 0) return;
    const ahead = (isDown('KeyW', 'ArrowUp') ? 1 : 0) - (isDown('KeyS', 'ArrowDown') ? 1 : 0);
    const side = (isDown('KeyD', 'ArrowRight') ? 1 : 0) - (isDown('KeyA', 'ArrowLeft') ? 1 : 0);
    if (ahead === 0 && side === 0) return;
    tween = null;

    const camera = ctx.camera;
    camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 1e-4) {
      // Looking straight down (top view): "forward" is whatever points up on the screen.
      forward.copy(UP).applyQuaternion(camera.quaternion);
      forward.y = 0;
    }
    forward.normalize();
    right.crossVectors(forward, UP).normalize();

    const boost = isDown('ShiftLeft', 'ShiftRight') ? KEY_BOOST : 1;
    const zoomScale = camera.isOrthographicCamera ? 1 / camera.zoom : 1;
    move.set(0, 0, 0).addScaledVector(forward, ahead).addScaledVector(right, side);
    move.normalize().multiplyScalar(KEY_SPEED * boost * zoomScale * delta);
    camera.position.add(move);
    controls.target.add(move);
  }

  const isTyping = (event) => /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName ?? '')
    && event.target.type !== 'range' && event.target.type !== 'checkbox';
  const MOVE_CODES = new Set([
    'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'ShiftLeft', 'ShiftRight',
  ]);

  window.addEventListener('keydown', (event) => {
    if (!MOVE_CODES.has(event.code) || event.ctrlKey || event.metaKey || event.altKey || isTyping(event)) return;
    keys.add(event.code);
    if (event.code.startsWith('Arrow')) event.preventDefault(); // do not scroll the page
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear()); // no stuck keys after Alt+Tab

  // ---- Preset views (smooth fly-to) -------------------------------------------------------------
  const easeInOut = (t) => t * t * (3 - 2 * t);

  function flyTo(view) {
    tween = {
      time: 0,
      fromPosition: ctx.camera.position.clone(),
      toPosition: new THREE.Vector3(...view.position),
      fromTarget: controls.target.clone(),
      toTarget: new THREE.Vector3(...view.target),
      fromZoom: ctx.camera.zoom,
      toZoom: 1,
    };
  }

  function stepTween(delta) {
    if (!tween) return;
    const camera = ctx.camera;
    tween.time += delta / FLY_SECONDS;
    const k = easeInOut(Math.min(tween.time, 1));
    camera.position.lerpVectors(tween.fromPosition, tween.toPosition, k);
    controls.target.lerpVectors(tween.fromTarget, tween.toTarget, k);
    if (camera.isOrthographicCamera) {
      camera.zoom = THREE.MathUtils.lerp(tween.fromZoom, tween.toZoom, k);
      camera.updateProjectionMatrix();
    }
    if (tween.time >= 1) tween = null;
  }

  addButton('panel-camera', 'Reset', () => flyTo(VIEWS.reset));
  addButton('panel-camera', 'Top view', () => flyTo(VIEWS.top));
  addButton('panel-camera', 'Reception view', () => flyTo(VIEWS.reception));
  addButton('panel-camera', 'Ward view', () => flyTo(VIEWS.ward));
  addText(
    'panel-camera',
    'Left drag: rotate\nRight drag: pan\nWheel: zoom\nW A S D / arrows: walk (Shift = fast)',
  );

  // ---- Per-frame update (main.js calls everything in ctx.updates) -------------------------------
  ctx.updates.push((delta) => {
    stepTween(delta);
    walk(delta);
    controls.update(delta);
    keepInside();
  });
}