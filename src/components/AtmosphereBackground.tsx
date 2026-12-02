import { useEffect, useRef } from 'react';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const STAR_COLORS = [
  'rgba(255, 214, 190,',
  'rgba(255, 107, 53,',
  'rgba(255, 62, 138,',
  'rgba(34, 211, 238,',
];

function seededRandom(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

/** Deterministic spherical point cloud — a 3D constellation shell. */
function buildStars(count: number): Vec3[] {
  const random = seededRandom(20260214);
  const stars: Vec3[] = [];
  for (let index = 0; index < count; index += 1) {
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);
    const radius = 1 + random() * 0.4;
    stars.push({
      x: radius * Math.sin(phi) * Math.cos(theta),
      y: radius * Math.cos(phi) * 0.62,
      z: radius * Math.sin(phi) * Math.sin(theta),
    });
  }
  return stars;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Full-viewport atmospheric 3D background: a rotating constellation shell,
 * perspective horizon grid, drifting light orbs and a distant planet.
 * Pure canvas 2D math (no WebGL context cost) so it stays smooth on phones.
 */
export function AtmosphereBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const stars = buildStars(160);
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frameHandle = 0;
    let lastPaint = 0;
    let elapsed = reduceMotion ? 6400 : 0;
    let hidden = false;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const paintOrb = (x: number, y: number, radius: number, inner: string, mid: string) => {
      const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, inner);
      gradient.addColorStop(0.5, mid);
      gradient.addColorStop(1, 'rgba(7, 4, 15, 0)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
    };

    const paint = (time: number) => {
      context.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height * 0.42;
      const minSide = Math.min(width, height);

      // Ambient light orbs drifting on two independent sine phases.
      paintOrb(
        width * (0.24 + Math.sin(time * 0.00011) * 0.06),
        height * (0.24 + Math.cos(time * 0.00014) * 0.05),
        minSide * 0.7,
        'rgba(255, 107, 53, 0.42)',
        'rgba(255, 62, 138, 0.16)',
      );
      paintOrb(
        width * (0.82 + Math.cos(time * 0.00009) * 0.05),
        height * (0.62 + Math.sin(time * 0.00012) * 0.05),
        minSide * 0.78,
        'rgba(34, 211, 238, 0.28)',
        'rgba(34, 211, 238, 0.1)',
      );

      // Distant planet: rim-lit sphere, permanently turning a hair.
      const planetX = width * 0.78;
      const planetY = height * 0.2;
      const planetR = minSide * 0.19;
      const planet = context.createRadialGradient(
        planetX - planetR * 0.35,
        planetY - planetR * 0.35,
        planetR * 0.1,
        planetX,
        planetY,
        planetR,
      );
      planet.addColorStop(0, 'rgba(255, 159, 67, 0.34)');
      planet.addColorStop(0.62, 'rgba(120, 40, 90, 0.26)');
      planet.addColorStop(1, 'rgba(10, 6, 20, 0)');
      context.fillStyle = planet;
      context.beginPath();
      context.arc(planetX, planetY, planetR, 0, Math.PI * 2);
      context.fill();

      // Horizon bloom: warm light pooling where the grid meets the depth plane.
      const horizonY = height * 0.6;
      const horizonGlow = context.createLinearGradient(0, horizonY - 110, 0, horizonY + 150);
      horizonGlow.addColorStop(0, 'rgba(255, 107, 53, 0)');
      horizonGlow.addColorStop(0.55, 'rgba(255, 107, 53, 0.18)');
      horizonGlow.addColorStop(1, 'rgba(34, 211, 238, 0)');
      context.fillStyle = horizonGlow;
      context.fillRect(0, horizonY - 110, width, 260);

      // Perspective horizon grid.
      const scroll = (time * 0.00013) % 1;
      context.lineWidth = 1;

      for (let index = -9; index <= 9; index += 1) {
        const targetX = cx + (index / 9) * width * 0.95;
        context.strokeStyle = index % 3 === 0
          ? 'rgba(34, 211, 238, 0.22)'
          : 'rgba(150, 120, 200, 0.12)';
        context.beginPath();
        context.moveTo(cx, horizonY);
        context.lineTo(targetX, height * 1.02);
        context.stroke();
      }

      const rows = 10;
      for (let row = 0; row < rows; row += 1) {
        const progress = (row + scroll) / rows;
        const y = horizonY + Math.pow(progress, 2.3) * (height - horizonY) * 1.1;
        const alpha = clamp(0.3 * progress, 0, 0.3);
        context.strokeStyle = `rgba(255, 159, 67, ${alpha.toFixed(3)})`;
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(width, y);
        context.stroke();
      }

      // Constellation shell: rotate, project, connect.
      const angle = time * 0.00006;
      const cosAngle = Math.cos(angle);
      const sinAngle = Math.sin(angle);
      const focal = 1.55;
      const spread = minSide * 0.55;
      const projected: { x: number; y: number; depth: number }[] = [];

      for (let index = 0; index < stars.length; index += 1) {
        const star = stars[index];
        const rotatedX = star.x * cosAngle - star.z * sinAngle;
        const rotatedZ = star.x * sinAngle + star.z * cosAngle;
        const depth = rotatedZ + 2.7;
        if (depth <= 0.3) {
          projected.push({ x: cx, y: cy, depth: 0 });
          continue;
        }
        const scale = focal / depth;
        const px = cx + rotatedX * spread * scale;
        const py = cy + star.y * spread * scale;
        projected.push({ x: px, y: py, depth });

        const closeness = clamp(1 - depth / 4.2, 0, 1);
        const color = STAR_COLORS[index % STAR_COLORS.length];
        context.fillStyle = `${color} ${(closeness * 1.3).toFixed(3)})`;
        context.beginPath();
        context.arc(px, py, 1 + closeness * 2, 0, Math.PI * 2);
        context.fill();
      }

      context.lineWidth = 0.6;
      for (let index = 0; index < projected.length - 6; index += 6) {
        const from = projected[index];
        const to = projected[index + 6];
        if (from.depth <= 0.3 || to.depth <= 0.3) continue;
        const alpha = clamp(0.3 - (from.depth + to.depth) * 0.04, 0, 0.3);
        context.strokeStyle = `rgba(165, 243, 252, ${alpha.toFixed(3)})`;
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
        context.stroke();
      }
    };

    const loop = (time: number) => {
      if (hidden) {
        frameHandle = 0;
        return;
      }
      if (time - lastPaint >= 34) {
        elapsed = time;
        lastPaint = time;
        paint(time);
      }
      if (!reduceMotion) {
        frameHandle = window.requestAnimationFrame(loop);
      }
    };

    const onVisibilityChange = () => {
      hidden = document.hidden;
      if (hidden && frameHandle) {
        window.cancelAnimationFrame(frameHandle);
        frameHandle = 0;
      } else if (!hidden && !frameHandle && !reduceMotion) {
        frameHandle = window.requestAnimationFrame(loop);
      }
    };

    resize();
    paint(reduceMotion ? 6400 : elapsed);

    if (!reduceMotion) {
      frameHandle = window.requestAnimationFrame(loop);
    }

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (frameHandle) {
        window.cancelAnimationFrame(frameHandle);
      }
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-100" />
      <div className="atmo-vignette absolute inset-0" />
    </div>
  );
}
