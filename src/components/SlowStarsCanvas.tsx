import { useEffect, useRef } from 'react';
import { seeded } from '../lib/assets';

interface SlowStarsCanvasProps {
  compact?: boolean;
  seed?: number;
  className?: string;
}

interface DriftingStar {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  twSpeed: number;
  twPhase: number;
  glow: boolean;
}

/**
 * Low-device-friendly slow-motion live drifting & softly glowing stars
 * for the Details page background (DPR capped at 1.5, ~48 stars).
 */
export function SlowStarsCanvas({
  compact = false,
  seed = 311,
  className = 'pointer-events-none absolute inset-0 z-[1] h-full w-full',
}: SlowStarsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars: DriftingStar[] = [];
    let rafId = 0;
    let lastTime = performance.now();

    const build = (w: number, h: number) => {
      const r = seeded(seed + Math.round(w));
      const count = compact ? 46 : 64;
      stars = Array.from({ length: count }, () => ({
        x: r() * w,
        y: r() * h,
        r: compact ? 0.45 + Math.pow(r(), 2.2) * 0.85 : 0.6 + Math.pow(r(), 2.1) * 1.15,
        vx: (r() - 0.5) * (compact ? 2.2 : 3.5),
        vy: -(compact ? 2.5 + r() * 3.5 : 3.5 + r() * 5.0),
        alpha: 0.4 + r() * 0.55,
        twSpeed: 0.55 + r() * 0.85,
        twPhase: r() * Math.PI * 2,
        glow: r() > 0.45,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      build(width, height);
    };

    const render = (now: number, advance: boolean) => {
      const dt = advance ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 0;
      lastTime = now;
      const t = now / 1000;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      if (width <= 0 || height <= 0) return;

      for (const s of stars) {
        if (advance) {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          if (s.y < -8) s.y = height + 8;
          if (s.x < -8) s.x = width + 8;
          else if (s.x > width + 8) s.x = -8;
        }

        const breath = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * s.twSpeed + s.twPhase));
        const a = s.alpha * breath;

        if (s.glow) {
          ctx.fillStyle = `rgba(255, 250, 235, ${(a * 0.22).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(255, 252, 244, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 1 highlighted slow-motion shooting star gliding diagonally across the upper sky
      const cycleDur = 7.2;
      const glideDur = 3.6;
      const cycleT = advance ? t % cycleDur : 1.5;
      if (cycleT < glideDur) {
        const p = cycleT / glideDur;
        // Smooth ease-in-out slow motion glide
        const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const sx = width * (0.88 - 0.74 * ease);
        const sy = height * (0.08 + 0.28 * ease);
        const tailLen = compact ? 38 : 76;
        const dx = -0.74 * width;
        const dy = 0.28 * height;
        const dist = Math.hypot(dx, dy) || 1;
        const tx = sx - (dx / dist) * tailLen;
        const ty = sy - (dy / dist) * tailLen;

        // Smooth fade in and fade out at start/end of glide
        const env = p < 0.18 ? p / 0.18 : p > 0.78 ? (1 - p) / 0.22 : 1;
        const tailGrad = ctx.createLinearGradient(tx, ty, sx, sy);
        tailGrad.addColorStop(0, 'rgba(243, 217, 149, 0)');
        tailGrad.addColorStop(0.55, `rgba(251, 233, 183, ${(env * 0.45).toFixed(3)})`);
        tailGrad.addColorStop(1, `rgba(255, 252, 240, ${(env * 0.95).toFixed(3)})`);

        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = compact ? 1.4 : 2.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(sx, sy);
        ctx.stroke();

        // Warm outer halo + bright core on the shooting star head
        const haloR = compact ? 6 : 10;
        const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, haloR);
        halo.addColorStop(0, `rgba(255, 255, 248, ${(env * 0.95).toFixed(3)})`);
        halo.addColorStop(0.35, `rgba(255, 232, 165, ${(env * 0.55).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(243, 217, 149, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(sx, sy, haloR, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion) render(performance.now(), false);
    });
    ro.observe(canvas);
    resize();

    if (reducedMotion) {
      render(performance.now(), false);
    } else {
      const tick = (now: number) => {
        render(now, true);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [compact, seed]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}

