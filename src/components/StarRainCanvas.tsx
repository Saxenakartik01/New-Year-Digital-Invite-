import { useEffect, useRef } from 'react';
import { seeded } from '../lib/assets';

interface StarRainCanvasProps {
  compact?: boolean;
  seed?: number;
  className?: string;
}

interface FallingStar {
  x: number;
  y: number;
  len: number;
  speed: number;
  drift: number;
  size: number;
  alpha: number;
  twPhase: number;
}

/**
 * Low-device-friendly gentle star rain (<canvas>, DPR capped at 1.5, ~24 simple streaks,
 * zero shadowBlur or per-frame gradient allocations).
 */
export function StarRainCanvas({
  compact = false,
  seed = 123,
  className = 'pointer-events-none absolute inset-0 z-[1] h-full w-full',
}: StarRainCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars: FallingStar[] = [];
    let rafId = 0;
    let lastTime = performance.now();

    const build = (w: number, h: number) => {
      const r = seeded(seed + Math.round(w));
      const count = compact ? 22 : 28;
      stars = Array.from({ length: count }, () => ({
        x: r() * w,
        y: r() * h,
        len: compact ? 8 + r() * 14 : 14 + r() * 24,
        speed: compact ? 24 + r() * 26 : 36 + r() * 38,
        drift: compact ? -6 - r() * 6 : -10 - r() * 10,
        size: compact ? 0.7 + r() * 0.7 : 0.9 + r() * 0.9,
        alpha: 0.35 + r() * 0.55,
        twPhase: r() * Math.PI * 2,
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
          s.y += s.speed * dt;
          s.x += s.drift * dt;
          if (s.y - s.len > height) {
            s.y = -s.len;
            s.x = (s.x + width * 0.35) % width;
          }
          if (s.x < -12) s.x += width + 24;
        }

        const tw = 0.65 + 0.35 * Math.sin(t * 2.4 + s.twPhase);
        const a = s.alpha * tw;

        // Tail streak
        const tailX = s.x - (s.drift / s.speed) * s.len;
        const tailY = s.y - s.len;
        ctx.strokeStyle = `rgba(251, 233, 183, ${(a * 0.45).toFixed(2)})`;
        ctx.lineWidth = s.size * 0.85;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Bright star head
        ctx.fillStyle = `rgba(255, 250, 232, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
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

