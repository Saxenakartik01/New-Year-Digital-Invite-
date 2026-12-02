import { useEffect, useRef, useState } from 'react';
import { sparklePath } from './Deco';

interface TapRipple {
  id: number;
  x: number;
  y: number;
}

/**
 * Lightweight global tap/click shine effect: renders a subtle golden light glint
 * at the pointer coordinates anywhere on the website.
 */
export function TapShine() {
  const [ripples, setRipples] = useState<TapRipple[]>([]);
  const nextId = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const onPointerDown = (e: PointerEvent) => {
      const id = ++nextId.current;
      const x = e.clientX;
      const y = e.clientY;
      setRipples((prev) => [...prev.slice(-4), { id, x, y }]);
      const t = window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 580);
      timers.current.push(t);
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    const activeTimers = timers.current;
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      for (const id of activeTimers) window.clearTimeout(id);
    };
  }, []);

  if (ripples.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      {ripples.map((r) => (
        <span
          key={r.id}
          className="tap-shine absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: r.x, top: r.y }}
        >
          <span
            className="block h-10 w-10 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,248,224,0.72) 0%, rgba(243,217,149,0.34) 38%, rgba(226,190,110,0) 72%)',
            }}
          />
          <svg
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            width="16"
            height="16"
            viewBox="-8 -8 16 16"
            fill="#fff8dc"
          >
            <path d={sparklePath(6.5)} />
          </svg>
        </span>
      ))}
    </div>
  );
}

