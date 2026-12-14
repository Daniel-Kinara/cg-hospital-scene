// Owner: Team leader. Animations of the added departments (kept apart from Member 12's file):
//   - CT scan sequence: table slides into the gantry, rotor light spins, "X-RAY IN USE" lamp pulses
//   - Live ECG trace on the patient monitor (canvas redrawn about 24 times a second)
// Exposes ctx.extras = { toggleScan, isScanning } for the View tools panel and the C key.
import * as THREE from 'three';

const PHASE_SECONDS = { in: 2.5, hold: 3, out: 2.5 };
const ease = (t) => t * t * (3 - 2 * t); // smoothstep: slow start, slow stop

// One heartbeat (p from 0 to 1): P wave, QRS complex, T wave as sums of Gaussians
const bump = (p, centre, width) => Math.exp(-(((p - centre) / width) ** 2));
const ecg = (p) => 0.12 * bump(p, 0.18, 0.04) - 0.1 * bump(p, 0.37, 0.012)
  + 1.0 * bump(p, 0.4, 0.012) - 0.25 * bump(p, 0.43, 0.012) + 0.25 * bump(p, 0.65, 0.06);

export function setupExtrasAnimation(ctx) {
  const table = ctx.world.getObjectByName('ct-table');
  const rotor = ctx.world.getObjectByName('ct-rotor');
  const lampFace = ctx.world.getObjectByName('scan-lamp-face');
  const monitor = ctx.world.getObjectByName('patient-monitor-screen');

  // ---- CT scan ---------------------------------------------------------------------------------
  let phase = 'idle'; // idle | in | hold | out
  let phaseTime = 0;

  const toggleScan = () => {
    if (phase !== 'idle') return; // let the running scan finish
    phase = 'in';
    phaseTime = 0;
  };

  // ---- ECG ---------------------------------------------------------------------------------------
  const BEAT_SECONDS = 0.85;
  const SWEEP_PIXELS_PER_SECOND = 90;
  const FRAME_STEP = 1 / 24;
  const WAVE = { top: 62, bottom: 184 }; // the part of the canvas that is redrawn
  let sweepX = 0;
  let lastY = null;
  let ecgClock = 0;
  let sinceDraw = 0;

  function drawEcg(delta) {
    const texture = monitor.userData.texture;
    const g = texture.image.getContext('2d');
    const width = texture.image.width;
    const advance = SWEEP_PIXELS_PER_SECOND * sinceDraw;
    const nextX = sweepX + advance;

    // Erase a band ahead of the pen, then draw the new piece of trace
    g.fillStyle = '#000';
    g.fillRect(sweepX, WAVE.top - 2, advance + 14, WAVE.bottom - WAVE.top + 4);
    g.strokeStyle = '#4cff7a';
    g.lineWidth = 2;
    g.beginPath();
    const steps = Math.max(1, Math.ceil(advance));
    for (let i = 0; i <= steps; i += 1) {
      const x = sweepX + (advance * i) / steps;
      const time = ecgClock + (sinceDraw * i) / steps;
      const p = (time % BEAT_SECONDS) / BEAT_SECONDS;
      const y = (WAVE.top + WAVE.bottom) / 2 - ecg(p) * 48;
      if (i === 0 && lastY !== null) g.moveTo(sweepX, lastY); else if (i === 0) g.moveTo(x, y);
      g.lineTo(x, y);
      lastY = y;
    }
    g.stroke();

    ecgClock += sinceDraw;
    sweepX = nextX >= width ? 0 : nextX;
    if (sweepX === 0) lastY = null;
    texture.needsUpdate = true;
  }

  ctx.updates.push((delta, elapsed) => {
    // CT scan sequence
    if (table && phase !== 'idle') {
      phaseTime += delta;
      const { restZ, scanZ } = table.userData;
      if (phase === 'in') {
        table.position.z = THREE.MathUtils.lerp(restZ, scanZ, ease(Math.min(phaseTime / PHASE_SECONDS.in, 1)));
        if (phaseTime >= PHASE_SECONDS.in) { phase = 'hold'; phaseTime = 0; }
      } else if (phase === 'hold') {
        if (phaseTime >= PHASE_SECONDS.hold) { phase = 'out'; phaseTime = 0; }
      } else if (phase === 'out') {
        table.position.z = THREE.MathUtils.lerp(scanZ, restZ, ease(Math.min(phaseTime / PHASE_SECONDS.out, 1)));
        if (phaseTime >= PHASE_SECONDS.out) { phase = 'idle'; phaseTime = 0; table.position.z = restZ; }
      }
    }
    if (rotor) rotor.rotation.z += (phase === 'hold' ? 9 : phase === 'idle' ? 0 : 3) * delta;
    if (lampFace) {
      lampFace.material.emissiveIntensity = phase === 'idle' ? 0.12 : 0.7 + 0.5 * Math.sin(elapsed * 8);
    }

    // ECG trace
    if (monitor) {
      sinceDraw += delta;
      if (sinceDraw >= FRAME_STEP) {
        drawEcg(delta);
        sinceDraw = 0;
      }
    }
  });

  ctx.extras = { toggleScan, isScanning: () => phase !== 'idle' };
}