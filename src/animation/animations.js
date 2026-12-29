// Owner: Member 12, Animation and polish
//
// What this file does
//   1. Animation clock    ctx.animation = { paused, speed, dt, time }. Every animation reads dt and time
//                         from here, so Pause and the speed slider stop or slow ALL animations
//                         (this file's and the CT scan / ECG in extrasAnimation.js) but never the camera.
//   2. Sliding door       two panels slide apart, eased with THREE.MathUtils.damp. Button, key O,
//                         and an optional "auto-open when the camera is near" mode.
//   3. Ceiling fan        'fan-rotor' spins with delta time; speed Off / Low / High changes smoothly. Key F.
//   4. Monitor blink      'monitor-screen' pulses using the animation time.
//   5. Pause / speed      key K.
//   6. Demo tour          the camera flies through every department (key T). Useful for the video.
//   7. FPS readout        FPS, frame time, draw calls, triangles, with colour coding.
//   8. Benchmark          measures FPS with shadows ON and then OFF (uses Member 10's Shadows checkbox).
//   9. Backup media       PNG screenshot and WebM video recording of the canvas.
//
// Why delta time? A laptop at 144 fps and a laptop at 30 fps must show the same speed.
// "position += speed * dt" moves the same distance per SECOND whatever the frame rate.
import * as THREE from 'three';
import { addButton, addText } from '../ui/dom.js';

const PANEL = 'panel-animation';
const MAX_FRAME_SECONDS = 0.1; // after a hidden tab, one huge delta would make everything jump

// ---- Door ---------------------------------------------------------------------------------------
const DOOR_TRAVEL = 0.8;        // metres each panel slides (one panel width)
const DOOR_DAMP = 4;            // higher = faster; the door covers 98 % of the distance in about 1 s
const DOOR_OPEN_DISTANCE = 3.5; // auto mode: open when the camera is closer than this (metres)
const DOOR_CLOSE_DISTANCE = 5;  // ...and close again beyond this (the gap stops flickering)
const DOOR_POSITION = new THREE.Vector2(0, 6); // x, z of the doorway

// ---- Fan ----------------------------------------------------------------------------------------
const FAN_LEVELS = [['Off', 0], ['Low', 4], ['High', 12]]; // radians per second
const FAN_DAMP = 1.2; // spin-up and spin-down inertia

// ---- Monitor ------------------------------------------------------------------------------------
const BLINK_PERIOD = 2;                  // seconds for one full blink
const BLINK_LOW = 0.12;                  // glow when "off"
const BLINK_HIGH = 0.9;                  // glow when "on"

// ---- Demo tour ----------------------------------------------------------------------------------
// position and target of the camera, seconds to travel there, seconds to stay.
// Keep camera y >= target y: Member 3 limits the polar angle, so the camera cannot look upwards.
const ANNEX_TOUR = [
  { name: 'North wing corridor', position: [0, 2.3, -5.3], target: [0, 1.1, -7.3], travel: 5, hold: 3 },
  ...[
    ['Maternity and neonatal', -10.75],
    ['Pharmacy', -6.0],
    ['Operating theatre', -0.5],
    ['Sterile supply', 4.75],
    ['Pathology laboratory', 10.0],
  ].flatMap(([name, x]) => [
    { name: `${name}: corridor entrance`, position: [x, 1.9, -7.25], target: [x, 1.1, -8.35], travel: 3, hold: 1 },
    { name, position: [x, 2.0, -9.05], target: [x, 1.0, -11.5], travel: 3, hold: 3 },
    { name: `Return to corridor from ${name}`, position: [x, 1.9, -7.25], target: [x, 1.1, -8.35], travel: 3, hold: 1 },
  ]),
  { name: 'Emergency exit route', position: [11.9, 2.0, -7.25], target: [13.0, 1.1, -7.25], travel: 3, hold: 1 },
  { name: 'Fire exit outside', position: [15.2, 2.0, -7.25], target: [13.0, 1.1, -7.25], travel: 3, hold: 3 },
];

const TOUR = [
  { name: 'Main entrance', position: [0, 2.0, 11.5], target: [0, 1.5, 6], travel: 3, hold: 3, door: true },
  { name: 'Reception hall', position: [0, 1.8, 5.2], target: [0, 1.3, -3], travel: 4, hold: 3 },
  { name: 'Reception desk', position: [1.6, 2.0, 0.6], target: [-4.5, 0.8, 3.2], travel: 4, hold: 3, door: false },
  { name: "Nurses' station", position: [2.5, 2.2, 4.4], target: [-0.6, 0.9, 1.3], travel: 4, hold: 3 },
  { name: 'Emergency bay', position: [1.2, 2.8, 5.8], target: [4.2, 0.5, 3.2], travel: 4, hold: 3 },
  { name: 'Radiology: CT scan', position: [1.2, 2.2, -0.2], target: [-3.4, 0.9, -4.6], travel: 4, hold: 9, scan: true },
  { name: 'Inpatient ward', position: [0.8, 2.3, 0.4], target: [3.9, 0.8, -4], travel: 4, hold: 4 },
  { name: 'Ceiling fan', position: [3.4, 3.05, 1.2], target: [0, 3.0, -1.5], travel: 4, hold: 4 },
  { name: 'Overview', position: [9, 8, 12], target: [0, 0, 0], travel: 5, hold: 3 },
  ...ANNEX_TOUR,
  { name: 'Full hospital overview', position: [17, 13, 18], target: [0, 0, -4], travel: 6, hold: 4 },
];

// ---- Benchmark ----------------------------------------------------------------------------------
const BENCH_WARMUP = 2.5;  // seconds ignored after switching (shader recompile hitch)
const BENCH_SECONDS = 4;   // seconds measured for each setting

const smoothstep = (t) => t * t * (3 - 2 * t);
const pad = (n) => String(n).padStart(2, '0');
const stamp = () => {
  const d = new Date();
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
};

function download(blob, filename) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

export function setupAnimations(ctx) {
  // ======================================================================================
  // 1. Animation clock
  // ======================================================================================
  const clock = { paused: false, speed: 1, dt: 0, time: 0 };
  ctx.animation = clock;

  // ======================================================================================
  // 2. Sliding door
  // ======================================================================================
  const panels = ['door-panel-left', 'door-panel-right']
    .map((name) => ctx.world.getObjectByName(name))
    .filter(Boolean)
    .map((mesh) => ({ mesh, closedX: mesh.position.x, direction: Math.sign(mesh.position.x) || 1 }));

  const door = { target: 0, amount: 0, auto: false };
  let doorButton;
  let autoBox;

  function setDoor(open) {
    door.target = open ? 1 : 0;
    if (doorButton) doorButton.textContent = open ? 'Close door (O)' : 'Open door (O)';
  }

  function updateDoor(dt) {
    if (door.auto) {
      const camera = ctx.camera.position;
      const distance = Math.hypot(camera.x - DOOR_POSITION.x, camera.z - DOOR_POSITION.y);
      if (distance < DOOR_OPEN_DISTANCE && door.target === 0) setDoor(true);
      else if (distance > DOOR_CLOSE_DISTANCE && door.target === 1) setDoor(false);
    }
    // damp(current, target, lambda, dt) = exponential smoothing that does not depend on frame rate
    door.amount = THREE.MathUtils.damp(door.amount, door.target, DOOR_DAMP, dt);
    if (Math.abs(door.amount - door.target) < 0.0005) door.amount = door.target; // stop the tiny tail
    panels.forEach(({ mesh, closedX, direction }) => {
      mesh.position.x = closedX + direction * DOOR_TRAVEL * door.amount;
    });
  }

  // ======================================================================================
  // 3. Ceiling fan
  // ======================================================================================
  const rotors = [];
  ctx.world.traverse((node) => { if (node.userData.spinFan) rotors.push(node); });
  let fanLevel = 1; // starts on Low
  let fanSpeed = FAN_LEVELS[fanLevel][1];
  let fanButton;

  function cycleFan() {
    fanLevel = (fanLevel + 1) % FAN_LEVELS.length;
    fanButton.textContent = `Fan: ${FAN_LEVELS[fanLevel][0]} (F)`;
  }

  function updateFan(dt) {
    if (!rotors.length) return;
    fanSpeed = THREE.MathUtils.damp(fanSpeed, FAN_LEVELS[fanLevel][1], FAN_DAMP, dt);
    rotors.forEach((rotor) => { rotor.rotation.y += fanSpeed * dt; }); // all room fans share one speed control
  }

  // ======================================================================================
  // 4. Monitor blink
  // ======================================================================================
  const screens = [];
  ctx.world.traverse((node) => {
    if (!node.isMesh || !node.material) return;
    if (/screen|display|viewer/i.test(node.name) && node.material.emissive) {
      screens.push({ material: node.material, phase: screens.length * 0.19 });
    }
  });

  function updateMonitor(time) {
    screens.forEach(({ material, phase }) => {
      const wave = 0.5 + 0.5 * Math.sin((time / BLINK_PERIOD + phase) * Math.PI * 2);
      const blink = smoothstep(THREE.MathUtils.clamp((wave - 0.35) / 0.3, 0, 1));
      material.emissiveIntensity = THREE.MathUtils.lerp(BLINK_LOW, BLINK_HIGH, blink);
    });
  }

  // ======================================================================================
  // 5. Panel: pause, speed
  // ======================================================================================
  const panel = document.getElementById(PANEL);

  const pauseButton = addButton(PANEL, 'Pause (K)', () => setPaused(!clock.paused));
  function setPaused(paused) {
    clock.paused = paused;
    pauseButton.textContent = paused ? 'Resume (K)' : 'Pause (K)';
  }

  doorButton = addButton(PANEL, 'Open door (O)', () => setDoor(door.target === 0));
  fanButton = addButton(PANEL, `Fan: ${FAN_LEVELS[fanLevel][0]} (F)`, cycleFan);

  const autoRow = document.createElement('label');
  autoRow.style.display = 'block';
  autoBox = document.createElement('input');
  autoBox.type = 'checkbox';
  autoBox.addEventListener('input', () => {
    door.auto = autoBox.checked;
    doorButton.disabled = door.auto;
  });
  autoRow.append(autoBox, ' Door opens by itself near the camera');
  panel.append(autoRow);

  const speedRow = document.createElement('label');
  speedRow.style.display = 'block';
  const speedValue = document.createElement('span');
  speedValue.textContent = '1.0x';
  const speedInput = document.createElement('input');
  Object.assign(speedInput, { type: 'range', min: 0.25, max: 2, step: 0.25, value: 1 });
  speedInput.addEventListener('input', () => {
    clock.speed = Number(speedInput.value);
    speedValue.textContent = `${clock.speed.toFixed(2).replace(/0$/, '')}x`;
  });
  speedInput.addEventListener('change', () => speedInput.blur()); // hand the keyboard back to W A S D
  speedRow.append('Animation speed ', speedValue, document.createElement('br'), speedInput);
  panel.append(speedRow);

  // ======================================================================================
  // 6. Demo tour
  // ======================================================================================
  const tour = { running: false, step: 0, phase: 'travel', t: 0, from: null };
  const tourText = addText(PANEL, '');
  let tourButton;

  function stopTour(message = '') {
    if (!tour.running) return;
    tour.running = false;
    tourButton.textContent = 'Demo tour (T)';
    tourText.textContent = message;
  }

  function beginLeg() {
    tour.from = { position: ctx.camera.position.clone(), target: ctx.controls.target.clone() };
    tour.phase = 'travel';
    tour.t = 0;
    const step = TOUR[tour.step];
    if (step.door !== undefined) setDoor(step.door);
    tourText.textContent = `Tour ${tour.step + 1}/${TOUR.length}: ${step.name}`;
  }

  function startTour() {
    if (!ctx.controls) return;
    if (ctx.camera.isOrthographicCamera) { // the tour needs the perspective camera
      [...document.querySelectorAll('#panel-projection button')]
        .find((button) => button.textContent.trim() === 'Perspective')?.click();
    }
    setPaused(false);
    tour.running = true;
    tour.step = 0;
    tourButton.textContent = 'Stop tour (T)';
    beginLeg();
  }

  function updateTour(dt) {
    if (!tour.running) return;
    const step = TOUR[tour.step];
    tour.t += dt;
    if (tour.phase === 'travel') {
      const k = smoothstep(Math.min(tour.t / step.travel, 1));
      ctx.camera.position.lerpVectors(tour.from.position, new THREE.Vector3(...step.position), k);
      ctx.controls.target.lerpVectors(tour.from.target, new THREE.Vector3(...step.target), k);
      ctx.controls.update();
      if (tour.t >= step.travel) {
        tour.phase = 'hold';
        tour.t = 0;
        if (step.scan) ctx.extras?.toggleScan();
      }
    } else if (tour.t >= step.hold) {
      tour.step += 1;
      if (tour.step >= TOUR.length) {
        setDoor(false);
        stopTour('Tour finished');
      } else {
        beginLeg();
      }
    }
  }

  tourButton = addButton(PANEL, 'Demo tour (T)', () => (tour.running ? stopTour('Tour stopped') : startTour()));
  // Touching the scene yourself ends the tour
  const canvas = ctx.renderer.domElement;
  ['pointerdown', 'wheel'].forEach((type) => canvas.addEventListener(type, () => stopTour('Tour stopped')));
  window.addEventListener('keydown', (event) => {
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      stopTour('Tour stopped');
    }
  });

  // ======================================================================================
  // 7. FPS readout
  // ======================================================================================
  const fpsLine = document.createElement('div');
  fpsLine.style.cssText = 'font-weight:700;font-size:15px;margin-top:6px';
  panel.append(fpsLine);
  const fpsDetails = addText(PANEL, '');
  const fps = { frames: 0, seconds: 0, history: [] };

  function updateFps(rawDelta) {
    fps.frames += 1;
    fps.seconds += rawDelta;
    if (fps.seconds < 0.5) return;
    const value = fps.frames / fps.seconds;
    fps.history.push(value);
    if (fps.history.length > 6) fps.history.shift();
    fps.frames = 0;
    fps.seconds = 0;

    const info = ctx.renderer.info;
    const lowest = Math.min(...fps.history);
    fpsLine.textContent = `${value.toFixed(0)} FPS  (${(1000 / value).toFixed(1)} ms)`;
    fpsLine.style.color = value >= 50 ? '#4cd964' : value >= 30 ? '#ffb703' : '#ff5a5f';
    fpsDetails.textContent = [
      `Lowest of last 3 s: ${lowest.toFixed(0)} FPS`,
      `Draw calls: ${info.render.calls}   Triangles: ${info.render.triangles.toLocaleString()}`,
      `Geometries: ${info.memory.geometries}   Textures: ${info.memory.textures}`,
      `Shadows: ${shadowsOn() ? 'on' : 'off'}   Canvas: ${canvas.width}x${canvas.height}`,
    ].join('\n');
  }

  // Member 10's "Shadows" checkbox is the single place that decides whether shadows are drawn
  const shadowBox = () => [...document.querySelectorAll('#panel-lighting label')]
    .find((label) => label.textContent.trim().startsWith('Shadows'))?.querySelector('input');
  const shadowsOn = () => shadowBox()?.checked ?? false;
  function setShadows(on) {
    const box = shadowBox();
    if (!box) return;
    box.checked = on;
    box.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // ======================================================================================
  // 8. Benchmark: FPS with shadows on and off
  // ======================================================================================
  const bench = { running: false, phase: 0, t: 0, frames: 0, worst: 0, results: [], restore: true };
  const benchText = addText(PANEL, '');
  let benchButton;

  function gpuName() {
    const gl = ctx.renderer.getContext();
    const extension = gl.getExtension('WEBGL_debug_renderer_info');
    return extension ? gl.getParameter(extension.UNMASKED_RENDERER_WEBGL) : 'unknown (browser hides it)';
  }

  function startBenchmark() {
    if (bench.running || !shadowBox()) {
      if (!shadowBox()) benchText.textContent = 'Shadows checkbox not found in the Lighting panel.';
      return;
    }
    bench.running = true;
    bench.phase = 0;
    bench.t = 0;
    bench.frames = 0;
    bench.worst = 0;
    bench.results = [];
    bench.restore = shadowsOn();
    benchButton.disabled = true;
    setShadows(true);
  }

  function finishBenchmark() {
    bench.running = false;
    benchButton.disabled = false;
    setShadows(bench.restore);
    const [on, off] = bench.results;
    const line = (label, r) => `${label}: ${r.avg.toFixed(1)} FPS average, ${r.low.toFixed(1)} FPS lowest, ${(1000 / r.avg).toFixed(1)} ms`;
    benchText.textContent = [
      `Benchmark (${BENCH_SECONDS} s each, ${new Date().toLocaleString()})`,
      line('Shadows ON ', on),
      line('Shadows OFF', off),
      `Shadows cost: ${(((off.avg - on.avg) / off.avg) * 100).toFixed(0)} % of the frame rate`,
      `Scene: ${ctx.renderer.info.render.triangles.toLocaleString()} triangles, ${ctx.renderer.info.render.calls} draw calls`,
      `GPU: ${gpuName()}`,
      `Canvas: ${canvas.width}x${canvas.height}`,
    ].join('\n');
    console.log(benchText.textContent);
  }

  function updateBenchmark(rawDelta) {
    if (!bench.running) return;
    bench.t += rawDelta;
    if (bench.t < BENCH_WARMUP) {
      benchText.textContent = `Benchmark ${bench.phase + 1}/2: shadows ${bench.phase === 0 ? 'ON' : 'OFF'}, warming up...`;
      return;
    }
    bench.frames += 1;
    bench.worst = Math.max(bench.worst, rawDelta);
    const measured = bench.t - BENCH_WARMUP;
    benchText.textContent = `Benchmark ${bench.phase + 1}/2: shadows ${bench.phase === 0 ? 'ON' : 'OFF'}, measuring ${measured.toFixed(0)}/${BENCH_SECONDS} s`;
    if (measured < BENCH_SECONDS) return;
    bench.results.push({ avg: bench.frames / measured, low: 1 / bench.worst });
    bench.frames = 0;
    bench.worst = 0;
    bench.t = 0;
    bench.phase += 1;
    if (bench.phase === 1) setShadows(false);
    else finishBenchmark();
  }

  benchButton = addButton(PANEL, 'Benchmark shadows on/off', startBenchmark);

  // ======================================================================================
  // 9. Backup media: screenshot and video
  // ======================================================================================
  addButton(PANEL, 'Save screenshot (PNG)', () => {
    ctx.renderer.render(ctx.scene, ctx.camera); // draw now, then read the canvas in the same moment
    canvas.toBlob((blob) => blob && download(blob, `hospital-${stamp()}.png`), 'image/png');
  });

  const MAX_RECORD_SECONDS = 120;
  const recorder = { media: null, chunks: [], seconds: 0, mime: '' };
  const recordText = addText(PANEL, '');
  recorder.mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
    .find((type) => window.MediaRecorder && MediaRecorder.isTypeSupported(type)) || '';

  const recordButton = addButton(PANEL, 'Record video (WebM)', () => {
    if (recorder.media) { recorder.media.stop(); return; }
    recorder.chunks = [];
    recorder.seconds = 0;
    recorder.media = new MediaRecorder(canvas.captureStream(30), { mimeType: recorder.mime, videoBitsPerSecond: 6_000_000 });
    recorder.media.ondataavailable = (event) => event.data.size && recorder.chunks.push(event.data);
    recorder.media.onstop = () => {
      download(new Blob(recorder.chunks, { type: 'video/webm' }), `hospital-demo-${stamp()}.webm`);
      recorder.media = null;
      recordButton.textContent = 'Record video (WebM)';
      recordText.textContent = 'Video saved to your Downloads folder.';
    };
    recorder.media.start(1000);
    recordButton.textContent = 'Stop recording';
  });
  if (!recorder.mime) {
    recordButton.disabled = true;
    recordText.textContent = 'This browser cannot record video. Use Chrome or Edge.';
  }

  function updateRecorder(rawDelta) {
    if (!recorder.media) return;
    recorder.seconds += rawDelta;
    recordText.textContent = `Recording ${pad(Math.floor(recorder.seconds / 60))}:${pad(Math.floor(recorder.seconds % 60))} (stops by itself at 02:00)`;
    if (recorder.seconds >= MAX_RECORD_SECONDS) recorder.media.stop();
  }

  addText(PANEL, 'Keys: K pause   O door   F fan   T tour');

  // ======================================================================================
  // Keyboard
  // ======================================================================================
  window.addEventListener('keydown', (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    const typing = target instanceof HTMLElement
      && (target.isContentEditable || ['TEXTAREA', 'SELECT'].includes(target.tagName)
        || (target.tagName === 'INPUT' && !['range', 'checkbox', 'button'].includes(target.type)));
    if (typing) return;
    if (event.code === 'KeyK') pauseButton.click();
    else if (event.code === 'KeyO' && !doorButton.disabled) doorButton.click();
    else if (event.code === 'KeyF') fanButton.click();
    else if (event.code === 'KeyT') tourButton.click();
  });

  // ======================================================================================
  // Per-frame update (this runs before extrasAnimation.js, so the clock is ready for it)
  // ======================================================================================
  ctx.updates.push((frameDelta) => {
    const raw = Math.min(frameDelta, MAX_FRAME_SECONDS);
    clock.dt = clock.paused ? 0 : raw * clock.speed;
    clock.time += clock.dt;

    updateTour(clock.dt);
    updateDoor(clock.dt);
    updateFan(clock.dt);
    updateMonitor(clock.time);

    // Measurements and recording always use real time, even while the animations are paused
    updateFps(frameDelta);
    updateBenchmark(frameDelta);
    updateRecorder(frameDelta);
  });
}
