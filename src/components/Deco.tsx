import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { seeded } from '../lib/assets';
import { Picture } from './Picture';

/* ------------------------------------------------------------------ */
/* Hanging glitter strands                                              */
/* ------------------------------------------------------------------ */
export interface Strand {
  x: number;
  len: number;
  /** peak opacity */
  o: number;
  /** animation delay in seconds */
  d: number;
  /** twinkles (default true) */
  tw?: boolean;
}

export function Strands({ strands }: { strands: Strand[] }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {strands.map((s, i) => (
        <span
          key={i}
          className={`strand${s.tw === false ? '' : ' strand--tw'}`}
          style={
            {
              left: s.x,
              height: s.len,
              animationDelay: `${s.d}s`,
              '--o': s.o,
              '--p': `${(i * 13) % 41}px`,
              '--q': `${((i * 37) % 60) / 10}px`,
              '--pitch': `${4.6 + ((i * 7) % 5) * 0.45}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stars                                                                */
/* ------------------------------------------------------------------ */
/** Four-point sparkle centred on 0,0 with "radius" s. */
export function sparklePath(s: number): string {
  const k = +(s * 0.16).toFixed(2);
  return `M0 ${-s}L${k} ${-k}L${s} 0L${k} ${k}L0 ${s}L${-k} ${k}L${-s} 0L${-k} ${-k}Z`;
}

export function StarField({ seed, count, width, height }: { seed: number; count: number; width: number; height: number }) {
  const stars = useMemo(() => {
    const r = seeded(seed);
    return Array.from({ length: count }, () => ({
      x: +(r() * width).toFixed(1),
      y: +(r() * height).toFixed(1),
      s: +(0.25 + r() * 0.6).toFixed(2),
      o: +(0.35 + r() * 0.65).toFixed(2),
      gold: r() > 0.78,
      tw: r() > 0.86,
      d: +(r() * 6).toFixed(1),
    }));
  }, [seed, count, width, height]);

  return (
    <svg
      className="pointer-events-none absolute left-0 top-0"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      {stars.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.s}
          fill={s.gold ? '#ffe7ad' : '#ffffff'}
          opacity={s.o}
          className={s.tw ? 'twinkle' : undefined}
          style={s.tw ? { animationDelay: `${s.d}s` } : undefined}
        />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Firework burst                                                       */
/* ------------------------------------------------------------------ */
interface FireworkProps {
  x: number;
  y: number;
  size: number;
  rotate?: number;
  delay?: number;
  opacity?: number;
}

export function Firework({ x, y, size, rotate = 0, delay = 0, opacity = 1 }: FireworkProps) {
  return (
    <span
      className="pointer-events-none absolute"
      aria-hidden="true"
      style={{
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        transform: `rotate(${rotate}deg)`,
        opacity,
      }}
    >
      <Picture
        asset="firework"
        alt=""
        className="art firework"
        style={{ width: size, height: size, animationDelay: `${delay}s` }}
      />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Art-deco step label ("01 TEASER")                                    */
/* ------------------------------------------------------------------ */
export function StepLabel({ num, name }: { num: string; name: string }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: 120, height: 28 }}>
      <svg className="absolute inset-0" width="120" height="28" viewBox="0 0 120 28" fill="none" aria-hidden="true">
        <path
          d="M7 .6H113L119.4 7V21L113 27.4H7L.6 21V7Z"
          fill="rgba(6,11,32,.88)"
          stroke="#e3c177"
          strokeWidth="1.1"
        />
        <path
          d="M8.6 3.8H111.4L116.2 8.6V19.4L111.4 24.2H8.6L3.8 19.4V8.6Z"
          stroke="#caa257"
          strokeOpacity=".6"
          strokeWidth=".6"
        />
      </svg>
      <span
        className="font-caps relative whitespace-nowrap"
        style={{ fontSize: 13, lineHeight: 1, letterSpacing: '0.105em', paddingLeft: '0.105em', fontWeight: 500, color: '#ecd193' }}
      >
        {num} {name}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Text positioned by its baseline (independent of font metrics)        */
/* ------------------------------------------------------------------ */
interface BaselineTextProps {
  /** y of the text baseline in design px */
  y: number;
  size: number;
  children: ReactNode;
  textClassName?: string;
  /** class for the wrapper (glow filters live here, away from the gradient-clipped text) */
  glowClassName?: string;
  /** horizontal condensing factor – the artwork's titling face is ~10% narrower than Marcellus */
  squeeze?: number;
  style?: CSSProperties;
}

export function BaselineText({ y, size, children, textClassName, glowClassName, squeeze = 1, style }: BaselineTextProps) {
  const strut = Math.ceil(size * 1.2);
  return (
    <div
      className="absolute inset-x-0 flex items-baseline justify-center whitespace-nowrap"
      style={{ top: y - strut, fontSize: size, lineHeight: 1, ...style }}
    >
      {/* an empty strut's baseline is its bottom edge, which pins the text baseline at exactly `y` */}
      <span aria-hidden="true" style={{ flex: 'none', width: 0, height: strut }} />
      {/* filter + transform sit on the wrapper; the inner span only carries the gradient clip */}
      <span className={glowClassName} style={squeeze === 1 ? undefined : { transform: `scaleX(${squeeze})` }}>
        <span className={textClassName} style={{ display: 'inline-block' }}>
          {children}
        </span>
      </span>
    </div>
  );
}
