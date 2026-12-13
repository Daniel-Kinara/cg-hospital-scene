// Owner: Member 4, Projection and coordinates
//
// What this file does
//   1. Projection switch: Perspective <-> Orthographic (buttons in #panel-projection).
//      The viewpoint and the framing are kept, so the picture does not jump.
//   2. FOV slider, 30 to 90 degrees, for the perspective camera (updateProjectionMatrix()).
//   3. Coordinate panel (#panel-coords): one vertex of the selected object, shown as
//      model -> world -> view -> NDC -> screen pixel, refreshed every frame.
//
// Theory to be ready to explain
//   - Pipeline: p_clip = P * V * M * p_model   (MVP = projection x view x model).
//       M  model matrix       local coordinates of a mesh   -> world   (mesh.matrixWorld)
//       V  view matrix        world                         -> camera  (camera.matrixWorldInverse)
//       P  projection matrix  camera                        -> clip    (camera.projectionMatrix)
//     Dividing clip x, y, z by w gives NDC, a cube from -1 to +1 on every axis (vector.project()).
//   - Perspective: x_ndc = x_view / (-z_view * tan(fov/2) * aspect). Distant objects get smaller
//     (foreshortening) because of the division by depth (-z_view).
//   - Orthographic: x_ndc = x_view / halfWidth. No division by depth, so size does not depend on
//     distance and parallel lines stay parallel. Dimensions are preserved, which is why plans and
//     CAD drawings use it, but there is no depth cue.
//   - Frustum: a pyramid cut by the near and far planes (perspective) or a box (orthographic).
//     Anything outside it, or closer than near / further than far, is clipped.
//   - Same framing in both projections: at the orbit distance d, the perspective camera sees a
//     slice of height 2 * d * tan(fov/2). The orthographic camera is given exactly that height:
//       halfHeight = d * tan(fov / 2),   halfWidth = halfHeight * aspect.
//   - Model values depend only on the geometry, world values on the geometry and the object's
//     transform. Neither depends on the camera. Only the view values change when the camera moves.
import * as THREE from 'three';
import { addButton, addText } from '../ui/dom.js';

// ---- Tunable numbers ---------------------------------------------------------------------------
const FOV = { min: 30, max: 90, step: 1 }; // degrees (vertical field of view)
const NEAR = 0.1; // metres, same as the starting camera in core/context.js
const FAR = 100;
const DEMO_OBJECT = 'Reception desk'; // shown in the coordinate panel until something is selected

// ---- Small DOM helpers (kept here so index.html and style.css stay untouched) --------------------
function addSlider(panelId, { min, max, step, value }, onInput) {
  const label = document.createElement('label');
  label.style.display = 'block';
  label.style.margin = '8px 0 2px';
  const caption = document.createElement('span');
  const input = document.createElement('input');
  input.type = 'range';
  input.min = min;
  input.max = max;
  input.step = step;
  input.value = value;
  input.style.width = '100%';
  input.addEventListener('input', () => onInput(Number(input.value)));
  input.addEventListener('change', () => input.blur()); // hand the keyboard back to W A S D
  label.append(caption, input);
  document.getElementById(panelId).appendChild(label);
  return { input, caption };
}

function addNumberField(parent, caption, onInput) {
  const label = document.createElement('label');
  label.style.marginRight = '8px';
  label.append(`${caption} `);
  const input = document.createElement('input');
  input.type = 'number';
  input.min = 0;
  input.step = 1;
  input.value = 0;
  input.style.width = '52px';
  input.addEventListener('input', () => onInput(input));
  label.appendChild(input);
  parent.appendChild(label);
  return input;
}

// Writes to the DOM only when the text changed (this runs every frame).
function textWriter(pre) {
  let last = '';
  return (text) => {
    if (text !== last) {
      pre.textContent = text;
      last = text;
    }
  };
}

// Three numbers in fixed-width columns, so the rows line up and fit the narrow side panel.
const num = (n) => (Math.abs(n) < 5e-4 ? 0 : n).toFixed(3).padStart(7);
const triple = (v) => [v.x, v.y, v.z].map(num).join(' ');

// All meshes below an object (or the object itself if it is a mesh), in a stable order.
function collectMeshes(root) {
  const meshes = [];
  if (!root) return meshes;
  root.traverse((node) => {
    if (node.isMesh && node.geometry?.attributes?.position) meshes.push(node);
  });
  return meshes;
}

export function setupProjection(ctx) {
  // ================================================================================================
  // Part 1: projection switch and FOV
  // ================================================================================================
  const perspective = ctx.camera.isPerspectiveCamera
    ? ctx.camera
    : new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, NEAR, FAR);
  const orthographic = new THREE.OrthographicCamera(-1, 1, 1, -1, NEAR, FAR);

  const orbitTarget = () => ctx.controls?.target ?? new THREE.Vector3(0, 0, 0);
  const tanHalfFov = () => Math.tan(THREE.MathUtils.degToRad(perspective.fov) / 2);
  const aspect = () => window.innerWidth / Math.max(window.innerHeight, 1);

  function switchToOrthographic() {
    const from = ctx.camera;
    const distance = from.position.distanceTo(orbitTarget());
    const halfHeight = distance * tanHalfFov();
    const halfWidth = halfHeight * aspect();

    orthographic.left = -halfWidth;
    orthographic.right = halfWidth;
    orthographic.top = halfHeight;
    orthographic.bottom = -halfHeight;
    orthographic.zoom = 1;
    orthographic.position.copy(from.position); // same viewpoint
    orthographic.quaternion.copy(from.quaternion); // same viewing direction
    orthographic.updateProjectionMatrix();
    ctx.setCamera(orthographic);
  }

  function switchToPerspective() {
    const from = ctx.camera;
    // The orthographic view shows a slice of height 2 * halfHeight / zoom. The perspective camera
    // shows the same slice at distance d = (halfHeight / zoom) / tan(fov / 2).
    const visibleHalfHeight = Math.abs(from.top - from.bottom) / 2 / from.zoom;
    let distance = visibleHalfHeight / tanHalfFov();
    if (ctx.controls) {
      distance = THREE.MathUtils.clamp(distance, ctx.controls.minDistance, ctx.controls.maxDistance);
    }
    const direction = from.getWorldDirection(new THREE.Vector3());

    perspective.position.copy(orbitTarget()).addScaledVector(direction, -distance);
    perspective.quaternion.copy(from.quaternion);
    perspective.aspect = aspect();
    perspective.updateProjectionMatrix();
    ctx.setCamera(perspective);
  }

  const perspectiveButton = addButton('panel-projection', 'Perspective', () => {
    if (!ctx.camera.isPerspectiveCamera) switchToPerspective();
  });
  const orthographicButton = addButton('panel-projection', 'Orthographic', () => {
    if (!ctx.camera.isOrthographicCamera) switchToOrthographic();
  });

  const fovControl = addSlider(
    'panel-projection',
    { ...FOV, value: perspective.fov },
    (value) => {
      perspective.fov = value;
      perspective.updateProjectionMatrix(); // required after changing fov
      refreshProjectionPanel();
    },
  );

  const projectionText = textWriter(addText('panel-projection'));

  function refreshProjectionPanel() {
    const camera = ctx.camera;
    const isPerspective = camera.isPerspectiveCamera;

    perspectiveButton.disabled = isPerspective; // the active mode is greyed out
    orthographicButton.disabled = !isPerspective;
    fovControl.input.disabled = !isPerspective; // the FOV only exists for a perspective camera
    fovControl.caption.textContent = `FOV: ${Math.round(perspective.fov)}°`
      + (isPerspective ? '' : ' (perspective only)');

    if (isPerspective) {
      projectionText([
        'Mode: perspective',
        `FOV ${camera.fov.toFixed(0)}°  aspect ${camera.aspect.toFixed(2)}`,
        `near ${camera.near}  far ${camera.far}`,
      ].join('\n'));
    } else {
      const halfHeight = Math.abs(camera.top - camera.bottom) / 2 / camera.zoom;
      projectionText([
        'Mode: orthographic',
        `half height ${halfHeight.toFixed(2)} m`,
        `half width  ${(halfHeight * aspect()).toFixed(2)} m`,
        `zoom ${camera.zoom.toFixed(2)}  near ${camera.near}  far ${camera.far}`,
      ].join('\n'));
    }
  }

  ctx.onCameraChange(refreshProjectionPanel);
  refreshProjectionPanel();

  // ================================================================================================
  // Part 2: model / world / view coordinates of one vertex of the selected object
  // ================================================================================================
  const panel = document.getElementById('panel-coords');
  const fields = document.createElement('div');
  fields.style.margin = '4px 0 6px';
  panel.appendChild(fields);

  let source = null; // the object whose vertices are shown
  let meshes = []; // all meshes inside it
  let meshIndex = 0;
  let vertexIndex = 0;

  const vertexCount = () => meshes[meshIndex]?.geometry.attributes.position.count ?? 0;

  const meshField = addNumberField(fields, 'Mesh', (input) => {
    meshIndex = THREE.MathUtils.clamp(Math.trunc(Number(input.value)) || 0, 0, Math.max(meshes.length - 1, 0));
    vertexIndex = 0;
    syncFields();
  });
  const vertexField = addNumberField(fields, 'Vertex', (input) => {
    vertexIndex = THREE.MathUtils.clamp(Math.trunc(Number(input.value)) || 0, 0, Math.max(vertexCount() - 1, 0));
    syncFields();
  });
  const coordsPre = addText('panel-coords');
  coordsPre.style.fontSize = '11px'; // a little smaller so every row fits the side panel
  const coordsText = textWriter(coordsPre);

  function syncFields() {
    meshField.max = Math.max(meshes.length - 1, 0);
    vertexField.max = Math.max(vertexCount() - 1, 0);
    meshField.value = meshIndex;
    vertexField.value = vertexIndex;
    meshField.disabled = vertexField.disabled = meshes.length === 0;
  }

  function useSource(next) {
    source = next;
    meshes = collectMeshes(source);
    meshIndex = 0;
    vertexIndex = 0;
    syncFields();
  }

  // Scratch vectors: reused every frame, so nothing is allocated in the animation loop.
  const model = new THREE.Vector3();
  const world = new THREE.Vector3();
  const view = new THREE.Vector3();
  const ndc = new THREE.Vector3();

  function refreshCoordinates() {
    const selected = ctx.selected;
    const next = selected ?? ctx.world.getObjectByName(DEMO_OBJECT) ?? null;
    if (next !== source) useSource(next);

    if (!source || meshes.length === 0) {
      coordsText('Click an object to see\nthe coordinates of one vertex.');
      return;
    }

    const mesh = meshes[meshIndex];
    const position = mesh.geometry.attributes.position;
    const camera = ctx.camera;

    model.fromBufferAttribute(position, vertexIndex); // 1. local (model) coordinates
    mesh.updateWorldMatrix(true, false);
    world.copy(model);
    mesh.localToWorld(world); //                         2. world = M * model
    camera.updateMatrixWorld(); //                       makes matrixWorldInverse current
    view.copy(world).applyMatrix4(camera.matrixWorldInverse); // 3. view = V * world
    ndc.copy(world).project(camera); //                  4. NDC = P * V * world, divided by w

    const width = ctx.renderer.domElement.clientWidth;
    const height = ctx.renderer.domElement.clientHeight;
    const px = Math.round(((ndc.x + 1) / 2) * width);
    const py = Math.round(((1 - ndc.y) / 2) * height);
    const inside = view.z < 0 && Math.abs(ndc.x) <= 1 && Math.abs(ndc.y) <= 1 && Math.abs(ndc.z) <= 1;

    const label = selected ? source.userData?.label ?? source.name : `${source.name} (demo)`;
    coordsText([
      `Object: ${label}`,
      `Mesh ${meshIndex} of ${meshes.length - 1}: ${mesh.name || '(unnamed)'}`,
      `Vertex ${vertexIndex} of ${position.count - 1}`,
      '',
      `Model ${triple(model)}`,
      `World ${triple(world)}`,
      `View  ${triple(view)}`,
      `NDC   ${triple(ndc)}`,
      `Pixel ${String(px).padStart(7)} ${String(py).padStart(7)}`,
      inside ? 'Inside the frustum' : 'Outside the frustum (clipped)',
      '',
      'Move the camera: Model and',
      'World stay fixed, View changes.',
    ].join('\n'));
  }

  ctx.onSelect(() => refreshCoordinates());
  ctx.updates.push(() => refreshCoordinates()); // runs after navigation, so the camera is up to date
  refreshCoordinates();
}