import { useEffect, useRef } from 'react';
import { seeded } from '../lib/assets';

interface GoldWaterfallCanvasProps {
  /** Slightly softens the center vertical band for text readability while keeping the full curtain visible */
  calmCenter?: boolean;
  /** Scales particle sizes and spacing for small design-pixel canvases (206×464) vs full viewports */
  compact?: boolean;
  /** Draws the luminous golden floor horizon line & glossy mirror-floor reflections at the bottom */
  withFloor?: boolean;
  seed?: number;
  className?: string;
}

interface Bead {
  y: number;
  r: number;
  bright: number;
  twSpeed: number;
  twPhase: number;
  hot: boolean;
}

interface Strand {
  x: number;
  width: number;
  alpha: number;
  speed: number;
  bokeh: boolean;
  beads: Bead[];
}

interface Sprinkle {
  x: number;
  y: number;
  size: number;
  speed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  twSpeed: number;
  hot: boolean;
}

function createGlowSprite(size: number, stops: [number, string][]): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  for (const [offset, color] of stops) g.addColorStop(offset, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

export function GoldWaterfallCanvas({
  calmCenter = false,
  compact = false,
  withFloor = true,
  seed = 77,
  className = 'pointer-events-none absolute inset-0 h-full w-full',
}: GoldWaterfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm metallic-gold bead glow (amber outer bloom + bright champagne center)
    const warmSprite = createGlowSprite(32, [
      [0, 'rgba(255, 245, 200, 0.98)'],
      [0.18, 'rgba(255, 212, 110, 0.78)'],
      [0.45, 'rgba(224, 152, 42, 0.28)'],
      [1, 'rgba(165, 96, 12, 0)'],
    ]);
    const bokehSprite = createGlowSprite(32, [
      [0, 'rgba(255, 224, 145, 0.58)'],
      [0.4, 'rgba(226, 156, 48, 0.28)'],
      [1, 'rgba(170, 102, 18, 0)'],
    ]);
    const hotSprite = createGlowSprite(16, [
      [0, 'rgba(255, 255, 248, 1)'],
      [0.35, 'rgba(255, 232, 156, 0.85)'],
      [1, 'rgba(235, 175, 65, 0)'],
    ]);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let strands: Strand[] = [];
    let sprinkles: Sprinkle[] = [];
    let rafId = 0;
    let lastTime = performance.now();

    const buildScene = (w: number, h: number) => {
      const r = seeded(seed + Math.round(w));
      const floorY = withFloor ? h * 0.94 : h + 16;
      const curtainSpan = floorY + 16;

      // Dense, clustered vertical beaded curtains matching reference image
      const spacing = compact ? 3.8 : 7.5;
      const count = Math.max(48, Math.round(w / spacing));

      strands = Array.from({ length: count }, (_, i) => {
        // Group strands naturally with dark midnight gaps between clusters
        const clusterOffset = Math.sin(i * 0.65) * (spacing * 0.75);
        const baseX = ((i + 0.5) / count) * w + clusterOffset + (r() - 0.5) * (spacing * 0.9);
        const normX = Math.abs(baseX / w - 0.5) * 2;
        const centerAtten = calmCenter ? 0.68 + 0.32 * Math.pow(normX, 1.2) : 0.9 + 0.1 * normX;
        const bokeh = r() > 0.68;
        const beadCount = compact ? 52 + Math.floor(r() * 34) : 72 + Math.floor(r() * 48);
        const speedBase = bokeh
          ? compact ? 9 + r() * 7 : 15 + r() * 12
          : compact ? 15 + r() * 13 : 22 + r() * 20;

        return {
          x: baseX,
          width: compact ? 0.3 + r() * 0.25 : 0.45 + r() * 0.45,
          alpha: (bokeh ? 0.28 + r() * 0.3 : 0.45 + r() * 0.5) * centerAtten,
          speed: speedBase,
          bokeh,
          beads: Array.from({ length: beadCount }, () => ({
            y: r() * curtainSpan - 8,
            r: bokeh
              ? compact ? 0.75 + r() * 1.1 : 1.2 + r() * 1.8
              : compact ? 0.38 + Math.pow(r(), 2.4) * 1.25 : 0.55 + Math.pow(r(), 2.3) * 1.95,
            bright: 0.4 + r() * 0.6,
            twSpeed: 1.8 + r() * 3.8,
            twPhase: r() * Math.PI * 2,
            hot: !bokeh && r() > 0.78,
          })),
        };
      });

      const sprinkleCount = compact
        ? 110
        : Math.max(200, Math.min(420, Math.round((w * h) / 2800)));

      sprinkles = Array.from({ length: sprinkleCount }, () => ({
        x: r() * w,
        y: r() * curtainSpan - 8,
        size: compact ? 0.55 + Math.pow(r(), 2.2) * 1.0 : 0.8 + Math.pow(r(), 2.1) * 1.6,
        speed: compact ? 10 + r() * 13 : 16 + r() * 22,
        swayAmp: compact ? 1 + r() * 2 : 2 + r() * 4,
        swayFreq: 0.6 + r() * 1.2,
        phase: r() * Math.PI * 2,
        twSpeed: 2.2 + r() * 4.2,
        hot: r() > 0.65,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      buildScene(width, height);
    };

    const render = (now: number, advance: boolean) => {
      const dt = advance ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 0;
      lastTime = now;
      const t = now / 1000;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (width <= 0 || height <= 0) return;

      const floorY = withFloor ? height * 0.94 : height;
      const spanH = floorY + 16;

      // 1. Fine warm gold filaments
      ctx.globalCompositeOperation = 'source-over';
      for (const s of strands) {
        if (s.bokeh) continue;
        const grad = ctx.createLinearGradient(0, 0, 0, floorY);
        grad.addColorStop(0, `rgba(220, 165, 62, ${(s.alpha * 0.2).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(242, 196, 98, ${(s.alpha * 0.16).toFixed(3)})`);
        grad.addColorStop(0.95, `rgba(255, 215, 118, ${(s.alpha * 0.28).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 224, 140, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = s.width;
        ctx.beginPath();
        ctx.moveTo(s.x, 0);
        ctx.lineTo(s.x, floorY);
        ctx.stroke();
      }

      // 2. Tightly packed round golden beads cascading top-to-bottom
      ctx.globalCompositeOperation = 'lighter';
      for (const s of strands) {
        for (const b of s.beads) {
          if (advance) {
            b.y += s.speed * dt;
            if (b.y > floorY + 4) b.y -= spanH;
          }
          if (b.y < -12 || b.y > floorY + 4) continue;

          // Slightly denser/brighter glow near the top and right at the floor horizon
          const tw = 0.45 + 0.55 * Math.sin(t * b.twSpeed + b.twPhase);
          const alpha = Math.min(1, s.alpha * b.bright * (0.4 + 0.6 * tw) * 1.4);
          if (alpha <= 0.02) continue;

          if (s.bokeh) {
            ctx.globalAlpha = alpha * 0.6;
            const bSize = b.r * 4.2;
            ctx.drawImage(bokehSprite, s.x - bSize / 2, b.y - bSize / 2, bSize, bSize);
          } else {
            ctx.globalAlpha = alpha;
            const haloSize = b.r * 4.4;
            ctx.drawImage(warmSprite, s.x - haloSize / 2, b.y - haloSize / 2, haloSize, haloSize);

            if (b.hot || tw > 0.68) {
              const coreSize = b.r * 1.9;
              ctx.drawImage(hotSprite, s.x - coreSize / 2, b.y - coreSize / 2, coreSize, coreSize);
            }
          }
        }
      }

      // 3. Tiny shining little gold sprinkles drifting downward between strands
      for (const sp of sprinkles) {
        if (advance) {
          sp.y += sp.speed * dt;
          if (sp.y > floorY + 4) sp.y -= spanH;
        }
        if (sp.y < -8 || sp.y > floorY + 4) continue;

        const sx = sp.x + Math.sin(t * sp.swayFreq + sp.phase) * sp.swayAmp;
        const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * sp.twSpeed + sp.phase));
        const alpha = tw * 0.92;
        if (alpha <= 0.03) continue;

        ctx.globalAlpha = alpha;
        const sz = sp.size * 3.2;
        ctx.drawImage(warmSprite, sx - sz / 2, sp.y - sz / 2, sz, sz);
        if (sp.hot && tw > 0.6) {
          const core = sp.size * 1.5;
          ctx.drawImage(hotSprite, sx - core / 2, sp.y - core / 2, core, core);
        }
      }

      // 4. Crisp luminous golden horizon line & glossy mirror-floor reflections
      if (withFloor && floorY < height - 2) {
        const floorH = height - floorY;

        // Glowing golden horizon line
        const hGlow = ctx.createLinearGradient(0, floorY - 7, 0, floorY + 9);
        hGlow.addColorStop(0, 'rgba(255, 210, 108, 0)');
        hGlow.addColorStop(0.42, 'rgba(255, 224, 140, 0.45)');
        hGlow.addColorStop(0.52, 'rgba(255, 244, 200, 0.68)');
        hGlow.addColorStop(1, 'rgba(210, 148, 42, 0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = hGlow;
        ctx.fillRect(0, floorY - 7, width, 16);

        // Bright contact beads & rippled mirror reflections below
        for (let i = 0; i < strands.length; i++) {
          const s = strands[i];
          if (s.bokeh) continue;
          const pulse = 0.65 + 0.35 * Math.sin(t * 2.4 + s.x * 0.17);
          const hotAlpha = s.alpha * pulse;
          ctx.globalAlpha = hotAlpha;
          const dotW = compact ? 5.5 : 11;
          ctx.drawImage(warmSprite, s.x - dotW / 2, floorY - dotW / 2, dotW, dotW);
          if (i % 2 === 0) {
            ctx.drawImage(hotSprite, s.x - dotW * 0.25, floorY - dotW * 0.25, dotW * 0.5, dotW * 0.5);
          }

          // Broken/rippled golden floor reflection streaks
          const reflGrad = ctx.createLinearGradient(0, floorY, 0, height);
          reflGrad.addColorStop(0, `rgba(255, 214, 114, ${(hotAlpha * 0.45).toFixed(3)})`);
          reflGrad.addColorStop(0.45, `rgba(222, 155, 48, ${(hotAlpha * 0.2).toFixed(3)})`);
          reflGrad.addColorStop(1, 'rgba(160, 100, 22, 0)');
          ctx.globalAlpha = 1;
          ctx.fillStyle = reflGrad;
          const rw = compact ? 1.1 : 2.0;
          ctx.fillRect(s.x - rw / 2, floorY, rw, floorH);
        }

        // Horizontal glossy water/ballroom floor dark ripple bands
        ctx.globalCompositeOperation = 'source-over';
        for (let b = 0; b < 5; b++) {
          const ry = floorY + floorH * (0.18 + b * 0.17);
          ctx.fillStyle = `rgba(4, 7, 20, ${0.28 + b * 0.08})`;
          ctx.fillRect(0, ry, width, Math.max(1.5, floorH * 0.06));
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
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
  }, [calmCenter, compact, withFloor, seed]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
