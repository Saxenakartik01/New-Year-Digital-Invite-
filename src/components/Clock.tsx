import { useId } from 'react';

const NUMERALS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

/** Gold-rimmed midnight clock: starts at 11:59 and strikes 12:00 when `midnight` is true. */
export function Clock({ x, y, size, midnight = false }: { x: number; y: number; size: number; midnight?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const rim = `ck${uid}rim`;
  const face = `ck${uid}face`;
  const hand = `ck${uid}hand`;

  return (
    <div
      className="clock-wrap absolute"
      style={{
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        filter: midnight
          ? 'drop-shadow(0 0 14px rgba(255, 224, 140, 0.9)) drop-shadow(0 3px 6px rgba(0, 0, 0, 0.6))'
          : undefined,
        transform: midnight ? 'scale(1.05)' : 'scale(1)',
        transition: 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), filter 0.7s ease',
      }}
    >
      <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={midnight ? 'Clock showing 12:00 midnight' : 'Clock showing 11:59'}>
        <defs>
          <linearGradient id={rim} x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0" stopColor="#fff3c9" />
            <stop offset="0.22" stopColor="#dcb561" />
            <stop offset="0.48" stopColor="#8c6524" />
            <stop offset="0.7" stopColor="#f0d28a" />
            <stop offset="1" stopColor="#a1772f" />
          </linearGradient>
          <radialGradient id={face} cx="0.5" cy="0.4" r="0.62">
            <stop offset="0" stopColor="#1c2d69" />
            <stop offset="0.65" stopColor="#0c1538" />
            <stop offset="1" stopColor="#050919" />
          </radialGradient>
          <linearGradient id={hand} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff3cc" />
            <stop offset="1" stopColor="#c99c48" />
          </linearGradient>
        </defs>

        {/* face + bevelled rim */}
        <circle cx="50" cy="50" r="45" fill={`url(#${face})`} />
        <circle cx="50" cy="50" r="45.6" fill="none" stroke={`url(#${rim})`} strokeWidth="7" />
        <circle cx="50" cy="50" r="49.3" fill="none" stroke="#5e4416" strokeWidth="0.7" />
        <circle cx="50" cy="50" r="42" fill="none" stroke="#fff0c0" strokeWidth="0.6" opacity="0.85" />
        <circle cx="50" cy="50" r="40.3" fill="none" stroke="#3a2a0c" strokeWidth="0.8" opacity="0.8" />

        {/* minute track */}
        <circle cx="50" cy="50" r="37.6" fill="none" stroke="#d9b25c" strokeWidth="0.35" opacity="0.8" />
        {Array.from({ length: 60 }, (_, i) => (
          <line
            key={i}
            x1="50"
            y1="12.4"
            x2="50"
            y2={i % 5 === 0 ? 15.8 : 14.2}
            stroke="#e9c877"
            strokeWidth={i % 5 === 0 ? 0.75 : 0.35}
            transform={`rotate(${i * 6} 50 50)`}
          />
        ))}

        {/* roman numerals, tops pointing outward */}
        {NUMERALS.map((n, i) => (
          <text
            key={n}
            x="50"
            y="25.6"
            textAnchor="middle"
            fontSize="8.6"
            fill="#f6dc9c"
            stroke="#f6dc9c"
            strokeWidth="0.18"
            transform={`rotate(${i * 30} 50 50)`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {n}
          </text>
        ))}
        <circle cx="50" cy="50" r="21.5" fill="none" stroke="#d9b25c" strokeWidth="0.3" opacity="0.55" />

        {/* hands: 11:59 -> 12:00 */}
        <path
          d="M50 54.5L48.4 50 50 27.5 51.6 50Z"
          fill={`url(#${hand})`}
          style={{
            transformOrigin: '50px 50px',
            transform: `rotate(${midnight ? 0 : -0.8}deg)`,
            transition: 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
        <path
          d="M50 56L48.9 50 50 14.5 51.1 50Z"
          fill={`url(#${hand})`}
          style={{
            transformOrigin: '50px 50px',
            transform: `rotate(${midnight ? 0 : -6}deg)`,
            transition: 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
        <g
          className="clock-seconds"
          style={{
            opacity: midnight ? 0 : 1,
            transition: 'opacity 0.35s ease-out',
          }}
        >
          <line x1="50" y1="57" x2="50" y2="13.5" stroke="#fff4d2" strokeWidth="0.45" />
        </g>
        <circle cx="50" cy="50" r="2.8" fill={`url(#${rim})`} stroke="#5e4416" strokeWidth="0.4" />
      </svg>
    </div>
  );
}
