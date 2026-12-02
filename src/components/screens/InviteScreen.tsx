import { useEffect, useRef, useState } from 'react';
import { playChandelierChime } from '../../lib/chime';
import { BaselineText } from '../Deco';
import { GoldWaterfallCanvas } from '../GoldWaterfallCanvas';
import { Picture } from '../Picture';
import type { ScreenProps } from './types';

/* All coordinates are in screen px (206 × 464). */

/** cx = centre, w = image width, top = vertical drop (alternating long, short, long, short), chain = top anchor */
const CHANDELIERS = [
  { cx: 26, w: 74, top: 24, chain: 0, delay: 0 },
  { cx: 78, w: 72, top: 2, chain: 0, delay: -3.2 },
  { cx: 130, w: 76, top: 26, chain: 0, delay: -6.4 },
  { cx: 180, w: 72, top: 4, chain: 0, delay: -9.6 },
];

/** keeps the glitter to the edges and leaves a calm, deep-blue centre behind the chandeliers and copy */
const CENTRE_CALM =
  'radial-gradient(ellipse 70% 38% at 50% 30%, rgba(8,14,38,.72) 0%, rgba(8,14,38,.32) 58%, rgba(8,14,38,0) 100%)';

export function InviteScreen({ interactive = false, fullBleed = false }: ScreenProps) {
  const [lit, setLit] = useState<Record<number, number>>({});
  const [coupleBorder, setCoupleBorder] = useState(false);
  const timers = useRef<Record<number, number>>({});
  const coupleTimer = useRef<number | null>(null);

  useEffect(() => {
    const map = timers.current;
    return () => {
      for (const id of Object.values(map)) window.clearTimeout(id);
      if (coupleTimer.current !== null) window.clearTimeout(coupleTimer.current);
    };
  }, []);

  const flashCoupleBorder = () => {
    if (!interactive) return;
    if (coupleTimer.current !== null) window.clearTimeout(coupleTimer.current);
    setCoupleBorder(true);
    coupleTimer.current = window.setTimeout(() => {
      setCoupleBorder(false);
      coupleTimer.current = null;
    }, 1500);
  };

  const ring = (idx: number) => {
    playChandelierChime(idx);
    if (timers.current[idx]) window.clearTimeout(timers.current[idx]);
    setLit((prev) => ({ ...prev, [idx]: (prev[idx] ?? 0) + 1 }));
    timers.current[idx] = window.setTimeout(() => {
      setLit((prev) => ({ ...prev, [idx]: 0 }));
    }, 1800);
  };

  return (
    <div className={fullBleed ? 'absolute inset-0' : 'screen-invite absolute inset-0'}>
      {/* When not fullBleed (desktop phone / storyboard), render the realistic animated golden waterfall inside the screen */}
      {!fullBleed && <GoldWaterfallCanvas compact calmCenter={false} withFloor seed={31} />}

      <div className="pointer-events-none absolute inset-0" style={{ background: CENTRE_CALM }} />

      {/* Couple cutout resting at the bottom over the animated golden waterfall */}
      <button
        type="button"
        tabIndex={interactive ? 0 : -1}
        onClick={flashCoupleBorder}
        aria-pressed={coupleBorder}
        aria-label="Highlight couple with golden border"
        className="absolute z-10 cursor-pointer bg-transparent focus-visible:outline-none"
        style={{ left: 17, bottom: 16, width: 172, height: 176 }}
      >
        <Picture
          asset="coupleCutout"
          alt=""
          className={`art couple-cutout h-full w-full${coupleBorder ? ' has-gold-border' : ''}`}
          style={{
            objectFit: 'contain',
            objectPosition: 'bottom center',
          }}
        />
      </button>

      {CHANDELIERS.map((c, idx) => {
        const pulseKey = lit[idx] ?? 0;
        const isLit = pulseKey > 0;
        return (
          <span
            key={c.cx}
            className="chandelier absolute inset-x-0 top-0 z-10"
            style={{ transformOrigin: `${c.cx}px 0px`, animationDelay: `${c.delay}s`, pointerEvents: 'none' }}
          >
            {c.top > c.chain && (
              <span
                className="pointer-events-none absolute"
                style={{
                  left: c.cx - 0.4,
                  top: c.chain,
                  width: 0.8,
                  height: c.top + c.w * 0.1 - c.chain,
                  background: 'linear-gradient(180deg, rgba(196,156,80,.55), #f1d38c)',
                }}
              />
            )}
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => interactive && ring(idx)}
              aria-label={`Ring crystal chandelier ${idx + 1}`}
              className="pointer-events-auto absolute cursor-pointer rounded-full focus-visible:outline-none"
              style={{ left: c.cx - c.w / 2, top: c.top, width: c.w, height: c.w }}
            >
              {isLit && (
                <span
                  key={`h-${pulseKey}`}
                  aria-hidden="true"
                  className="chandelier-halo pointer-events-none absolute -inset-3 rounded-full"
                />
              )}
              <Picture
                key={pulseKey}
                asset="chandelier"
                alt=""
                className={`art chandelier-img relative h-full w-full${isLit ? ' is-lit' : ''}`}
                style={isLit ? undefined : { filter: 'brightness(1.12) saturate(1.15)' }}
              />
            </button>
          </span>
        );
      })}

      {/* headline */}
      <BaselineText y={150} size={28.5} squeeze={0.9} textClassName="font-display gold-text" glowClassName="gold-glow">
        A NEW YEAR’S
      </BaselineText>
      <BaselineText y={180} size={36.5} squeeze={0.9} textClassName="font-display gold-text" glowClassName="gold-glow">
        THE STARS
      </BaselineText>
      <p
        className="font-caps absolute inset-x-0 whitespace-nowrap text-center"
        style={{
          top: 186.5,
          fontSize: 11,
          lineHeight: '15px',
          letterSpacing: '0.143em',
          paddingLeft: '0.143em',
          fontWeight: 500,
          color: '#f4e9c8',
        }}
      >
        A New Year’s Eve
        <br />
        Celebration
      </p>
      <p
        className="font-body absolute inset-x-0 whitespace-nowrap text-center"
        style={{
          top: 234,
          fontSize: 12.5,
          lineHeight: '15.5px',
          fontStyle: 'italic',
          color: '#f7f0dc',
          textShadow: '0 1px 3px rgba(4,7,20,.8)',
        }}
      >
        You are cordially invited to
        <br />
        an evening of elegance.
      </p>
    </div>
  );
}
