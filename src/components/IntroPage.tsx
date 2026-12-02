import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import { seeded } from '../lib/assets';
import { DesktopStageDecor } from './DesktopStageDecor';
import { DesktopLeftColumn, DesktopRightColumn } from './MobileShowcase';
import { PHONE_H, PHONE_W, PhoneFrame, SCREEN_H, SCREEN_W } from './PhoneFrame';
import { Picture } from './Picture';
import { Scaled } from './Scaled';
import { SkyShotCanvas } from './SkyShotCanvas';
import { TeaserScreen } from './screens/TeaserScreen';

interface IntroPageProps {
  vw: number;
  vh: number;
  onStartMusic?: () => void;
  onExiting?: () => void;
  onEnter: () => void;
  onOpenRsvp?: () => void;
}

type IntroPhase = 'idle' | 'midnight' | 'skyshot' | 'exiting';

const BACKDROP_DOT_STARS = (() => {
  const r = seeded(73);
  return Array.from({ length: 110 }, () => ({
    x: +(r() * 1400).toFixed(1),
    y: +(r() * 900).toFixed(1),
    r: +(0.45 + Math.pow(r(), 2.2) * 0.9).toFixed(2),
    o: +(0.35 + r() * 0.6).toFixed(2),
    glow: r() > 0.55,
    d: +(r() * 5).toFixed(1),
  }));
})();

export function IntroPage({ vw, vh, onStartMusic, onExiting, onEnter, onOpenRsvp }: IntroPageProps) {
  const [phase, setPhase] = useState<IntroPhase>('idle');
  const timersRef = useRef<number[]>([]);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const isDesktop = vw >= 920;
  const desktopScale = Math.max(0.65, Math.min((vh - 52) / PHONE_H, (vw - 640) / PHONE_W, 1.85));
  const mobileScale = Math.max(0.5, Math.min(vw / SCREEN_W, vh / SCREEN_H));
  const mobileDesignW = Math.max(SCREEN_W, vw / mobileScale);

  const handleEnter = useCallback(() => {
    if (phase !== 'idle') return;
    onStartMusic?.();
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onEnter();
      return;
    }

    // 1. Switch clock 11:59 -> 12:00 smoothly
    setPhase('midnight');
    // 2. Smoothly fade out watch & all text, then launch slow straight sky shot
    timersRef.current.push(window.setTimeout(() => setPhase('skyshot'), 750));
    // 3. Cross-dissolve intro out & hero page in after the sky-shot blast settles
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('exiting');
        onExiting?.();
      }, 5300),
    );
    // 4. Unmount intro overlay cleanly once the 1.05s cross-dissolve finishes
    timersRef.current.push(window.setTimeout(onEnter, 6350));
  }, [phase, onStartMusic, onExiting, onEnter]);

  const handleSkip = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (phase === 'exiting') return;
      for (const id of timersRef.current) window.clearTimeout(id);
      timersRef.current = [];
      onStartMusic?.();
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        onExiting?.();
        onEnter();
        return;
      }
      setPhase('exiting');
      onExiting?.();
      timersRef.current.push(window.setTimeout(onEnter, 950));
    },
    [phase, onStartMusic, onExiting, onEnter],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, []);

  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dy = t.clientY - start.y;
    if (dy < -40) handleEnter();
  };

  const midnight = phase !== 'idle';
  const showSkyShot = phase === 'skyshot' || phase === 'exiting';

  return (
    <div
      className={`intro-overlay fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center overflow-hidden select-none${phase === 'exiting' ? ' is-exiting' : ''}`}
      style={{ touchAction: 'none' }}
      onClick={handleEnter}
      onWheel={(e) => e.stopPropagation()}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      role="dialog"
      aria-modal="true"
      aria-label="Teaser intro — click to open the invitation"
    >
      <button
        type="button"
        onClick={handleSkip}
        aria-label="Skip intro"
        className="font-caps fixed right-4 top-4 z-50 cursor-pointer rounded-full border border-[#e2be6e]/70 bg-[#060a1e]/80 px-3.5 py-1.5 text-[10px] font-medium tracking-[0.18em] text-[#fbe9b7] backdrop-blur-sm transition-colors hover:border-[#fbe9b7] hover:bg-[#101944] sm:right-6 sm:top-6"
      >
        Skip &rarr;
      </button>
      {isDesktop ? (
        <DesktopStageDecor />
      ) : (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <Picture
            asset="bg"
            alt=""
            fetchPriority="high"
            className="art h-full w-full object-cover opacity-50"
            style={{ objectPosition: '50% 30%' }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 68% 68% at 50% 50%, rgba(7,13,36,0.45) 0%, rgba(5,9,26,0.88) 62%, rgba(4,7,26,0.98) 100%)',
            }}
          />
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 1400 900"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {BACKDROP_DOT_STARS.map((s, i) => (
              <g
                key={i}
                className={s.glow ? 'twinkle' : undefined}
                style={s.glow ? { animationDelay: `${s.d}s`, animationDuration: '3.8s' } : undefined}
              >
                {s.glow && <circle cx={s.x} cy={s.y} r={s.r * 2.8} fill="#ffffff" opacity={s.o * 0.22} />}
                <circle cx={s.x} cy={s.y} r={s.r} fill="#ffffff" opacity={s.o} />
              </g>
            ))}
          </svg>
        </div>
      )}

      {isDesktop ? (
        /* Desktop & Laptop: 3-column showcase matching the reference layout */
        <div className="relative z-10 mx-auto flex w-full max-w-[1220px] items-center justify-center gap-10 px-8 py-4">
          <div onClick={(e) => e.stopPropagation()}>
            <DesktopLeftColumn
              activeIndex={0}
              isIntro
              onSelect={(idx) => {
                if (phase !== 'idle') return;
                if (idx === 2 && onOpenRsvp) onOpenRsvp();
                else handleEnter();
              }}
            />
          </div>

          <div className="lb-phone flex flex-col items-center">
            <Scaled width={PHONE_W} height={PHONE_H} scale={desktopScale}>
              <PhoneFrame>
                <TeaserScreen
                  interactive
                  midnight={midnight}
                  hideContent={showSkyShot}
                  onGo={handleEnter}
                  onOpenRsvp={onOpenRsvp}
                />
                <SkyShotCanvas active={showSkyShot} />
              </PhoneFrame>
            </Scaled>
          </div>

          <div onClick={(e) => e.stopPropagation()}>
            <DesktopRightColumn activeIndex={0} isIntro onNext={handleEnter} />
          </div>
        </div>
      ) : (
        /* Mobile: full-screen without phone frame, width & height matched to device */
        <div className="screen-teaser relative z-10 flex h-full w-full items-center justify-center overflow-hidden">
          <Scaled width={mobileDesignW} height={SCREEN_H} scale={mobileScale}>
            <div className="relative h-full w-full">
              <div className="relative mx-auto h-full" style={{ width: SCREEN_W }}>
                <TeaserScreen
                  interactive
                  midnight={midnight}
                  hideContent={showSkyShot}
                  onGo={handleEnter}
                  onOpenRsvp={onOpenRsvp}
                />
              </div>
              <SkyShotCanvas active={showSkyShot} />
            </div>
          </Scaled>
        </div>
      )}
    </div>
  );
}
