// Owner: Member 3, Camera and navigation
export function setupNavigation(ctx) {
  // TODO: OrbitControls (move, rotate, zoom), limits, reset button in #panel-camera.
  // Rebind controls when the camera changes: ctx.onCameraChange((camera) => { ... })
  // Basic resize so the starter never looks stretched; extend it for the orthographic camera.
  window.addEventListener('resize', () => {
    const aspect = window.innerWidth / window.innerHeight;
    if (ctx.camera.isPerspectiveCamera) ctx.camera.aspect = aspect;
    ctx.camera.updateProjectionMatrix();
    ctx.renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
