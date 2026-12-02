import { useEffect, useRef, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { STEPS } from '../lib/assets';
import { StepLabel } from './Deco';
import { PHONE_H, PHONE_W, PhoneFrame } from './PhoneFrame';
import { Scaled } from './Scaled';
import { Screen } from './screens';

interface LightboxProps {
  index: number;
  vw: number;
  vh: number;
  musicOn: boolean;
  onToggleMusic: () => void;
  onIndex: (index: number) => void;
  onClose: () => void;
}

const FOCUSABLE = 'button:not([disabled]):not([tabindex="-1"]), input, textarea';

/** Enlarged, fully interactive version of one storyboard screen. */
export function Lightbox({ index, vw, vh, musicOn, onToggleMusic, onIndex, onClose }: LightboxProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const last = STEPS.length - 1;
  const step = STEPS[index];
  const scale = Math.max(0.5, Math.min((vh - 128) / PHONE_H, (vw - 28) / PHONE_W, 2.3));
  const go = (i: number) => onIndex(Math.max(0, Math.min(last, i)));

  // move focus in, lock page scroll, restore both on close
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    // The handset is a scaled canvas, so its form fields have small CSS font sizes; stop iOS Safari
    // from auto-zooming the page when one is focused (manual pinch-zoom still works on iOS).
    const isIOS =
      /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    const viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    const viewportContent = viewport?.content;
    if (isIOS && viewport) viewport.content = `${viewportContent}, maximum-scale=1`;

    return () => {
      document.body.style.overflow = overflow;
      if (isIOS && viewport && viewportContent !== undefined) viewport.content = viewportContent;
      previous?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && rootRef.current) {
        const items = rootRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
        if (items.length === 0) return;
        const first = items[0];
        const final = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          final.focus();
        } else if (!e.shiftKey && document.activeElement === final) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      const el = e.target instanceof HTMLElement ? e.target : null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') onIndex(Math.min(last, index + 1));
      if (e.key === 'ArrowLeft') onIndex(Math.max(0, index - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, last, onClose, onIndex]);

  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) go(index + (dx < 0 ? 1 : -1));
    else if (index === 0 && dy < -56 && Math.abs(dy) > Math.abs(dx) * 1.4) go(1); // "swipe up to discover"
  };

  return (
    <div
      ref={rootRef}
      className="lightbox fixed inset-0 z-50 flex flex-col items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={`${step.num} ${step.name} screen preview`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        ref={closeRef}
        type="button"
        className="lb-btn absolute"
        style={{ right: 16, top: 14 }}
        onClick={onClose}
        aria-label="Close preview"
      >
        <X size={18} strokeWidth={1.6} aria-hidden="true" />
      </button>

      <Scaled width={120} height={28} scale={1.2}>
        <StepLabel num={step.num} name={step.name} />
      </Scaled>

      <div key={index} className="lb-phone" style={{ marginTop: 12 }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <Scaled width={PHONE_W} height={PHONE_H} scale={scale}>
          <PhoneFrame>
            <Screen index={index} interactive onGo={go} musicOn={musicOn} onToggleMusic={onToggleMusic} />
          </PhoneFrame>
        </Scaled>
      </div>

      <div className="flex items-center" style={{ marginTop: 14, gap: 12 }}>
        <button
          type="button"
          className="lb-btn"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          aria-label="Previous screen"
        >
          <ChevronLeft size={18} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <div className="flex items-center" style={{ gap: 2 }}>
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={`lb-dot${i === index ? ' is-on' : ''}`}
              onClick={() => go(i)}
              aria-label={`Go to ${s.num} ${s.name}`}
              aria-current={i === index ? 'step' : undefined}
            />
          ))}
        </div>
        <button
          type="button"
          className="lb-btn"
          onClick={() => go(index + 1)}
          disabled={index === last}
          aria-label="Next screen"
        >
          <ChevronRight size={18} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
