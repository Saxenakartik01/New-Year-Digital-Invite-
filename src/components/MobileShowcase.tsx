import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { STEPS } from '../lib/assets';
import { playChandelierChime } from '../lib/chime';
import { sparklePath } from './Deco';
import { DesktopStageDecor } from './DesktopStageDecor';
import { GoldWaterfallCanvas } from './GoldWaterfallCanvas';
import { SlowStarsCanvas } from './SlowStarsCanvas';
import { StarRainCanvas } from './StarRainCanvas';
import { PHONE_H, PHONE_W, PhoneFrame, SCREEN_H, SCREEN_W } from './PhoneFrame';
import { Picture } from './Picture';
import { Scaled } from './Scaled';
import { Screen } from './screens';

interface MobileShowcaseProps {
  vw: number;
  vh: number;
  activeIndex: number;
  scrollLocked?: boolean;
  onIndex: (index: number) => void;
  musicOn: boolean;
  onToggleMusic: () => void;
  onOpenStoryboard: () => void;
}

export const HERO_STEPS = STEPS.slice(1); // Invite (0), Details (1), RSVP (2) — Intro is never shown again after entering

export const STEP_META = [
  {
    menuTitle: 'THE INVITE',
    subtitle: 'A Night Under the Stars',
    heading: 'THE INVITE',
    tagline: '(The Formal Invitation)',
    description:
      'You are cordially invited to celebrate New Year’s Eve under the open night sky with champagne, music, and dancing.',
    hint: 'Scroll smoothly to explore details & RSVP',
  },
  {
    menuTitle: 'EVENT DETAILS',
    subtitle: 'Date, Time & Venue',
    heading: 'EVENT DETAILS',
    tagline: '(Schedule & Attire)',
    description:
      'Review the evening venue, black-tie dress code, and celebration highlights for an unforgettable night under the stars.',
    hint: 'Scroll down to open the RSVP chapter',
  },
  {
    menuTitle: 'RSVP FORM',
    subtitle: 'Confirm Your Presence',
    heading: 'RSVP FORM',
    tagline: '(Seal Your Invitation)',
    description:
      'Tap the couple’s joined hands to unfold the 2027 RSVP card, select your reply, and enter your guest count and name.',
    hint: 'Tap Open RSVP to confirm your attendance',
  },
] as const;

export const INTRO_META = {
  num: '00',
  menuTitle: 'THE INTRO',
  subtitle: 'Midnight Countdown',
  heading: 'THE INTRO',
  tagline: '(Interactive Countdown)',
  description:
    'Tap-to-begin strikes midnight, launching a golden sky-shot celebration before transitioning into the New Year invitation.',
  hint: 'Tap the phone to begin',
} as const;

export function DesktopLeftColumn({
  activeIndex,
  isIntro = false,
  onSelect,
  onOpenStoryboard,
}: {
  activeIndex: number;
  isIntro?: boolean;
  onSelect: (index: number) => void;
  onOpenStoryboard?: () => void;
}) {
  return (
    <aside
      className="flex w-[285px] shrink-0 flex-col rounded-2xl p-5"
      style={{
        background: 'radial-gradient(ellipse at 50% 50%, rgba(4, 8, 25, 0.72) 0%, rgba(4, 8, 25, 0.25) 78%, transparent 100%)',
      }}
      aria-label="Invitation chapters"
    >
      {onOpenStoryboard && (
        <button
          type="button"
          onClick={onOpenStoryboard}
          className="font-caps mb-5 inline-flex w-fit items-center gap-2 text-[11px] tracking-[0.2em] text-[#e6c373]/85 transition-colors hover:text-[#fbe9b7]"
          style={{ cursor: 'pointer' }}
        >
          <ArrowLeft size={13} strokeWidth={1.6} aria-hidden="true" />
          <span>Storyboard</span>
        </button>
      )}

      <p className="font-display text-[17px] tracking-[0.24em]" style={{ color: '#f3d995' }}>
        NEW YEAR
      </p>
      <h1 className="font-display gold-text gold-glow mt-0.5 text-[48px] leading-[0.96] tracking-[0.04em]">
        2027
      </h1>

      <div className="my-4 flex items-center gap-2.5" aria-hidden="true">
        <span className="h-px flex-1" style={{ background: 'linear-gradient(90deg, rgba(212,170,85,0.75), transparent)' }} />
        <span className="font-caps whitespace-nowrap text-[8.5px] tracking-[0.2em]" style={{ color: '#e9cc85' }}>
          An Interactive Invitation
        </span>
        <span className="h-px flex-1" style={{ background: 'linear-gradient(90deg, transparent, rgba(212,170,85,0.75))' }} />
      </div>

      <nav className="mt-1 flex flex-col gap-2">
        {HERO_STEPS.map((s, i) => {
          const active = !isIntro && i === activeIndex;
          const num = `0${i + 1}`;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelect(i)}
              aria-current={active ? 'step' : undefined}
              className={`showcase-nav-item flex items-center justify-between rounded-lg px-4 py-2.5 text-left transition-all ${
                active ? 'is-active' : ''
              }`}
            >
              <div className="flex items-start gap-3.5">
                <span
                  className="font-caps mt-0.5 text-[11px] tracking-[0.14em]"
                  style={{ color: active ? '#fbe9b7' : 'rgba(230,195,115,0.55)' }}
                >
                  {num}
                </span>
                <div>
                  <div
                    className="font-caps text-[11.5px] font-medium tracking-[0.16em]"
                    style={{ color: active ? '#fbe9b7' : 'rgba(243,217,149,0.78)' }}
                  >
                    {STEP_META[i].menuTitle}
                  </div>
                  <div
                    className="font-serif-d mt-0.5 text-[11.5px]"
                    style={{ color: active ? '#e6c373' : 'rgba(230,195,115,0.52)' }}
                  >
                    {STEP_META[i].subtitle}
                  </div>
                </div>
              </div>
              {active && (
                <svg width="10" height="10" viewBox="-7 -7 14 14" fill="#fbe9b7" aria-hidden="true">
                  <path d={sparklePath(6.5)} />
                </svg>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export function DesktopRightColumn({
  activeIndex,
  isIntro = false,
  onPrev,
  onNext,
}: {
  activeIndex: number;
  isIntro?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const num = isIntro ? '01' : `0${activeIndex + 1}`;
  const meta = isIntro ? INTRO_META : STEP_META[activeIndex];
  const last = HERO_STEPS.length - 1;

  return (
    <aside
      className="flex w-[285px] shrink-0 flex-col rounded-2xl p-5"
      style={{
        background: 'radial-gradient(ellipse at 50% 50%, rgba(4, 8, 25, 0.72) 0%, rgba(4, 8, 25, 0.25) 78%, transparent 100%)',
      }}
      aria-label="Chapter details"
    >
      <div className="font-display gold-text text-[54px] leading-none tracking-[0.04em]">{num}</div>
      <h2 className="font-caps mt-3 text-[15px] font-medium tracking-[0.22em]" style={{ color: '#fbe9b7' }}>
        {meta.heading}
      </h2>
      <p className="font-serif-d mt-1 text-[14px] italic" style={{ color: '#e6c373' }}>
        {meta.tagline}
      </p>

      <p className="font-body mt-5 text-[13.5px] leading-relaxed" style={{ color: 'rgba(251,233,183,0.82)' }}>
        {meta.description}
      </p>

      <div className="mt-5 flex items-start gap-2.5 text-[12px] leading-relaxed" style={{ color: 'rgba(230,195,115,0.78)' }}>
        <svg
          width="12"
          height="12"
          viewBox="-7 -7 14 14"
          fill="#e6c373"
          className="mt-1 shrink-0"
          aria-hidden="true"
        >
          <path d={sparklePath(6.5)} />
        </svg>
        <span>{meta.hint}</span>
      </div>

      {(onPrev || onNext) && (
        <div className="mt-8 flex items-center gap-3">
          <button
            type="button"
            className="lb-btn"
            onClick={onPrev}
            disabled={!onPrev || activeIndex === 0}
            aria-label="Previous chapter"
            title="Previous chapter"
          >
            <ChevronLeft size={18} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lb-btn"
            onClick={onNext}
            disabled={!onNext || (!isIntro && activeIndex === last)}
            aria-label="Next chapter"
            title="Next chapter"
          >
            <ChevronRight size={18} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      )}
    </aside>
  );
}

export function MobileShowcase({
  vw,
  vh,
  activeIndex,
  scrollLocked = false,
  onIndex,
  musicOn,
  onToggleMusic,
  onOpenStoryboard,
}: MobileShowcaseProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const didInitScroll = useRef(false);
  const [outerLit, setOuterLit] = useState<[number, number]>([0, 0]);
  const outerTimers = useRef<[number | null, number | null]>([null, null]);

  const isDesktop = vw >= 920;
  const last = HERO_STEPS.length - 1;

  const scale = isDesktop
    ? Math.max(0.65, Math.min((vh - 52) / PHONE_H, (vw - 640) / PHONE_W, 1.85))
    : Math.max(0.5, Math.min(vw / SCREEN_W, vh / SCREEN_H));
  const mobileDesignW = Math.max(SCREEN_W, vw / scale);

  useEffect(() => {
    const t = outerTimers.current;
    return () => {
      if (t[0]) window.clearTimeout(t[0]);
      if (t[1]) window.clearTimeout(t[1]);
    };
  }, []);

  // Position scroll container at activeIndex on mount and when intro unlocks
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const sectionH = el.clientHeight || (isDesktop ? SCREEN_H : vh);
    if (!didInitScroll.current || scrollLocked) {
      el.scrollTop = activeIndex * sectionH;
      didInitScroll.current = true;
    }
  }, [activeIndex, isDesktop, vh, scrollLocked]);

  const scrollToStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(last, idx));
      onIndex(clamped);
      const el = scrollRef.current;
      if (!el) return;
      const sectionH = el.clientHeight || (isDesktop ? SCREEN_H : vh);
      el.scrollTo({ top: clamped * sectionH, behavior: 'smooth' });
    },
    [last, onIndex, isDesktop, vh],
  );

  // Sync activeIndex naturally as user scrolls smoothly
  const handleScroll = useCallback(() => {
    if (scrollLocked) return;
    const el = scrollRef.current;
    if (!el) return;
    const sectionH = el.clientHeight;
    if (sectionH <= 0) return;
    const nearest = Math.max(0, Math.min(last, Math.round(el.scrollTop / sectionH)));
    if (nearest !== activeIndex) onIndex(nearest);
  }, [scrollLocked, last, activeIndex, onIndex]);

  const ringOuter = (side: 0 | 1) => {
    playChandelierChime(side === 0 ? 0 : 2);
    const existing = outerTimers.current[side];
    if (existing) window.clearTimeout(existing);
    setOuterLit(([l, r]) => (side === 0 ? [l + 1, r] : [l, r + 1]));
    outerTimers.current[side] = window.setTimeout(() => {
      setOuterLit(([l, r]) => (side === 0 ? [0, r] : [l, 0]));
    }, 1800);
  };

  return (
    <div
      className="star-wall relative flex min-h-screen w-full items-center justify-center overflow-hidden"
      style={{ minHeight: '100dvh' }}
    >
      {isDesktop && <DesktopStageDecor onRingChandelier={ringOuter} outerLit={outerLit} />}

      {isDesktop ? (
        /* Desktop & Laptop: 3-column showcase with native smooth vertical scroll inside the phone */
        <div className="relative z-10 mx-auto flex w-full max-w-[1220px] items-center justify-center gap-10 px-8 py-4">
          <DesktopLeftColumn activeIndex={activeIndex} onSelect={scrollToStep} onOpenStoryboard={onOpenStoryboard} />

          <main className="flex flex-col items-center">
            <div className="lb-phone">
              <Scaled width={PHONE_W} height={PHONE_H} scale={scale}>
                <PhoneFrame>
                  <div
                    ref={scrollRef}
                    onScroll={handleScroll}
                    className={`no-scrollbar relative h-full w-full ${scrollLocked ? 'overflow-hidden' : 'overflow-y-auto'}`}
                    style={{ scrollBehavior: 'smooth', overscrollBehavior: 'contain' }}
                  >
                    {HERO_STEPS.map((s, i) => (
                      <div key={s.id} className="relative h-full w-full shrink-0 overflow-hidden">
                        <Screen
                          index={i + 1}
                          interactive={!scrollLocked}
                          onGo={(screenIdx) => scrollToStep(screenIdx - 1)}
                          musicOn={musicOn}
                          onToggleMusic={onToggleMusic}
                        />
                      </div>
                    ))}
                  </div>
                </PhoneFrame>
              </Scaled>
            </div>
          </main>

          <DesktopRightColumn
            activeIndex={activeIndex}
            onPrev={() => scrollToStep(activeIndex - 1)}
            onNext={() => scrollToStep(activeIndex + 1)}
          />
        </div>
      ) : (
        /* Mobile: native continuous smooth vertical scroll across all full-screen pages */
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className={`no-scrollbar relative z-10 h-dvh w-full ${scrollLocked ? 'overflow-hidden' : 'overflow-y-auto'}`}
          style={{ scrollBehavior: 'smooth', overscrollBehavior: 'contain' }}
        >
          {HERO_STEPS.map((s, i) => (
            <div
              key={s.id}
              className="relative flex h-dvh w-full items-center justify-center overflow-hidden"
              style={{ background: 'linear-gradient(180deg, #040818 0%, #060d24 52%, #030614 100%)' }}
            >
              {s.id === 'invite' && <GoldWaterfallCanvas calmCenter={false} withFloor seed={88} />}
              {(s.id === 'rsvp' || s.id === 'details') && (
                <>
                  <Picture
                    asset={s.id === 'rsvp' ? 'introArch' : 'detailsBg'}
                    alt=""
                    loading="lazy"
                    className="art pointer-events-none absolute inset-0 h-full w-full object-cover"
                    style={{ objectPosition: s.id === 'rsvp' ? '50% 50%' : '50% 40%' }}
                  />
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        s.id === 'rsvp'
                          ? 'linear-gradient(180deg, rgba(4,7,20,0.48) 0%, rgba(4,7,20,0.16) 45%, rgba(4,7,20,0.52) 100%)'
                          : 'linear-gradient(180deg, rgba(4,7,20,0.52) 0%, rgba(4,7,20,0.42) 45%, rgba(4,7,20,0.72) 100%)',
                    }}
                  />
                  {s.id === 'rsvp' && <StarRainCanvas seed={2027} />}
                  {s.id === 'details' && <SlowStarsCanvas seed={311} />}
                </>
              )}

              <div className="relative z-10 flex h-full w-full items-center justify-center">
                <Scaled width={mobileDesignW} height={SCREEN_H} scale={scale}>
                  <div className="relative h-full w-full overflow-hidden">
                    <div className="relative mx-auto h-full" style={{ width: SCREEN_W }}>
                      <Screen
                        index={i + 1}
                        interactive={!scrollLocked}
                        fullBleed
                        onGo={(screenIdx) => scrollToStep(screenIdx - 1)}
                        musicOn={musicOn}
                        onToggleMusic={onToggleMusic}
                      />
                    </div>
                  </div>
                </Scaled>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
