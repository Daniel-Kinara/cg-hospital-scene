// Owner: Team leader. "View tools" panel and keyboard shortcuts:
//   P  switch perspective <-> orthographic (clicks Member 4's button, so nothing is duplicated)
//   X  show / hide the coordinate axes: long axes = WORLD, short axes on the selected object = LOCAL
//   L  show / hide the department labels
//   C  run a CT scan (table slides in, rotor spins)
//   O  hold the emergency doors open (they also open by themselves when the camera is near)
//   "Go to" menu: flies the camera to every department
import * as THREE from 'three';
import { addButton, addText } from './dom.js';
import { canvasTexture, paint } from '../core/builders.js';

const WORLD_AXIS_LENGTH = 3;
const LOCAL_AXIS_LENGTH = 1.2;

// Text drawn on a canvas and shown as a billboard sprite that always faces the camera
function makeLabel(text, colour) {
  const texture = canvasTexture(512, 128, (c, w, h) => {
    c.fillStyle = colour;
    c.beginPath();
    c.roundRect(4, 14, w - 8, h - 28, 28);
    c.fill();
    paint.text(c, text, w / 2, h / 2, { size: 60, color: '#ffffff', maxWidth: w - 50 });
  });
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
  sprite.scale.set(1.6, 0.4, 1);
  return sprite;
}

// Camera positions for the "Go to" menu: [camera position, look-at target]
const PLACES = {
  'Whole site': [[0, 40, 28], [0, 0, -4]],
  'Annex (top view)': [[0, 20, -1], [0, 0, -11]],
  Corridor: [[-12, 1.7, -7.2], [0, 1.5, -7.2]],
  Pharmacy: [[-6, 2.4, -9.4], [-6, 1.1, -12.5]],
  'Operating theatre': [[-2.8, 2.0, -9.0], [-0.5, 0.9, -11.6]],
  Laboratory: [[8.2, 2.3, -8.8], [10, 1.0, -12]],
  'Sterile supply': [[2.7, 2.3, -9.0], [4.75, 0.8, -12]],
  Maternity: [[-12.2, 2.4, -9.0], [-10.75, 0.8, -12.2]],
  'Ambulance bay': [[13.5, 2.4, 6.0], [8, 1.2, 10]],
  'Emergency bay': [[2.3, 2.2, 6.0], [4.3, 0.8, 3.0]],
  Radiology: [[-5.8, 2.0, -0.6], [-3.0, 1.0, -4.6]],
};

const DEPARTMENTS = [
  { text: 'RECEPTION', colour: '#00796b', position: [-4.3, 2.55, 3.4] },
  { text: 'EMERGENCY', colour: '#c62828', position: [4.2, 2.55, 3.4] },
  { text: 'RADIOLOGY', colour: '#283593', position: [-3.6, 2.9, -3.6] },
  { text: 'INPATIENT WARD', colour: '#1565c0', position: [3.6, 2.9, -3.8] },
  { text: 'MATERNITY', colour: '#ad1457', position: [-10.75, 2.9, -11.45] },
  { text: 'PHARMACY', colour: '#2e7d32', position: [-6.0, 2.9, -11.45] },
  { text: 'OPERATING THEATRE', colour: '#00695c', position: [-0.5, 2.9, -11.45] },
  { text: 'STERILE SUPPLY', colour: '#455a64', position: [4.75, 2.9, -11.45] },
  { text: 'LABORATORY', colour: '#4527a0', position: [10.0, 2.9, -11.45] },
  { text: 'AMBULANCE BAY', colour: '#c62828', position: [6.5, 4.2, 9.0] },
];

export function setupViewTools(ctx) {
  const panel = document.createElement('section');
  panel.id = 'panel-view';
  panel.innerHTML = '<h2>View tools</h2>';
  document.querySelector('.sidebar.left').appendChild(panel);

  // ---- Axes ---------------------------------------------------------------------------------------
  const asOverlay = (helper) => {
    helper.material.depthTest = false; // drawn on top of the model so it is never hidden
    helper.renderOrder = 10;
    helper.raycast = () => { }; // clicks go through to the objects
    return helper;
  };
  const worldAxes = asOverlay(new THREE.AxesHelper(WORLD_AXIS_LENGTH));
  const localAxes = asOverlay(new THREE.AxesHelper(LOCAL_AXIS_LENGTH));
  localAxes.name = 'local-axes';
  worldAxes.visible = false;
  worldAxes.position.y = 0.02;
  ctx.scene.add(worldAxes);

  // Letters at the tips of the world axes: red X, green Y, blue Z
  [['X', '#e53935', [WORLD_AXIS_LENGTH + 0.2, 0, 0]], ['Y', '#43a047', [0, WORLD_AXIS_LENGTH + 0.2, 0]],
  ['Z', '#1e88e5', [0, 0, WORLD_AXIS_LENGTH + 0.2]]].forEach(([letter, colour, position]) => {
    const sprite = makeLabel(letter, colour);
    sprite.scale.set(0.3, 0.075, 1);
    sprite.position.set(...position);
    worldAxes.add(sprite);
  });

  let axesOn = false;
  const attachLocalAxes = () => {
    localAxes.removeFromParent();
    if (axesOn && ctx.selected) ctx.selected.add(localAxes);
  };
  ctx.onSelect(attachLocalAxes);

  const axesButton = addButton('panel-view', 'Axes: off (X)', () => {
    axesOn = !axesOn;
    worldAxes.visible = axesOn;
    axesButton.textContent = `Axes: ${axesOn ? 'on' : 'off'} (X)`;
    attachLocalAxes();
  });

  // ---- Department labels ----------------------------------------------------------------------------
  const labels = new THREE.Group();
  labels.name = 'department-labels';
  DEPARTMENTS.forEach(({ text, colour, position }) => {
    const sprite = makeLabel(text, colour);
    sprite.position.set(...position);
    labels.add(sprite);
  });
  ctx.scene.add(labels);

  let labelsOn = true;
  const labelsButton = addButton('panel-view', 'Labels: on (L)', () => {
    labelsOn = !labelsOn;
    labels.visible = labelsOn;
    labelsButton.textContent = `Labels: ${labelsOn ? 'on' : 'off'} (L)`;
  });

  // ---- Projection and CT scan ---------------------------------------------------------------------
  const toggleProjection = () => {
    const other = [...document.querySelectorAll('#panel-projection button')].find((b) => !b.disabled);
    if (other) other.click();
  };
  addButton('panel-view', 'Projection (P)', toggleProjection);
  const scanButton = addButton('panel-view', 'CT scan (C)', () => ctx.extras?.toggleScan());

  ctx.updates.push(() => {
    const scanning = ctx.extras?.isScanning() ?? false;
    const label = scanning ? 'CT scan running...' : 'CT scan (C)';
    if (scanButton.textContent !== label) scanButton.textContent = label;
    scanButton.disabled = scanning;
  });

  // ---- Go-to menu: flies the camera to a department -------------------------------------------------------
  const goTo = document.createElement('select');
  goTo.style.cssText = 'display:block;width:100%;margin:6px 0';
  goTo.innerHTML = `<option value="">Go to...</option>${Object.keys(PLACES).map((n) => `<option>${n}</option>`).join('')}`;
  panel.appendChild(goTo);
  let flight = null;
  goTo.addEventListener('change', () => {
    const place = PLACES[goTo.value];
    goTo.blur();
    if (!place) return;
    flight = {
      t: 0,
      fromPosition: ctx.camera.position.clone(),
      fromTarget: ctx.controls.target.clone(),
      toPosition: new THREE.Vector3(...place[0]),
      toTarget: new THREE.Vector3(...place[1]),
    };
    goTo.value = '';
  });
  ctx.updates.push((delta) => {
    if (!flight) return;
    flight.t = Math.min(1, flight.t + delta / 1.2);
    const k = flight.t * flight.t * (3 - 2 * flight.t); // smoothstep
    ctx.camera.position.lerpVectors(flight.fromPosition, flight.toPosition, k);
    ctx.controls.target.lerpVectors(flight.fromTarget, flight.toTarget, k);
    ctx.controls.update();
    if (flight.t >= 1) flight = null;
  });

  const doorsButton = addButton('panel-view', 'ER doors: auto (O)', () => {
    ctx.extras?.toggleDoors();
    doorsButton.textContent = ctx.extras?.doorsOpen() ? 'ER doors: held open (O)' : 'ER doors: auto (O)';
  });

  addText('panel-view',
    'Axes: long = world, short = local\n'
    + 'Red X  Green Y  Blue Z\n'
    + 'Select an object to see its local axes\n'
    + 'Keys: P projection  X axes\n'
    + '      L labels  C CT scan\n'
    + '      O ER doors');

  // ---- Keyboard shortcuts ---------------------------------------------------------------------------
  window.addEventListener('keydown', (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    const typing = target instanceof HTMLElement
      && (target.isContentEditable || ['TEXTAREA', 'SELECT'].includes(target.tagName)
        || (target.tagName === 'INPUT' && !['range', 'checkbox', 'button'].includes(target.type)));
    if (typing) return;
    if (event.code === 'KeyP') toggleProjection();
    else if (event.code === 'KeyX') axesButton.click();
    else if (event.code === 'KeyL') labelsButton.click();
    else if (event.code === 'KeyC') scanButton.click();
    else if (event.code === 'KeyO') doorsButton.click();
  });
}