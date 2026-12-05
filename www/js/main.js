// main.js — glue only. Wire UI → world builder → renderer.
import { buildWorld } from './world.js';
import { createRenderer } from './render2d.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const statusDiv = document.getElementById('status');
const debugDiv = document.getElementById('debugInfo');

const isDebug = new URLSearchParams(location.search).has('debug');
if (!isDebug) debugDiv.style.display = 'none';

const renderer = createRenderer(canvas, ctx);
renderer.resize();
window.addEventListener('resize', () => renderer.resize());

// --- NEW: Load the family silhouette ---
const familyImg = new Image();
familyImg.src = 'assets/images/family.png';
familyImg.onload = () => { renderer.familyImage = familyImg; };
// ----------------------------------------

let world = null;
let drag = null;

canvas.addEventListener('mousedown', e => { drag = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('touchstart', e => {
  if (e.touches.length === 1) drag = { x: e.touches[0].clientX, y: e.touches[0].clientY };
});
function onMove(x, y) {
  if (!drag) return;
  renderer.camera.rotY += (x - drag.x) * 0.005;
  renderer.camera.rotX += (y - drag.y) * 0.005;
  renderer.camera.rotX = Math.max(-1.0, Math.min(0.2, renderer.camera.rotX));
  drag = { x, y };
}
window.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
window.addEventListener('touchmove', e => {
  if (e.touches.length === 1) { onMove(e.touches[0].clientX, e.touches[0].clientY); e.preventDefault(); }
}, { passive: false });
window.addEventListener('mouseup', () => { drag = null; });
window.addEventListener('touchend', () => { drag = null; });

function generate(phrase) {
  statusDiv.textContent = `Building: "${phrase}"...`;
  world = buildWorld(phrase);
  statusDiv.textContent = `✅ World: "${phrase}" — sky:${world.sky.name} ground:${world.ground.name}`;
}

document.getElementById('generateBtn').addEventListener('click', () => {
  const v = document.getElementById('seedInput').value.trim();
  if (v) generate(v);
});
document.getElementById('seedInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const v = e.target.value.trim();
    if (v) generate(v);
  }
});

function loop() {
  if (world) renderer.drawFrame(world);
  requestAnimationFrame(loop);
}

generate('paradisio-001');
loop();