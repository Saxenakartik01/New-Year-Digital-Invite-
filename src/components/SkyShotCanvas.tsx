import { useEffect, useRef } from 'react';

interface SkyShotCanvasProps {
  active: boolean;
  className?: string;
}

interface Ray {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tailLen: number;
  width: number;
  hasPearl: boolean;
  maxLife: number;
  life: number;
  twPhase: number;
  twFreq: number;
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

function createPearlSprite(size: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.24, 'rgba(255, 248, 224, 0.9)');
  g.addColorStop(0.55, 'rgba(255, 210, 110, 0.28)');
  g.addColorStop(1, 'rgba(255, 185, 70, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

/**
 * Low-device-friendly ~4.1s slow-motion realistic sky-shot rocket & chrysanthemum blast:
 * smooth gravity-decelerated climb, brief apogee pause, and a lingering golden-ray +
 * white-pearl firework burst.
 */
export function SkyShotCanvas({
  active,
  className = 'pointer-events-none absolute inset-0 z-20 h-full w-full',
}: SkyShotCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const w = rect.width || window.innerWidth;
    const h = rect.height || window.innerHeight;
    // Cap DPR at 1.5 so budget phones hold a smooth 60fps
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const pearlSprite = createPearlSprite(24);
    const targetX = w * 0.5;
    const targetY = h * 0.34;
    const startY = h + 14;
    const launchDur = 1.75;
    const apexPause = 0.12;
    const burstStart = launchDur + apexPause;
    const totalDur = 4.65;

    let burstSpawned = false;
    let rays: Ray[] = [];
    const trail: { x: number; y: number }[] = [];
    const trailSparks: TrailSpark[] = [];
    let sparkSeed = 0;
    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;

    const spawnBurst = () => {
      // Dense golden comet rays + bright white glowing outer pearls
      const count = 68;
      const maxSpeed = Math.min(w, h) * 0.36;
      rays = Array.from({ length: count }, (_, i) => {
        const isOuter = i < 44;
        const ringCount = isOuter ? 44 : 24;
        const idx = isOuter ? i : i - 44;
        const angle = (idx / ringCount) * Math.PI * 2 + (((i * 29) % 10) - 5) * 0.016;
        const speed = maxSpeed * (isOuter ? 0.78 + ((i * 17) % 10) * 0.03 : 0.4 + ((i * 23) % 10) * 0.028);
        return {
          x: targetX,
          y: targetY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          tailLen: isOuter ? 0.36 : 0.25,
          width: isOuter ? 1.55 : 1.15,
          hasPearl: isOuter || i % 2 === 0,
          maxLife: isOuter ? 2.55 + ((i * 13) % 10) * 0.035 : 2.15 + ((i * 11) % 8) * 0.035,
          life: 0,
          twPhase: (i * 1.37) % (Math.PI * 2),
          twFreq: 10 + (i % 5) * 2.2,
        };
      });
    };

    const tick = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (elapsed < launchDur) {
        const p = elapsed / launchDur;
        // Smooth, straight climb decelerating gently against gravity
        const ease = 1 - Math.pow(1 - p, 2.4);
        const ry = startY + (targetY - startY) * ease;
        const rx = targetX;
        trail.push({ x: rx, y: ry });
        if (trail.length > 26) trail.shift();

        // Spawn tiny falling embers off the rocket tail
        sparkSeed = (sparkSeed + 1) % 100;
        if (sparkSeed % 2 === 0 && trailSparks.length < 24) {
          const jitter = ((sparkSeed * 37) % 100) / 100 - 0.5;
          trailSparks.push({
            x: rx + jitter * 2,
            y: ry + 3,
            vx: jitter * 18,
            vy: 28 + Math.abs(jitter) * 22,
            life: 0,
            maxLife: 0.45,
          });
        }

        ctx.globalCompositeOperation = 'lighter';
        for (let i = 1; i < trail.length; i++) {
          const a = i / trail.length;
          ctx.strokeStyle = `rgba(255, 208, 112, ${(a * 0.85).toFixed(2)})`;
          ctx.lineWidth = a * 2.5;
          ctx.beginPath();
          ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
          ctx.lineTo(trail[i].x, trail[i].y);
          ctx.stroke();
        }

        // Rocket head fades slightly right before apogee
        const headAlpha = p > 0.88 ? Math.max(0.25, 1 - (p - 0.88) / 0.12) : 1;
        ctx.globalAlpha = headAlpha;
        ctx.drawImage(pearlSprite, rx - 9, ry - 9, 18, 18);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      } else if (elapsed < burstStart) {
        // Brief apogee pause as remaining tail fades
        ctx.globalCompositeOperation = 'lighter';
        const fade = 1 - (elapsed - launchDur) / apexPause;
        for (let i = 1; i < trail.length; i++) {
          const a = (i / trail.length) * fade;
          ctx.strokeStyle = `rgba(255, 208, 112, ${(a * 0.6).toFixed(2)})`;
          ctx.lineWidth = a * 2.2;
          ctx.beginPath();
          ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
          ctx.lineTo(trail[i].x, trail[i].y);
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
      } else {
        if (!burstSpawned) {
          burstSpawned = true;
          spawnBurst();
        }

        const burstAge = elapsed - burstStart;
        ctx.globalCompositeOperation = 'lighter';

        // Warm lingering sky illumination around blast center
        if (burstAge < 0.85) {
          const flashAlpha = (1 - burstAge / 0.85) * 0.72;
          const flashR = 18 + burstAge * Math.min(w, h) * 0.38;
          const g = ctx.createRadialGradient(targetX, targetY, 0, targetX, targetY, flashR);
          g.addColorStop(0, `rgba(255, 252, 232, ${flashAlpha.toFixed(2)})`);
          g.addColorStop(0.32, `rgba(255, 202, 92, ${(flashAlpha * 0.52).toFixed(2)})`);
          g.addColorStop(1, 'rgba(235, 150, 35, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(targetX, targetY, flashR, 0, Math.PI * 2);
          ctx.fill();
        }

        const gravity = h * 0.065;
        for (const r of rays) {
          r.life += dt;
          if (r.life >= r.maxLife) continue;

          // Gentle air resistance + slow realistic gravity droop
          const drag = Math.pow(0.36, dt);
          r.vx *= drag;
          r.vy = r.vy * drag + gravity * dt;
          r.x += r.vx * dt;
          r.y += r.vy * dt;

          const progress = r.life / r.maxLife;
          const fade = progress < 0.58 ? 1 : Math.max(0, 1 - (progress - 0.58) / 0.42);
          const twinkle = progress > 0.45 ? 0.55 + 0.45 * Math.sin(elapsed * r.twFreq + r.twPhase) : 1;
          const alpha = fade * twinkle;

          // Golden comet tail pointing back toward blast center
          const tailX = r.x - (r.x - targetX) * r.tailLen;
          const tailY = r.y - (r.y - targetY) * r.tailLen;
          const grad = ctx.createLinearGradient(tailX, tailY, r.x, r.y);
          grad.addColorStop(0, 'rgba(220, 138, 28, 0)');
          grad.addColorStop(0.45, `rgba(248, 184, 58, ${(alpha * 0.74).toFixed(2)})`);
          grad.addColorStop(1, `rgba(255, 238, 178, ${(alpha * 0.96).toFixed(2)})`);

          ctx.strokeStyle = grad;
          ctx.lineWidth = r.width;
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(r.x, r.y);
          ctx.stroke();

          // Bright white glowing pearl tip
          if (r.hasPearl) {
            ctx.globalAlpha = alpha;
            const pSize = r.width > 1.3 ? 11.5 : 8.5;
            ctx.drawImage(pearlSprite, r.x - pSize / 2, r.y - pSize / 2, pSize, pSize);
            ctx.globalAlpha = 1;
          }
        }

        ctx.globalCompositeOperation = 'source-over';
      }

      // Update & draw falling rocket tail embers
      if (trailSparks.length > 0) {
        ctx.globalCompositeOperation = 'lighter';
        for (const sp of trailSparks) {
          sp.life += dt;
          if (sp.life >= sp.maxLife) continue;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          const a = (1 - sp.life / sp.maxLife) * 0.75;
          ctx.fillStyle = `rgba(255, 218, 128, ${a.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      if (elapsed < totalDur) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [active]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
