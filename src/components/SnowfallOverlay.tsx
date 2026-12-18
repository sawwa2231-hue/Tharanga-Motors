import React, { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  opacity: number;
  isCrystal: boolean;
  angle: number;
  spin: number;
  depth: number;
}

function createFlake(width: number, height: number, randomY: boolean): Snowflake {
  const depth = Math.random(); // 0 = far, 1 = near
  const isCrystal = depth > 0.72 && Math.random() > 0.45;
  const radius = isCrystal
    ? 3.2 + depth * 3.4
    : 1.4 + depth * 3.1;

  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -12 - Math.random() * 40,
    radius,
    speedY: 0.45 + depth * 1.15 + Math.random() * 0.35,
    driftAmp: 0.25 + (1 - depth * 0.3) * 0.55,
    driftFreq: 0.008 + Math.random() * 0.012,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.38 + depth * 0.48,
    isCrystal,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.018,
    depth,
  };
}

function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  angle: number,
  opacity: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineCap = 'round';

  // Soft ice-blue outer stroke for contrast on white backgrounds
  ctx.strokeStyle = `rgba(96, 165, 250, ${(opacity * 0.55).toFixed(3)})`;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(-radius, 0);
    ctx.lineTo(radius, 0);
    ctx.stroke();
  }

  // Crisp frost-white inner star
  ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(1, opacity + 0.12).toFixed(3)})`;
  ctx.lineWidth = 0.9;
  for (let i = 0; i < 3; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(-radius * 0.92, 0);
    ctx.lineTo(radius * 0.92, 0);
    ctx.stroke();
  }

  ctx.restore();
}

export const SnowfallOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const targetCount = width < 640 ? 44 : width < 1024 ? 64 : 84;
    const flakes: Snowflake[] = Array.from({ length: targetCount }, () =>
      createFlake(width, height, true),
    );

    let rafId = 0;
    let tick = 0;

    const render = () => {
      rafId = window.requestAnimationFrame(render);
      if (document.hidden) return;

      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += Math.sin(tick * f.driftFreq + f.phase) * f.driftAmp + 0.14 * (0.5 + f.depth);
        f.angle += f.spin;

        if (f.y > height + 16) {
          flakes[i] = createFlake(width, height, false);
          continue;
        }
        if (f.x > width + 18) {
          f.x = -14;
        } else if (f.x < -18) {
          f.x = width + 14;
        }

        if (f.isCrystal) {
          drawCrystal(ctx, f.x, f.y, f.radius, f.angle, f.opacity);
        } else {
          // Soft radial frost dot with delicate ice-blue rim so it pops on both navy and white
          const glowR = f.radius * 2.1;
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, glowR);
          grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.95, f.opacity + 0.15).toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(191, 219, 254, ${(f.opacity * 0.85).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(96, 165, 250, 0)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, glowR, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    rafId = window.requestAnimationFrame(render);
    window.addEventListener('resize', resize, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[35]"
    />
  );
};
