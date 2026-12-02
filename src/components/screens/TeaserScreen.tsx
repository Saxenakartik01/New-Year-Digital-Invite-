import { useId } from 'react';
import { seeded } from '../../lib/assets';
import { Clock } from '../Clock';
import { Picture } from '../Picture';
import type { ScreenProps } from './types';

/* All coordinates are in screen px (206 × 464). */
const CLOCK_X = 103;
const CLOCK_Y = 193;

const SKY_FADE = 'linear-gradient(to bottom, transparent 0%, #000 14%)';

/** Small white circular dot stars with gentle glow animation. */
const INTRO_DOT_STARS = (() => {
  const r = seeded(19);
  return Array.from({ length: 85 }, () => ({
    x: +(r() * 206).toFixed(1),
    y: +(6 + Math.pow(r(), 1.15) * 265).toFixed(1),
    r: +(0.35 + Math.pow(r(), 2.2) * 0.75).toFixed(2),
    o: +(0.4 + r() * 0.6).toFixed(2),
    glow: r() > 0.55,
    d: +(r() * 5).toFixed(1),
  }));
})();

export function TeaserScreen({ interactive = false, midnight = false, hideContent = false, onGo }: ScreenProps) {
  const gradId = useId();
  return (
    <div className="screen-teaser absolute inset-0">
      {/* Small white circular dot stars with gentle glow */}
      <svg
        className="pointer-events-none absolute left-0 top-0"
        width="206"
        height="290"
        viewBox="0 0 206 290"
        aria-hidden="true"
      >
        {INTRO_DOT_STARS.map((s, i) => (
          <g
            key={i}
            className={s.glow ? 'twinkle' : undefined}
            style={s.glow ? { animationDelay: `${s.d}s`, animationDuration: '3.6s' } : undefined}
          >
            {s.glow && <circle cx={s.x} cy={s.y} r={s.r * 2.8} fill="#ffffff" opacity={s.o * 0.22} />}
            <circle cx={s.x} cy={s.y} r={s.r} fill="#ffffff" opacity={s.o} />
          </g>
        ))}
      </svg>

      {/* skyline: spire tip at y≈247, waterline at y≈388 */}
      <Picture
        asset="skyline"
        alt=""
        fetchPriority="high"
        className="art absolute"
        style={{ left: -17, top: 231, width: 240, height: 240, WebkitMaskImage: SKY_FADE, maskImage: SKY_FADE }}
      />
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          height: 96,
          background: 'linear-gradient(180deg, rgba(5,9,26,0) 0%, rgba(5,9,26,.5) 45%, rgba(4,7,20,.82) 100%)',
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          opacity: hideContent ? 0 : 1,
          transform: hideContent ? 'scale(0.97)' : 'scale(1)',
          transition: 'opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
          pointerEvents: hideContent ? 'none' : undefined,
        }}
      >
        <p
          className="font-caps absolute inset-x-0 whitespace-nowrap text-center"
          style={{
            top: 57,
            fontSize: 12.8,
            lineHeight: '16px',
            letterSpacing: '0.109em',
            paddingLeft: '0.109em',
            fontWeight: 500,
            color: '#f4e6bd',
          }}
        >
          Countdown to
        </p>
        <svg
          className="gold-glow-strong pointer-events-none absolute left-0 top-0"
          width="206"
          height="150"
          viewBox="0 0 206 150"
          aria-label="2027"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="74" x2="0" y2="125" gradientUnits="userSpaceOnUse">
              <stop offset="0.12" stopColor="#fff6d6" />
              <stop offset="0.34" stopColor="#f8e2a2" />
              <stop offset="0.58" stopColor="#e3bd66" />
              <stop offset="0.8" stopColor="#bd8e3c" />
              <stop offset="0.96" stopColor="#dcb86c" />
            </linearGradient>
          </defs>
          <text
            x="103"
            y="125"
            textAnchor="middle"
            fill={`url(#${gradId})`}
            fontFamily="var(--font-display)"
            fontSize="65"
            fontWeight="400"
            transform="translate(103 0) scale(0.9 1) translate(-103 0)"
          >
            2027
          </text>
        </svg>

        <Clock x={CLOCK_X} y={CLOCK_Y} size={92} midnight={midnight} />

        <p
          className="font-caps absolute inset-x-0 text-center transition-all duration-300"
          style={{
            top: 247,
            fontSize: 10.5,
            letterSpacing: '0.2em',
            paddingLeft: '0.2em',
            fontWeight: 600,
            color: midnight ? '#fff6d6' : '#f0d593',
            textShadow: midnight ? '0 0 10px rgba(255, 224, 140, 0.85)' : '0 1px 4px rgba(4,7,20,0.85)',
          }}
        >
          {midnight ? '12:00 AM' : '11:59 PM'}
        </p>

        <button
          type="button"
          tabIndex={interactive && !hideContent ? 0 : -1}
          onClick={() => onGo?.(1)}
          aria-label="Tap to begin"
          className="swipe-hint font-caps absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#e2be6e]/75 bg-[#060a1e]/75 px-4 py-1.5 text-[9.5px] font-medium tracking-[0.18em] text-[#fbe9b7] transition-colors hover:border-[#fbe9b7] hover:bg-[#101944]/85"
          style={{ bottom: 24 }}
        >
          Tap to Begin
        </button>
      </div>
    </div>
  );
}
