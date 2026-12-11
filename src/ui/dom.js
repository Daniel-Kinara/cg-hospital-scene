// Small helpers so each member adds controls to their own panel without editing index.html
export function addButton(panelId, label, onClick) {
  const button = document.createElement('button');
  button.textContent = label;
  button.addEventListener('click', onClick);
  document.getElementById(panelId).appendChild(button);
  return button;
}

export function addText(panelId, text = '') {
  const pre = document.createElement('pre');
  pre.textContent = text;
  document.getElementById(panelId).appendChild(pre);
  return pre;
}
