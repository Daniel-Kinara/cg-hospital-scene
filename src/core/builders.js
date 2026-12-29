// Owner: Team leader. Extra building blocks for the added departments.
// They sit on top of core/helpers.js (box, cylinder, material, tag) and add what the first
// version did not need: pipes between two points, wheels, glass, pleated cloth, canvas textures
// for signs and screens, and a sign board.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, cylinder, material } from './helpers.js';

export { box, cylinder };

// Adds a named mesh to a group and returns it
export function part(group, object, name) {
  object.name = name;
  group.add(object);
  return object;
}

// Any geometry with the team's standard material and shadows
export function solid(geometry, color, position = [0, 0, 0], options = {}) {
  const mesh = new THREE.Mesh(geometry, material(color, options));
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function sphere(radius, color, position = [0, 0, 0], scale = [1, 1, 1]) {
  const mesh = solid(new THREE.SphereGeometry(radius, 14, 9), color, position);
  mesh.scale.set(...scale);
  return mesh;
}

// A cylinder that joins two points (rails, poles, handles). Points are [x, y, z].
export function rod(from, to, radius, color, segments = 10) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const mesh = cylinder(radius, a.distanceTo(b), color, [0, 0, 0], segments);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return mesh;
}

// A wheel whose axle points along X (rolls along Z)
export function wheel(radius, width, color, position) {
  const mesh = cylinder(radius, width, color, position, 16);
  mesh.rotation.z = Math.PI / 2;
  return mesh;
}

// Makes a mesh self-lit (screens, lamps)
export function glow(mesh, color, intensity = 1) {
  mesh.material.emissive.set(color);
  mesh.material.emissiveIntensity = intensity;
  return mesh;
}

// Transparent box (glass). It does not write depth, so what is behind it stays visible.
export function glassBox(size, position, color = 0x9fd8ff, opacity = 0.28) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({
      color, transparent: true, opacity, roughness: 0.05, metalness: 0.1, depthWrite: false,
    }),
  );
  mesh.position.set(...position);
  mesh.renderOrder = 1;
  return mesh;
}

// Pleated curtain: a plane whose vertices are pushed in and out along Z with a sine wave.
// The plane lies in the XY plane (length along X, height along Y).
export function drape(length, height, color, folds, depth = 0.05, opacity = 1) {
  const geometry = new THREE.PlaneGeometry(length, height, Math.max(8, Math.round(folds * 8)), 1);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i += 1) {
    const u = position.getX(i) / length + 0.5; // 0 to 1 along the curtain
    position.setZ(i, Math.sin(u * folds * Math.PI * 2) * depth);
  }
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      color, side: THREE.DoubleSide, roughness: 0.9, transparent: opacity < 1, opacity, depthWrite: opacity >= 1,
    }),
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ---- Canvas textures (signs, screens). No image files are needed. ------------------------------
export function canvasTexture(width, height, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  drawFn(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Small drawing toolbox used by the signs and screens
export const paint = {
  // Text that shrinks until it fits maxWidth
  text(g, str, x, y, { size = 48, color = '#ffffff', weight = 'bold', align = 'center', maxWidth } = {}) {
    let s = size;
    const font = () => `${weight} ${s}px Arial, Helvetica, sans-serif`;
    g.font = font();
    while (maxWidth && g.measureText(str).width > maxWidth && s > 8) {
      s -= 2;
      g.font = font();
    }
    g.fillStyle = color;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillText(str, x, y);
  },
  cross(g, cx, cy, size, color, arm = 0.34) {
    g.fillStyle = color;
    g.fillRect(cx - size / 2, cy - (size * arm) / 2, size, size * arm);
    g.fillRect(cx - (size * arm) / 2, cy - size / 2, size * arm, size);
  },
  // Radiation trefoil: three 60 degree sectors around a centre disc
  trefoil(g, cx, cy, R, color = '#111111') {
    g.fillStyle = color;
    for (let k = 0; k < 3; k += 1) {
      const a = (Math.PI / 2) + (k * 2 * Math.PI) / 3;
      g.beginPath();
      g.moveTo(cx, cy);
      g.arc(cx, cy, R, a - Math.PI / 6, a + Math.PI / 6);
      g.closePath();
      g.fill();
    }
    g.beginPath();
    g.arc(cx, cy, R * 0.18, 0, Math.PI * 2);
    g.fill();
  },
  // Stylised biohazard symbol: three rings around a small centre
  biohazard(g, cx, cy, R, color = '#111111') {
    g.strokeStyle = color;
    g.fillStyle = color;
    g.lineWidth = R * 0.16;
    for (let k = 0; k < 3; k += 1) {
      const a = -Math.PI / 2 + (k * 2 * Math.PI) / 3;
      g.beginPath();
      g.arc(cx + Math.cos(a) * R * 0.42, cy + Math.sin(a) * R * 0.42, R * 0.42, 0, Math.PI * 2);
      g.stroke();
    }
    g.beginPath();
    g.arc(cx, cy, R * 0.14, 0, Math.PI * 2);
    g.fill();
  },
  heart(g, cx, cy, s, color) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(cx, cy + s * 0.55);
    g.bezierCurveTo(cx - s * 1.1, cy - s * 0.2, cx - s * 0.55, cy - s * 0.95, cx, cy - s * 0.35);
    g.bezierCurveTo(cx + s * 0.55, cy - s * 0.95, cx + s * 1.1, cy - s * 0.2, cx, cy + s * 0.55);
    g.fill();
  },
  bolt(g, cx, cy, s, color) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(cx + s * 0.1, cy - s * 0.6);
    g.lineTo(cx - s * 0.35, cy + s * 0.05);
    g.lineTo(cx - s * 0.02, cy + s * 0.05);
    g.lineTo(cx - s * 0.12, cy + s * 0.65);
    g.lineTo(cx + s * 0.38, cy - s * 0.1);
    g.lineTo(cx + s * 0.04, cy - s * 0.1);
    g.closePath();
    g.fill();
  },
  // A CT slice of a head: skull ring, brain, a few darker areas
  ctSlice(g, w, h) {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8e8e8';
    g.beginPath();
    g.ellipse(w / 2, h / 2, w * 0.33, h * 0.4, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#6d6d6d';
    g.beginPath();
    g.ellipse(w / 2, h / 2, w * 0.29, h * 0.36, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#3a3a3a';
    g.beginPath();
    g.ellipse(w / 2 - w * 0.06, h / 2 - h * 0.02, w * 0.05, h * 0.12, 0.3, 0, Math.PI * 2);
    g.ellipse(w / 2 + w * 0.06, h / 2 - h * 0.02, w * 0.05, h * 0.12, -0.3, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#9a9a9a';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(w / 2, h * 0.16);
    g.lineTo(w / 2, h * 0.84);
    g.stroke();
  },
  // A chest X-ray film: dark lungs, light ribs and spine
  xray(g, w, h) {
    g.fillStyle = '#05080c';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#26323d';
    g.beginPath();
    g.ellipse(w * 0.34, h * 0.5, w * 0.17, h * 0.34, 0, 0, Math.PI * 2);
    g.ellipse(w * 0.66, h * 0.5, w * 0.17, h * 0.34, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#c9d3dc';
    g.fillRect(w * 0.485, h * 0.08, w * 0.03, h * 0.84);
    g.strokeStyle = '#aab6c2';
    g.lineWidth = 3;
    for (let i = 0; i < 7; i += 1) {
      const y = h * (0.2 + i * 0.09);
      g.beginPath();
      g.moveTo(w * 0.5, y);
      g.quadraticCurveTo(w * 0.2, y - h * 0.05, w * 0.1, y + h * 0.1);
      g.moveTo(w * 0.5, y);
      g.quadraticCurveTo(w * 0.8, y - h * 0.05, w * 0.9, y + h * 0.1);
      g.stroke();
    }
    g.fillStyle = 'rgba(200,210,220,0.35)';
    g.beginPath();
    g.ellipse(w * 0.55, h * 0.58, w * 0.1, h * 0.14, 0, 0, Math.PI * 2);
    g.fill();
  },
};

// A rectangular sign: dark frame + a plane that carries the canvas texture.
//   mount 'wall'   : the origin is the back of the board, the face points along +Z (wall signs)
//   mount 'centre' : the origin is the middle of the board and both sides show the texture (hanging signs)
export function signBoard(width, height, texture, { depth = 0.04, frame = 0x263238, glowLevel = 0.3, mount = 'wall' } = {}) {
  const group = new THREE.Group();
  const centreZ = mount === 'wall' ? depth / 2 : 0;
  group.add(box([width, height, depth], frame, [0, 0, centreZ]));

  const faceMaterial = new THREE.MeshStandardMaterial({
    map: texture, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: glowLevel, roughness: 0.5,
  });
  const makeFace = (z, rotationY) => {
    const face = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.04, height - 0.04), faceMaterial);
    face.position.set(0, 0, z);
    face.rotation.y = rotationY;
    face.name = 'face';
    return face;
  };
  group.add(makeFace(centreZ + depth / 2 + 0.001, 0));
  if (mount === 'centre') group.add(makeFace(centreZ - depth / 2 - 0.001, Math.PI));
  return group;
}

// A flat self-lit screen (monitors, TV)
export function screenPlane(width, height, texture, glowLevel = 1) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({
      map: texture, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: glowLevel, roughness: 0.3,
    }),
  );
  return mesh;
}

// ---- Many small objects, few draw calls ------------------------------------------------------------
// Pill bottles and medicine boxes are collected here and merged into ONE mesh per colour.
// A shelf with 100 bottles then costs a handful of draw calls, and the triangle counter still
// counts every bottle (an InstancedMesh would be counted once).
export class Bulk {
  constructor() {
    this.byColour = new Map();
    this.matrix = new THREE.Matrix4();
  }

  add(geometry, color, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) {
    this.matrix.compose(
      new THREE.Vector3(...position),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
      new THREE.Vector3(...scale),
    );
    const placed = geometry.clone().applyMatrix4(this.matrix);
    if (!this.byColour.has(color)) this.byColour.set(color, []);
    this.byColour.get(color).push(placed);
  }

  box(size, color, position, rotation) {
    this.add(new THREE.BoxGeometry(...size), color, position, rotation);
  }

  cylinder(radius, height, color, position, segments = 8) {
    this.add(new THREE.CylinderGeometry(radius, radius, height, segments), color, position);
  }

  build(name) {
    const group = new THREE.Group();
    group.name = name;
    this.byColour.forEach((geometries, color) => {
      const mesh = new THREE.Mesh(mergeGeometries(geometries), material(color, { roughness: 0.55 }));
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.name = `${name}-${color.toString(16)}`;
      group.add(mesh);
    });
    return group;
  }
}

// ---- Building shell pieces for the annex ---------------------------------------------------------------
// A box described by its bounds ("from x0 to x1, y0 to y1, z0 to z1")
export function slab(x0, x1, y0, y1, z0, z1, color) {
  return box([x1 - x0, y1 - y0, z1 - z0], color, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
}

// A straight wall with openings (doors, windows). A box cannot have a hole, so the wall is built
// from pillars between the openings, a piece below each (if it has a sill) and a piece above each.
//   axis 'x': the wall runs along X at z = fixed;   axis 'z': it runs along Z at x = fixed
//   openings: [{ at, width, top = 2.3, bottom = 0, glass = false }]  (at = centre along the wall)
export function wallRun(axis, fixed, fromIn, toIn, openings = [], { height = 3.2, thickness = 0.15, color = 0xf2efe8 } = {}) {
  const from = Math.min(fromIn, toIn); // walls may be described in either direction
  const to = Math.max(fromIn, toIn);
  const group = new THREE.Group();
  const half = thickness / 2;
  const piece = (a0, a1, y0, y1) => {
    if (a1 - a0 < 1e-3 || y1 - y0 < 1e-3) return;
    group.add(axis === 'x'
      ? slab(a0, a1, y0, y1, fixed - half, fixed + half, color)
      : slab(fixed - half, fixed + half, y0, y1, a0, a1, color));
  };
  let cursor = from - half; // the ends reach half a thickness further so corners are filled
  [...openings].sort((p, q) => p.at - q.at).forEach((o) => {
    const { at, width, top = 2.3, bottom = 0, glass = false } = o;
    piece(cursor, at - width / 2, 0, height); // pillar before the opening
    piece(at - width / 2, at + width / 2, 0, bottom); // below (sill)
    piece(at - width / 2, at + width / 2, top, height); // above (lintel)
    if (glass) {
      const size = axis === 'x' ? [width, top - bottom, 0.03] : [0.03, top - bottom, width];
      const centre = axis === 'x' ? [at, (top + bottom) / 2, fixed] : [fixed, (top + bottom) / 2, at];
      group.add(glassBox(size, centre));
    }
    cursor = at + width / 2;
  });
  piece(cursor, to + half, 0, height);
  return group;
}

// A ceiling plane that faces DOWN (invisible from above, like Member 2's ceiling)
export function ceilingPlane(x0, x1, z0, z1, y = 3.2, color = 0xffffff) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), material(color));
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  mesh.receiveShadow = true;
  return mesh;
}

// A glowing ceiling light panel
export function lightPanel(x, z, width = 1.2, depth = 0.6, y = 3.17) {
  const mesh = glow(box([width, 0.04, depth], 0xfff8e1, [x, y, z]), 0xfff3c4, 1.2);
  mesh.castShadow = false;
  return mesh;
}

// A round dial for gauges: white face, tick marks, one needle (0 to 1 around 270 degrees)
export function gaugeTexture(value = 0.6, label = '') {
  return canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = '#fafafa';
    c.beginPath();
    c.arc(w / 2, h / 2, w / 2 - 2, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#222';
    c.lineWidth = 3;
    for (let i = 0; i <= 10; i += 1) {
      const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
      c.beginPath();
      c.moveTo(w / 2 + Math.cos(a) * w * 0.34, h / 2 + Math.sin(a) * h * 0.34);
      c.lineTo(w / 2 + Math.cos(a) * w * 0.45, h / 2 + Math.sin(a) * h * 0.45);
      c.stroke();
    }
    const needle = Math.PI * 0.75 + value * Math.PI * 1.5;
    c.strokeStyle = '#c62828';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(w / 2, h / 2);
    c.lineTo(w / 2 + Math.cos(needle) * w * 0.38, h / 2 + Math.sin(needle) * h * 0.38);
    c.stroke();
    if (label) paint.text(c, label, w / 2, h * 0.78, { size: 16, color: '#333', weight: 'normal' });
  });
}