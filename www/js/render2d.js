// render2d.js — 2.5D canvas renderer. World in, pixels out.
function rgbStr([r, g, b], a = 1) { return `rgba(${r|0},${g|0},${b|0},${a})`; }
function hslStr(h, s, l) { return `hsl(${h * 360}, ${s * 100}%, ${l * 100}%)`; }

export function createRenderer(canvas, ctx) {
  const camera = { y: 6, z: 12, rotX: -0.3, rotY: 0 };

  function project(x, y, z) {
    const cy = Math.cos(camera.rotY), sy = Math.sin(camera.rotY);
    const rx = x * cy - z * sy;
    const rz = x * sy + z * cy - camera.z;
    const fov = 350;
    const scale = fov / Math.max(0.01, rz + 12);
    const horizonY = canvas.height * 0.52;
    const screenY = horizonY - (y - camera.y) * scale - rz * Math.sin(camera.rotX) * scale * 0.1;
    return { x: canvas.width / 2 + rx * scale, y: screenY, scale, z: rz };
  }

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function drawFrame(world) {
    // Sky
    ctx.fillStyle = rgbStr(world.sky.rgb);
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Ground
    ctx.fillStyle = rgbStr(world.ground.rgb);
    const horizon = canvas.height * 0.52;
    ctx.fillRect(0, horizon, canvas.width, canvas.height - horizon);

    // Buildings
    const sorted = [...world.buildings].sort((a, b) => {
      const za = project(a.x, 0, a.z).z;
      const zb = project(b.x, 0, b.z).z;
      return zb - za;
    });

    for (const b of sorted) {
      const btm = project(b.x, 0, b.z);
      const top = project(b.x, b.h, b.z);
      if (btm.scale < 0.12) continue;

      const halfW = (b.w * btm.scale) * 0.5;
      const depth = (b.d * btm.scale) * 0.25;

      // Front face
      ctx.fillStyle = hslStr(b.hue, b.sat, b.light);
      ctx.fillRect(btm.x - halfW, top.y, halfW * 2, Math.max(2, btm.y - top.y));

      // Side face
      ctx.fillStyle = hslStr(b.hue, b.sat, b.light * 0.75);
      ctx.beginPath();
      ctx.moveTo(btm.x + halfW, top.y);
      ctx.lineTo(btm.x + halfW + depth, top.y - depth * 0.4);
      ctx.lineTo(btm.x + halfW + depth, btm.y - depth * 0.4);
      ctx.lineTo(btm.x + halfW, btm.y);
      ctx.fill();

      // Top face
      ctx.fillStyle = hslStr(b.hue, b.sat, Math.min(1, b.light * 1.15));
      ctx.beginPath();
      ctx.moveTo(btm.x - halfW, top.y);
      ctx.lineTo(btm.x + halfW, top.y);
      ctx.lineTo(btm.x + halfW + depth, top.y - depth * 0.4);
      ctx.lineTo(btm.x - halfW + depth, top.y - depth * 0.4);
      ctx.fill();

      // Lit windows
      const { windows } = b;
      if (windows && windows.length) {
        const rows = Math.max(...windows.map(w => w.r)) + 1;
        const cols = Math.max(...windows.map(w => w.c)) + 1;
        const cellW = (halfW * 2) / cols;
        const cellH = (btm.y - top.y) / rows;
        for (const w of windows) {
          if (!w.lit) continue;
          ctx.fillStyle = 'rgba(255, 230, 140, 0.9)';
          ctx.fillRect(
            btm.x - halfW + w.c * cellW + cellW * 0.2,
            top.y + w.r * cellH + cellH * 0.2,
            cellW * 0.6,
            cellH * 0.6
          );
        }
      }
    }

    // --- NEW: Draw the family silhouette ---
    if (world.hasFamily && this.familyImage) {
      // Place them in the middle of the street, close to the camera
      const famPos = project(0, 0, 6); 
      
      // Scale the image based on how close they are
      const famWidth = this.familyImage.width * famPos.scale * 0.015;
      const famHeight = this.familyImage.height * famPos.scale * 0.015;
      
      ctx.drawImage(
        this.familyImage, 
        famPos.x - (famWidth / 2), // Center X
        famPos.y - famHeight,      // Bottom Y (so they stand on the ground)
        famWidth, 
        famHeight
      );
    }
  }

  return { camera, project, resize, drawFrame };
}