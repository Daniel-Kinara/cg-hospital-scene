// Owner: Esther Kendi, Modeller D (ward details)
// Builds the four ward objects assigned to Member 8 from Three.js primitives:
//   1. Bedside locker  (layout key: 'bedsideLocker')
//   2. Privacy curtain (layout key: 'curtain')
//   3. Handwash sink   (layout key: 'sink')
//   4. Pedal waste bin (layout key: 'wasteBin')
//
// Conventions:
//   - Units are metres (1 unit = 1 m); +Y is up; y = 0 is the floor plane.
//   - Each object's local origin sits at the floor base centre (0, 0, 0), front facing +Z.
//   - Hierarchical sub-groups use clean local pivots so Members 10, 11, and 12 can
//     traverse, re-material, raycast-select, and animate parts predictably.

import * as THREE from 'three';
import { material, place, tag } from '../core/helpers.js';

const OWNER = 'Member 8';

function createWardMaterials() {
  return {
    cabinetPaint: material(0xeaf0f4, { name: 'ward-cabinet-paint', roughness: 0.55, metalness: 0.05 }),
    warmLaminate: material(0xd7bfa0, { name: 'ward-laminate', roughness: 0.45, metalness: 0.02 }),
    brushedSteel: material(0xbcc6d0, { name: 'ward-steel', roughness: 0.3, metalness: 0.8 }),
    darkRubber: material(0x2a2f35, { name: 'ward-rubber', roughness: 0.85, metalness: 0.05 }),
    ceramicWhite: material(0xf7fafc, { name: 'ward-ceramic', roughness: 0.22, metalness: 0.04 }),
    curtainFabric: material(0x88b7c7, {
      name: 'ward-curtain-fabric',
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    curtainRing: material(0xdde4ea, { name: 'ward-curtain-ring', roughness: 0.4, metalness: 0.2 }),
    binBody: material(0xd8dfe6, { name: 'ward-bin-body', roughness: 0.42, metalness: 0.25 }),
    binLiner: material(0x3a4149, {
      name: 'ward-bin-liner',
      roughness: 0.78,
      metalness: 0.05,
      side: THREE.DoubleSide,
    }),
    clinicalYellow: material(0xe9b44c, { name: 'ward-clinical-lid', roughness: 0.4, metalness: 0.08 }),
    carafeBlue: material(0x7ec4cf, { name: 'ward-carafe', roughness: 0.2, metalness: 0.05 }),
    chartSlate: material(0x384654, { name: 'ward-clipboard', roughness: 0.6, metalness: 0.05 }),
    paperWhite: material(0xfafafa, { name: 'ward-paper', roughness: 0.8, metalness: 0.0 }),
    soapTeal: material(0x4ea898, { name: 'ward-soap-dispenser', roughness: 0.35, metalness: 0.05 }),
  };
}

function makeMesh(geometry, mat, position = [0, 0, 0], name = '') {
  const m = new THREE.Mesh(geometry, mat);
  m.position.set(...position);
  m.castShadow = true;
  m.receiveShadow = true;
  if (name) m.name = name;
  return m;
}

function makeBox(size, mat, position = [0, 0, 0], name = '') {
  return makeMesh(new THREE.BoxGeometry(...size), mat, position, name);
}

function makeCylinder(
  radiusTop,
  radiusBottom,
  height,
  mat,
  position = [0, 0, 0],
  segments = 20,
  openEnded = false,
  name = '',
) {
  return makeMesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments, 1, openEnded),
    mat,
    position,
    name,
  );
}

/**
 * Builds a bedside locker (0.50 m W x 0.75 m H x 0.48 m D) with castors,
 * cabinet frame, sliding drawer, hinged cupboard door, and tabletop props.
 */
export function createBedsideLocker(mats = createWardMaterials()) {
  const locker = tag(
    new THREE.Group(),
    'Bedside locker',
    'Mobile bedside cabinet with sliding drawer, hinged cupboard, carafe, cup, and patient chart',
    OWNER,
  );

  // 1. Castors (y: 0.00 -> 0.06 m)
  const castors = new THREE.Group();
  castors.name = 'locker-castors';
  const castorCoords = [
    [-0.19, -0.17],
    [0.19, -0.17],
    [-0.19, 0.17],
    [0.19, 0.17],
  ];
  castorCoords.forEach(([cx, cz], idx) => {
    const unit = new THREE.Group();
    unit.name = `locker-castor-${idx + 1}`;
    unit.position.set(cx, 0, cz);

    const wheel = makeCylinder(0.024, 0.024, 0.018, mats.darkRubber, [0, 0.024, 0], 12);
    wheel.rotation.z = Math.PI / 2;
    const stem = makeCylinder(0.011, 0.014, 0.026, mats.brushedSteel, [0, 0.049, 0], 10);
    unit.add(wheel, stem);
    castors.add(unit);
  });

  // 2. Main cabinet frame + gallery top (y: 0.06 -> 0.75 m)
  const body = new THREE.Group();
  body.name = 'locker-cabinet-body';
  body.add(
    makeBox([0.46, 0.03, 0.44], mats.cabinetPaint, [0, 0.075, 0], 'locker-plinth'),
    makeBox([0.024, 0.61, 0.44], mats.cabinetPaint, [-0.218, 0.395, 0], 'locker-side-left'),
    makeBox([0.024, 0.61, 0.44], mats.cabinetPaint, [0.218, 0.395, 0], 'locker-side-right'),
    makeBox([0.412, 0.61, 0.02], mats.cabinetPaint, [0, 0.395, -0.21], 'locker-back'),
    makeBox([0.412, 0.02, 0.41], mats.cabinetPaint, [0, 0.1, -0.005], 'locker-shelf-bottom'),
    makeBox([0.412, 0.02, 0.41], mats.cabinetPaint, [0, 0.5, -0.005], 'locker-shelf-mid'),
    makeBox([0.5, 0.028, 0.48], mats.warmLaminate, [0, 0.714, 0], 'locker-top'),
    // Raised gallery rails along back and sides of tabletop
    makeBox([0.5, 0.022, 0.018], mats.warmLaminate, [0, 0.739, -0.231], 'locker-rail-back'),
    makeBox([0.018, 0.022, 0.462], mats.warmLaminate, [-0.241, 0.739, 0.009], 'locker-rail-left'),
    makeBox([0.018, 0.022, 0.462], mats.warmLaminate, [0.241, 0.739, 0.009], 'locker-rail-right'),
  );

  // 3. Sliding drawer (local origin at drawer centre; translate +Z to pull open)
  const drawer = new THREE.Group();
  drawer.name = 'locker-drawer';
  drawer.position.set(0, 0.6, 0);
  const drawerHandle = makeCylinder(0.007, 0.007, 0.15, mats.brushedSteel, [0, 0.01, 0.245], 10);
  drawerHandle.rotation.z = Math.PI / 2;
  const drawerPostL = makeCylinder(0.006, 0.006, 0.02, mats.brushedSteel, [-0.055, 0.01, 0.235], 8);
  drawerPostL.rotation.x = Math.PI / 2;
  const drawerPostR = makeCylinder(0.006, 0.006, 0.02, mats.brushedSteel, [0.055, 0.01, 0.235], 8);
  drawerPostR.rotation.x = Math.PI / 2;
  drawer.add(
    makeBox([0.408, 0.175, 0.02], mats.warmLaminate, [0, 0, 0.215], 'locker-drawer-front'),
    makeBox([0.38, 0.014, 0.36], mats.cabinetPaint, [0, -0.075, 0.025], 'locker-drawer-bottom'),
    makeBox([0.014, 0.12, 0.36], mats.cabinetPaint, [-0.183, -0.015, 0.025], 'locker-drawer-left'),
    makeBox([0.014, 0.12, 0.36], mats.cabinetPaint, [0.183, -0.015, 0.025], 'locker-drawer-right'),
    makeBox([0.352, 0.12, 0.014], mats.cabinetPaint, [0, -0.015, -0.148], 'locker-drawer-back'),
    drawerHandle,
    drawerPostL,
    drawerPostR,
  );

  // 4. Hinged lower cupboard door (pivot on left hinge edge; rotate Y < 0 to swing open)
  const doorPivot = new THREE.Group();
  doorPivot.name = 'locker-door-pivot';
  doorPivot.position.set(-0.204, 0.3, 0.215);
  const doorPostTop = makeCylinder(0.006, 0.006, 0.02, mats.brushedSteel, [0.365, 0.1, 0.02], 8);
  doorPostTop.rotation.x = Math.PI / 2;
  const doorPostBot = makeCylinder(0.006, 0.006, 0.02, mats.brushedSteel, [0.365, 0.02, 0.02], 8);
  doorPostBot.rotation.x = Math.PI / 2;
  doorPivot.add(
    makeBox([0.408, 0.37, 0.02], mats.warmLaminate, [0.204, 0, 0], 'locker-door-panel'),
    makeCylinder(0.007, 0.007, 0.12, mats.brushedSteel, [0.365, 0.06, 0.03], 10, false, 'locker-door-handle'),
    doorPostTop,
    doorPostBot,
  );

  // 5. Tabletop props (sitting on y = 0.728 m)
  const props = new THREE.Group();
  props.name = 'locker-tabletop-props';
  props.position.set(0, 0.728, 0);

  const carafe = new THREE.Group();
  carafe.name = 'locker-carafe';
  carafe.position.set(-0.12, 0, -0.06);
  const carafeHandle = makeMesh(
    new THREE.TorusGeometry(0.032, 0.006, 8, 12, Math.PI),
    mats.carafeBlue,
    [-0.044, 0.08, 0],
    'carafe-handle',
  );
  carafeHandle.rotation.z = Math.PI / 2;
  carafe.add(
    makeCylinder(0.042, 0.054, 0.15, mats.carafeBlue, [0, 0.075, 0], 16, false, 'carafe-body'),
    makeCylinder(0.032, 0.042, 0.025, mats.cabinetPaint, [0, 0.1625, 0], 16, false, 'carafe-lid'),
    carafeHandle,
  );

  const cup = makeCylinder(0.032, 0.025, 0.08, mats.carafeBlue, [-0.02, 0.04, 0.09], 14, false, 'locker-cup');

  const chart = new THREE.Group();
  chart.name = 'locker-patient-chart';
  chart.position.set(0.1, 0, 0.02);
  chart.rotation.y = -0.15;
  chart.add(
    makeBox([0.19, 0.008, 0.26], mats.chartSlate, [0, 0.004, 0], 'chart-board'),
    makeBox([0.165, 0.003, 0.22], mats.paperWhite, [0, 0.0095, 0.01], 'chart-paper'),
    makeBox([0.065, 0.014, 0.024], mats.brushedSteel, [0, 0.013, -0.11], 'chart-clip'),
  );

  props.add(carafe, cup, chart);

  locker.add(castors, body, drawer, doorPivot, props);
  return place(locker, 'bedsideLocker');
}

/**
 * Builds a ceiling-suspended hospital privacy curtain (2.20 m span x 3.20 m ceiling mount)
 * using an aluminium rail, ceiling dropper rods, glider rings, and a sine-pleated fabric mesh.
 */
export function createCurtain(mats = createWardMaterials()) {
  const curtain = tag(
    new THREE.Group(),
    'Curtain',
    'Ceiling-suspended privacy curtain with aluminium track, glider rings, and sine-pleated fabric',
    OWNER,
  );

  // 1. Overhead track and ceiling dropper rods (rail at y = 2.22 m, ceiling at y = 3.20 m)
  const trackAssembly = new THREE.Group();
  trackAssembly.name = 'curtain-track-assembly';
  trackAssembly.add(
    makeBox([2.2, 0.03, 0.044], mats.brushedSteel, [0, 2.22, 0], 'curtain-rail'),
    makeBox([0.02, 0.042, 0.054], mats.brushedSteel, [-1.1, 2.22, 0], 'curtain-stop-left'),
    makeBox([0.02, 0.042, 0.054], mats.brushedSteel, [1.1, 2.22, 0], 'curtain-stop-right'),
  );

  [-0.92, 0, 0.92].forEach((rx, idx) => {
    trackAssembly.add(
      makeCylinder(0.009, 0.009, 0.965, mats.brushedSteel, [rx, 2.7175, 0], 10, false, `curtain-rod-${idx + 1}`),
      makeBox([0.032, 0.035, 0.056], mats.brushedSteel, [rx, 2.235, 0], `curtain-clamp-${idx + 1}`),
      makeCylinder(0.032, 0.032, 0.014, mats.brushedSteel, [rx, 3.193, 0], 12, false, `curtain-flange-${idx + 1}`),
    );
  });

  // 2. Drape assembly pivoted at left edge (-1.06 m) so scaling X draws the curtain open/closed
  const drapePivot = new THREE.Group();
  drapePivot.name = 'curtain-drape-pivot';
  drapePivot.position.set(-1.06, 0, 0);

  const width = 2.12;
  const height = 1.93;
  const pleatGeom = new THREE.PlaneGeometry(width, height, 48, 8);
  const pos = pleatGeom.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = (x + width / 2) / width;
    const v = (y + height / 2) / height;
    const amplitude = 0.024 + (1 - v) * 0.014;
    pos.setZ(i, Math.sin(u * Math.PI * 16) * amplitude);
  }
  pleatGeom.computeVertexNormals();

  const fabricMesh = makeMesh(pleatGeom, mats.curtainFabric, [width / 2, 1.215, 0], 'curtain-pleated-mesh');
  drapePivot.add(fabricMesh);

  // 13 glider rings linking top edge of fabric (y = 2.18 m) to track rail (y = 2.22 m)
  const ringCount = 13;
  const ringGeom = new THREE.TorusGeometry(0.015, 0.0032, 8, 12);
  for (let i = 0; i < ringCount; i += 1) {
    const localX = 0.04 + (i / (ringCount - 1)) * (width - 0.08);
    const u = localX / width;
    const waveZ = Math.sin(u * Math.PI * 16) * 0.012;
    const ring = makeMesh(ringGeom, mats.curtainRing, [localX, 2.195, waveZ], `curtain-ring-${i + 1}`);
    ring.rotation.y = Math.PI / 2;
    drapePivot.add(ring);
  }

  curtain.add(trackAssembly, drapePivot);
  return place(curtain, 'curtain');
}

/**
 * Builds a clinical handwash sink vanity (0.60 m W x 1.08 m H x 0.45 m D) with
 * under-sink cabinet, four-piece recessed counter deck, basin with drain, gooseneck tap,
 * elbow-operated mixer lever, and soap dispenser.
 */
export function createSink(mats = createWardMaterials()) {
  const sink = tag(
    new THREE.Group(),
    'Sink',
    'Clinical handwash unit with storage cabinet, recessed ceramic basin, gooseneck tap, and soap dispenser',
    OWNER,
  );

  // 1. Under-sink cabinet (y: 0.00 -> 0.82 m)
  const cabinet = new THREE.Group();
  cabinet.name = 'sink-cabinet';
  cabinet.add(
    makeBox([0.54, 0.08, 0.37], mats.darkRubber, [0, 0.04, -0.015], 'sink-plinth'),
    makeBox([0.58, 0.74, 0.42], mats.cabinetPaint, [0, 0.45, -0.005], 'sink-cabinet-body'),
    makeBox([0.268, 0.68, 0.018], mats.cabinetPaint, [-0.142, 0.45, 0.214], 'sink-door-left'),
    makeBox([0.268, 0.68, 0.018], mats.cabinetPaint, [0.142, 0.45, 0.214], 'sink-door-right'),
  );
  [-0.036, 0.036].forEach((hx, idx) => {
    const postTop = makeCylinder(0.005, 0.005, 0.018, mats.brushedSteel, [hx, 0.6, 0.227], 8);
    postTop.rotation.x = Math.PI / 2;
    const postBot = makeCylinder(0.005, 0.005, 0.018, mats.brushedSteel, [hx, 0.52, 0.227], 8);
    postBot.rotation.x = Math.PI / 2;
    cabinet.add(
      makeCylinder(0.006, 0.006, 0.14, mats.brushedSteel, [hx, 0.56, 0.236], 10, false, `sink-handle-${idx + 1}`),
      postTop,
      postBot,
    );
  });

  // 2. Countertop deck (4 strips framing the recessed 0.40 x 0.29 m basin cutout) + backsplash
  const counter = new THREE.Group();
  counter.name = 'sink-counter';
  counter.add(
    makeBox([0.6, 0.04, 0.115], mats.ceramicWhite, [0, 0.84, -0.1675], 'counter-back'),
    makeBox([0.6, 0.04, 0.045], mats.ceramicWhite, [0, 0.84, 0.2025], 'counter-front'),
    makeBox([0.1, 0.04, 0.29], mats.ceramicWhite, [-0.25, 0.84, 0.035], 'counter-left'),
    makeBox([0.1, 0.04, 0.29], mats.ceramicWhite, [0.25, 0.84, 0.035], 'counter-right'),
    makeBox([0.6, 0.16, 0.024], mats.ceramicWhite, [0, 0.94, -0.213], 'counter-backsplash'),
  );

  // 3. Recessed basin + stainless drain strainer (y: 0.72 -> 0.863 m)
  const basin = new THREE.Group();
  basin.name = 'sink-basin';
  basin.add(
    makeBox([0.4, 0.018, 0.29], mats.ceramicWhite, [0, 0.729, 0.035], 'basin-floor'),
    makeBox([0.016, 0.125, 0.29], mats.ceramicWhite, [-0.192, 0.8005, 0.035], 'basin-wall-left'),
    makeBox([0.016, 0.125, 0.29], mats.ceramicWhite, [0.192, 0.8005, 0.035], 'basin-wall-right'),
    makeBox([0.368, 0.125, 0.016], mats.ceramicWhite, [0, 0.8005, -0.102], 'basin-wall-back'),
    makeBox([0.368, 0.125, 0.016], mats.ceramicWhite, [0, 0.8005, 0.172], 'basin-wall-front'),
    makeCylinder(0.028, 0.028, 0.006, mats.brushedSteel, [0, 0.74, 0.015], 16, false, 'basin-strainer'),
    makeCylinder(0.015, 0.015, 0.007, mats.darkRubber, [0, 0.741, 0.015], 12, false, 'basin-drain-hole'),
  );

  // 4. Gooseneck clinical tap + elbow lever pivot (mounted at y = 0.86, z = -0.155)
  const tap = new THREE.Group();
  tap.name = 'sink-tap';
  tap.position.set(0, 0.86, -0.155);

  const gooseneck = makeMesh(
    new THREE.TorusGeometry(0.068, 0.011, 10, 16, Math.PI),
    mats.brushedSteel,
    [0, 0.154, 0.068],
    'tap-gooseneck',
  );
  gooseneck.rotation.y = Math.PI / 2;

  const leverPivot = new THREE.Group();
  leverPivot.name = 'sink-tap-lever-pivot';
  leverPivot.position.set(0.032, 0.05, 0);
  const valveHub = makeCylinder(0.011, 0.011, 0.032, mats.brushedSteel, [-0.012, 0, 0], 10);
  valveHub.rotation.z = Math.PI / 2;
  const leverArm = makeCylinder(0.006, 0.008, 0.1, mats.brushedSteel, [0.004, 0.038, 0.03], 10);
  leverArm.rotation.x = 0.65;
  leverPivot.add(valveHub, leverArm);

  tap.add(
    makeCylinder(0.024, 0.028, 0.014, mats.brushedSteel, [0, 0.007, 0], 16, false, 'tap-flange'),
    makeCylinder(0.013, 0.015, 0.14, mats.brushedSteel, [0, 0.084, 0], 14, false, 'tap-stem'),
    gooseneck,
    makeCylinder(0.012, 0.01, 0.02, mats.brushedSteel, [0, 0.144, 0.136], 12, false, 'tap-aerator'),
    leverPivot,
  );

  // 5. Countertop soap dispenser
  const soap = new THREE.Group();
  soap.name = 'sink-soap-dispenser';
  soap.position.set(-0.22, 0.86, -0.155);
  soap.add(
    makeCylinder(0.03, 0.03, 0.11, mats.soapTeal, [0, 0.055, 0], 14, false, 'soap-bottle'),
    makeCylinder(0.01, 0.01, 0.03, mats.brushedSteel, [0, 0.125, 0], 10, false, 'soap-neck'),
    makeBox([0.014, 0.012, 0.04], mats.brushedSteel, [0, 0.142, 0.014], 'soap-nozzle'),
  );

  sink.add(cabinet, counter, basin, tap, soap);
  return place(sink, 'sink');
}

/**
 * Builds a clinical pedal waste bin (0.34 m diameter x 0.50 m H) with an open hollow
 * cylindrical body, dark inner liner, rolled rim collar, foot pedal, and hinged lid.
 */
export function createWasteBin(mats = createWardMaterials()) {
  const bin = tag(
    new THREE.Group(),
    'Waste bin',
    'Clinical pedal waste bin with open cylindrical shell, inner liner, foot pedal, and hinged lid',
    OWNER,
  );

  // 1. Open cylindrical bin body + pedal mechanism
  const body = new THREE.Group();
  body.name = 'waste-bin-body';

  const rimCollar = makeMesh(
    new THREE.TorusGeometry(0.153, 0.01, 10, 24),
    mats.brushedSteel,
    [0, 0.453, 0],
    'bin-rim-collar',
  );
  rimCollar.rotation.x = Math.PI / 2;

  const pedalPivot = new THREE.Group();
  pedalPivot.name = 'waste-bin-pedal-pivot';
  pedalPivot.position.set(0, 0.022, 0.168);
  pedalPivot.add(makeBox([0.082, 0.012, 0.052], mats.brushedSteel, [0, 0.004, 0.028], 'bin-pedal-plate'));

  body.add(
    makeCylinder(0.154, 0.16, 0.018, mats.darkRubber, [0, 0.009, 0], 24, false, 'bin-base'),
    makeCylinder(0.158, 0.148, 0.435, mats.binBody, [0, 0.2355, 0], 24, true, 'bin-outer-shell'),
    makeCylinder(0.148, 0.138, 0.43, mats.binLiner, [0, 0.238, 0], 24, true, 'bin-inner-liner'),
    makeCylinder(0.138, 0.138, 0.01, mats.binLiner, [0, 0.023, 0], 20, false, 'bin-liner-floor'),
    rimCollar,
    makeBox([0.088, 0.024, 0.036], mats.darkRubber, [0, 0.012, 0.158], 'bin-pedal-housing'),
    pedalPivot,
    makeCylinder(0.0055, 0.0055, 0.415, mats.brushedSteel, [0, 0.232, -0.16], 8, false, 'bin-push-rod'),
    makeBox([0.062, 0.028, 0.024], mats.darkRubber, [0, 0.452, -0.158], 'bin-hinge-block'),
  );

  // 2. Hinged lid pivoted at rear hinge (slightly ajar by -0.22 rad to show open cylinder)
  const lidPivot = new THREE.Group();
  lidPivot.name = 'waste-bin-lid-pivot';
  lidPivot.position.set(0, 0.464, -0.156);
  lidPivot.rotation.x = -0.22;
  lidPivot.add(
    makeCylinder(0.164, 0.168, 0.022, mats.clinicalYellow, [0, 0.011, 0.156], 24, false, 'bin-lid-skirt'),
    makeCylinder(0.132, 0.164, 0.024, mats.clinicalYellow, [0, 0.034, 0.156], 24, false, 'bin-lid-dome'),
    makeBox([0.058, 0.01, 0.022], mats.brushedSteel, [0, 0.022, 0.315], 'bin-lid-tab'),
  );

  bin.add(body, lidPivot);
  return place(bin, 'wasteBin');
}

/**
 * Metadata describing the ward zone hierarchy, dimensions, and interactive pivots.
 */
export function getWardMetadata() {
  return {
    zone: 'ward-zone',
    owner: OWNER,
    units: 'metres',
    originConvention: 'floor-base-centre (y = 0), front faces +Z',
    objects: [
      {
        key: 'bedsideLocker',
        name: 'Bedside locker',
        dimensionsM: [0.5, 0.75, 0.48],
        pivots: ['locker-drawer', 'locker-door-pivot'],
      },
      {
        key: 'curtain',
        name: 'Curtain',
        dimensionsM: [2.2, 3.2, 0.08],
        pivots: ['curtain-drape-pivot'],
      },
      {
        key: 'sink',
        name: 'Sink',
        dimensionsM: [0.6, 1.08, 0.45],
        pivots: ['sink-tap-lever-pivot'],
      },
      {
        key: 'wasteBin',
        name: 'Waste bin',
        dimensionsM: [0.34, 0.52, 0.35],
        pivots: ['waste-bin-lid-pivot', 'waste-bin-pedal-pivot'],
      },
    ],
  };
}

/**
 * Builds the complete ward details zone group and attaches metadata in userData.
 */
export function buildWard() {
  const mats = createWardMaterials();
  const zone = new THREE.Group();
  zone.name = 'ward-zone';
  zone.userData.wardMetadata = getWardMetadata();

  zone.add(
    createBedsideLocker(mats),
    createCurtain(mats),
    createSink(mats),
    createWasteBin(mats),
  );

  return zone;
}
