//Task 10, Lighting and materials
import * as THREE from 'three';

// Where Member 9's four ceiling panels are (x, z). The lights sit just below them.
const PANELS = [[-3.5, 2.8], [3.5, 2.8], [-3.5, -2.8], [3.5, -2.8]];
const LIGHT_HEIGHT = 3.07;

// Colours the modellers used for wooden parts (reception.js and fixtures.js)
const WOOD_COLOURS = [0xa1887f, 0x6d4c41, 0x8b5a2b, 0xa9713b];

// Draws a picture on a hidden 2D canvas and turns it into a texture
function canvasTexture(draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  draw(canvas.getContext('2d'));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8; // keeps the pattern sharp at shallow viewing angles
  return texture;
}

// One floor tile with a grout line round its edge
function tileTexture() {
  const texture = canvasTexture((g) => {
    g.fillStyle = '#a8a8a8'; // grout
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#ffffff'; // tile
    g.fillRect(3, 3, 250, 250);
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(14, 12); // floor is 14 m x 12 m, so each tile is 1 m
  return texture;
}

// Pale wood grain. It is multiplied by each object's own colour.
function woodTexture() {
  const texture = canvasTexture((g) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(90, 55, 30, 0.35)';
    for (let x = 6; x < 256; x += 14) {
      g.lineWidth = 1 + (x % 3);
      g.beginPath();
      for (let y = 0; y <= 256; y += 8) {
        g.lineTo(x + 4 * Math.sin((y / 256) * Math.PI * 2 + x), y);
      }
      g.stroke();
    }
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function setupLighting(ctx) {
  ctx.renderer.shadowMap.enabled = true;
  ctx.renderer.shadowMap.type = THREE.PCFShadowMap;

  // Ambient: soft light from sky (above) and ground (below), so nothing is pure black
  const ambient = new THREE.HemisphereLight(0xffffff, 0x666666, 0.9);

  // Directional: parallel rays, and the only light that casts shadows
  const sun = new THREE.DirectionalLight(0xfff2e0, 1.4);
  sun.position.set(5, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 30,
  });
  sun.shadow.bias = -0.0005;   // stops striped "shadow acne"
  sun.shadow.normalBias = 0.02;

  // Point lights: shine in all directions and fade with distance
  const ceiling = PANELS.map(([x, z]) => {
    const light = new THREE.PointLight(0xf0f7ff, 5, 0, 2); // colour, intensity, range, decay
    light.position.set(x, LIGHT_HEIGHT, z);
    return light;
  });

  ctx.scene.add(ambient, sun, ...ceiling);

  // ---------- textures ----------

  const textured = [];
  const tiles = tileTexture();
  const wood = woodTexture();

  const floor = ctx.world.getObjectByName('floor');
  if (floor) textured.push([floor.material, tiles]);

  ctx.world.traverse((object) => {
    if (object.isMesh && WOOD_COLOURS.includes(object.material.color?.getHex())) {
      textured.push([object.material, wood]);
    }
  });

  const showTextures = (on) => textured.forEach(([material, texture]) => {
    material.map = on ? texture : null;
    material.needsUpdate = true;
  });
  showTextures(true);

  // The glowing panel faces, so they go dark when the ceiling lights are off
  const diffusers = new Set();
  ctx.world.getObjectByName('Ceiling lights')?.traverse((object) => {
    if (object.isMesh && object.material.emissive?.getHex()) diffusers.add(object.material);
  });
  const glow = [...diffusers].map((material) => [material, material.emissiveIntensity]);

  // ---------- controls ----------

  const panel = document.getElementById('panel-lighting');

  function addControl(label, type, onChange) {
    const row = document.createElement('label');
    row.style.display = 'block';
    const input = document.createElement('input');
    input.type = type;
    if (type === 'range') {
      Object.assign(input, { min: 0.3, max: 1.3, step: 0.1, value: 1 });
      row.append(`${label} `, input);
    } else {
      input.checked = true;
      row.append(input, ` ${label}`);
    }
    input.addEventListener('input', () => onChange(input));
    panel.append(row);
  }

  addControl('Ambient light', 'checkbox', (i) => { ambient.visible = i.checked; });
  addControl('Sun (directional)', 'checkbox', (i) => { sun.visible = i.checked; });
  addControl('Ceiling lights', 'checkbox', (i) => {
    ceiling.forEach((light) => { light.visible = i.checked; });
    glow.forEach(([material, value]) => { material.emissiveIntensity = i.checked ? value : 0; });
  });
  addControl('Shadows', 'checkbox', (i) => { sun.castShadow = i.checked; });
  addControl('Textures', 'checkbox', (i) => showTextures(i.checked));

  const base = [ambient, sun, ...ceiling].map((light) => [light, light.intensity]);
  addControl('Intensity', 'range', (i) => {
    base.forEach(([light, value]) => { light.intensity = value * Number(i.value); });
  });
}