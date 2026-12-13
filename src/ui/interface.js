import * as THREE from 'three';

const CLICK_LIMIT = 5;           // px. Moving the mouse more than this is a drag, not a click
const OUTLINE_COLOUR = 0xffb703; // same amber as --accent in style.css

const HELP_MOUSE = [
  ['Left drag', 'Rotate'],
  ['Right drag', 'Pan'],
  ['Wheel', 'Zoom'],
  ['Click', 'Select an object'],
  ['Click empty space', 'Clear selection'],
];

const HELP_KEYS = [
  [['W', 'A', 'S', 'D'], 'Walk (arrow keys too)'],
  [['Shift'], 'Walk faster'],
  [['Esc'], 'Clear selection'],
  [['H'], 'Show or hide this panel'],
];

// Small helper so the DOM code below stays short
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Raycaster ignores .visible, so check the object and all its parents ourselves
function isShown(object) {
  for (let node = object; node; node = node.parent) {
    if (!node.visible) return false;
  }
  return true;
}

function setCollapsed(section, collapsed) {
  section.classList.toggle('collapsed', collapsed);
  section.querySelector('h2')?.setAttribute('aria-expanded', String(!collapsed));
}

// Click (or Enter / Space) on a panel title to fold the panel up
function makeCollapsible(section) {
  const title = section.querySelector('h2');
  if (!title) return;
  const toggle = () => setCollapsed(section, !section.classList.contains('collapsed'));
  title.tabIndex = 0;
  title.setAttribute('role', 'button');
  title.setAttribute('aria-expanded', 'true');
  title.addEventListener('click', toggle);
  title.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    toggle();
  });
}

export function setupInterface(ctx) {
  const canvas = ctx.renderer.domElement;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  // ---------- picking ----------

  // nearest ancestor (or the object itself) that was tagged as selectable
  function findSelectable(object) {
    for (let node = object; node; node = node.parent) {
      if (node.userData.selectable) return node;
    }
    return null;
  }

  function pickAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    // ctx.camera, not a saved copy: Member 4 swaps the camera when the projection changes
    raycaster.setFromCamera(ndc, ctx.camera);

    const hits = raycaster.intersectObject(ctx.world, true);
    // skip grid lines and anything hidden (e.g. the front wall after "Hide front wall")
    const hit = hits.find((h) => h.object.isMesh && isShown(h.object));
    return hit ? findSelectable(hit.object) : null;
  }

  // Only a left-button press-and-release that barely moved counts as a click.
  // Dragging rotates the camera (OrbitControls) and must not change the selection.
  let press = null;
  const distanceFrom = (start, event) => Math.hypot(event.clientX - start.x, event.clientY - start.y);

  canvas.addEventListener('pointerdown', (event) => {
    // a second finger or another button means it is not a simple click
    if (event.button !== 0 || !event.isPrimary) {
      press = null;
      return;
    }
    press = { id: event.pointerId, x: event.clientX, y: event.clientY, farthest: 0 };
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!press || event.pointerId !== press.id) return;
    // remember the farthest point, so dragging away and coming back is still a drag
    press.farthest = Math.max(press.farthest, distanceFrom(press, event));
  });

  canvas.addEventListener('pointerup', (event) => {
    if (!press || event.pointerId !== press.id) return;
    const moved = Math.max(press.farthest, distanceFrom(press, event));
    press = null;
    if (moved >= CLICK_LIMIT) return;

    const target = pickAt(event.clientX, event.clientY);
    if (target !== ctx.selected) ctx.select(target);
  });

  canvas.addEventListener('pointercancel', () => { press = null; });

  // ---------- highlight box ----------

  let outline = null;

  function showOutline(object) {
    if (outline) {
      ctx.scene.remove(outline);
      outline.geometry.dispose();
      outline.material.dispose();
      outline = null;
    }
    if (!object) return;

    // BoxHelper's lines are already in world coordinates, so it goes straight into the
    // scene (not into a zone group) and it is not counted by the geometry counter.
    outline = new THREE.BoxHelper(object, OUTLINE_COLOUR);
    outline.material.depthTest = false; // still visible when something is in front of it
    outline.material.transparent = true;
    outline.renderOrder = 10;
    ctx.scene.add(outline);
  }

  ctx.updates.push(() => {
    if (!outline) return;
    outline.update(); // follows the object if it moves (door panels, fan)
    outline.visible = isShown(outline.object);
  });

  // ---------- info panel ----------

  const info = buildInfoPanel();

  function buildInfoPanel() {
    const panel = document.getElementById('panel-info');
    if (!panel) return null;

    const empty = el('p', 'info-empty', 'Nothing selected. Click an object in the scene.');
    const details = el('div', 'info-details');
    const name = el('div', 'info-name');
    const description = el('p', 'info-description');
    const rows = el('dl', 'info-rows');
    const values = {};
    [['owner', 'Owner'], ['zone', 'Zone'], ['size', 'Size']].forEach(([key, label]) => {
      values[key] = el('dd');
      rows.append(el('dt', '', label), values[key]);
    });
    details.append(name, description, rows);

    const clear = el('button', 'info-clear', 'Clear selection');
    clear.addEventListener('click', () => ctx.select(null));

    panel.append(empty, details, clear);
    return { empty, details, clear, name, description, values };
  }

  // the zone is the top-level group under the hospital, e.g. "ward-zone"
  function zoneOf(object) {
    let node = object;
    while (node.parent && node.parent !== ctx.world) node = node.parent;
    return node.parent === ctx.world ? node.name : '-';
  }

  const box = new THREE.Box3();
  const size = new THREE.Vector3();

  function showInfo(object) {
    if (!info) return;
    info.empty.hidden = Boolean(object);
    info.details.hidden = !object;
    info.clear.disabled = !object;
    if (!object) return;

    const data = object.userData;
    info.name.textContent = data.label || object.name || '(unnamed)';
    info.description.textContent = data.description || 'No description.';
    info.values.owner.textContent = data.owner || '-';
    info.values.zone.textContent = zoneOf(object);

    // same bounding box the outline uses, in metres: x = width, y = height, z = depth
    box.setFromObject(object).getSize(size);
    info.values.size.textContent =
      `${size.x.toFixed(2)} x ${size.y.toFixed(2)} x ${size.z.toFixed(2)} m`;
  }

  ctx.onSelect((object) => {
    showOutline(object);
    showInfo(object);
  });
  showInfo(null);

  // ---------- help panel ----------

  const help = buildHelpPanel();

  function helpColumn(title, rows, asKeys) {
    const column = el('div', 'help-column');
    column.append(el('h3', '', title));
    rows.forEach(([keys, action]) => {
      const row = el('div', 'help-row');
      const left = el('span', 'help-keys');
      if (asKeys) {
        keys.forEach((key) => left.append(el('kbd', '', key)));
      } else {
        left.textContent = keys;
      }
      row.append(left, el('span', '', action));
      column.append(row);
    });
    return column;
  }

  function buildHelpPanel() {
    const panel = el('section');
    panel.id = 'panel-help';
    const body = el('div', 'help-grid');
    body.append(helpColumn('Mouse', HELP_MOUSE, false), helpColumn('Keyboard', HELP_KEYS, true));
    panel.append(el('h2', '', 'Controls'), body);
    document.body.appendChild(panel);
    // on a narrow window it would sit on top of the side panels, so start it folded
    if (window.innerWidth < 1000) setCollapsed(panel, true);
    return panel;
  }

  document.querySelectorAll('.sidebar section, #panel-help').forEach(makeCollapsible);

  // ---------- keyboard ----------

  const isTyping = (event) =>
    /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName ?? '')
    && event.target.type !== 'range' && event.target.type !== 'checkbox';

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (ctx.selected) ctx.select(null);
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || isTyping(event)) return;
    if (event.key === 'h' || event.key === 'H' || event.key === '?') {
      setCollapsed(help, !help.classList.contains('collapsed'));
    }
  });
}
