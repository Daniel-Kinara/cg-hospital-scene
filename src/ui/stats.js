// Owner: Team leader. Vertex and polygon (triangle) counter.
import { addButton, addText } from './dom.js';

// Walks an object and all its children and adds up their geometry
export function countGeometry(root) {
  const total = { meshes: 0, vertices: 0, triangles: 0 };
  root.traverse((node) => {
    if (!node.isMesh) return; // skips groups, lights, grid lines
    const { index, attributes } = node.geometry;
    const copies = node.isInstancedMesh ? node.count : 1;
    total.meshes += copies;
    total.vertices += attributes.position.count * copies;
    // 3 indices (or 3 vertices when not indexed) make 1 triangle
    total.triangles += ((index ? index.count : attributes.position.count) / 3) * copies;
  });
  return total;
}

const format = (title, c) =>
  `${title}\n  meshes: ${c.meshes}\n  vertices: ${c.vertices}\n  triangles: ${c.triangles}`;

export function setupStats(ctx) {
  const output = addText('panel-stats');
  const refresh = () => {
    const parts = [format('Whole scene', countGeometry(ctx.world))];
    const zones = ctx.world.children.map(
      (zone) => `  ${zone.name}: ${countGeometry(zone).triangles}`
    );
    parts.push(['Triangles by zone', ...zones].join('\n'));
    if (ctx.selected) parts.push(format(ctx.selected.name, countGeometry(ctx.selected)));
    output.textContent = parts.join('\n\n');
  };
  ctx.onSelect(refresh);
  addButton('panel-stats', 'Recount', refresh);
  let wireframe = false;
  addButton('panel-stats', 'Wireframe', () => {
    wireframe = !wireframe;
    ctx.world.traverse((node) => {
      if (node.isMesh) [node.material].flat().forEach((m) => { m.wireframe = wireframe; });
    });
  });
  refresh();
}
