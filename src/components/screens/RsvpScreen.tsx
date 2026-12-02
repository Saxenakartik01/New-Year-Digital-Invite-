import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import { useRsvp } from '../../lib/rsvp';
import { GoldWaterfallCanvas } from '../GoldWaterfallCanvas';
import { Picture } from '../Picture';
import { StarRainCanvas } from '../StarRainCanvas';
import type { ScreenProps } from './types';

/* Screen is 206 × 464. */

export function RsvpScreen({ interactive = false, fullBleed = false }: ScreenProps) {
  const { rsvp, update } = useRsvp();
  const [touched, setTouched] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const tab = interactive ? 0 : -1;
  const showCard = !interactive || cardOpen;

  useEffect(() => {
    return () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    };
  }, []);

  const openCard = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setClosing(false);
    setCardOpen(true);
  };

  const closeCard = () => {
    if (closing) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setCardOpen(false);
      return;
    }
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      setClosing(false);
      setCardOpen(false);
      closeTimer.current = null;
    }, 300);
  };

  const noChoice = rsvp.attending === null;
  const noName = rsvp.name.trim() === '';
  const firstName = rsvp.name.trim().split(/\s+/)[0] ?? '';
  const guests = Number(rsvp.guests) || 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (noChoice || noName) {
      setTouched(true);
      return;
    }
    setTouched(false);
    update({ sent: true });
  };

  const error =
    noChoice && noName
      ? 'Please choose a reply and add your name.'
      : noChoice
        ? 'Please choose a reply above.'
        : 'Please add your name.';

  return (
    <div className={fullBleed ? 'absolute inset-0' : 'screen-rsvp absolute inset-0'}>
      {!fullBleed && (
        <>
          <Picture
            asset="introArch"
            alt=""
            loading="lazy"
            className="art absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: '50% 50%' }}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: showCard
                ? 'rgba(4, 7, 20, 0.55)'
                : 'linear-gradient(180deg, rgba(4,7,20,0.48) 0%, rgba(4,7,20,0.12) 48%, rgba(4,7,20,0.58) 100%)',
            }}
          />
          <StarRainCanvas compact seed={2027} />
        </>
      )}

      {!showCard && (
        <div className="relative z-10 flex flex-col items-center pt-10 text-center">
          <div className="px-4">
            <p
              className="font-caps text-[9.5px] tracking-[0.22em]"
              style={{ color: '#e9cc85', textShadow: '0 1px 4px rgba(4,7,20,0.9)' }}
            >
              New Year 2027
            </p>
            <h2 className="font-display gold-text gold-glow mt-1.5 text-[34px] leading-none tracking-[0.08em]">
              RSVP
            </h2>
            <p
              className="font-serif-d mt-1.5 text-[11px] italic"
              style={{ color: '#f7f0dc', textShadow: '0 1px 4px rgba(4,7,20,0.95)' }}
            >
              Will you join us under the stars?
            </p>
          </div>
        </div>
      )}

      {/* Couple at bottom center-left — always visible, walking very slowly forward toward the arch */}
      <div
        className="rsvp-couple-walk pointer-events-none absolute z-10"
        style={{ left: 14, bottom: 4, width: 136, height: 204 }}
      >
        <Picture
          asset="rsvpCouple"
          alt="Couple holding hands"
          loading="lazy"
          className="art h-full w-full object-contain object-bottom"
        />

        {!showCard && (
          <button
            type="button"
            tabIndex={tab}
            onClick={openCard}
            aria-label="Tap hands to open RSVP card"
            className="font-caps pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer whitespace-nowrap bg-transparent px-1 py-0.5 text-[7.5px] font-semibold tracking-[0.16em] text-[#fbe9b7] transition-opacity hover:opacity-85 focus-visible:outline-none"
            style={{
              left: '67%',
              top: '48%',
              textShadow: '0 1px 6px rgba(4, 7, 20, 0.98), 0 0 10px rgba(251, 233, 183, 0.65)',
            }}
          >
            Open RSVP
          </button>
        )}
      </div>

      {showCard && (
        <div className="relative z-20 flex h-full w-full items-center justify-center px-2.5">
          <div
            className={`rsvp-card-open relative w-full overflow-hidden${closing ? ' is-closing' : ''}`}
            style={{
              aspectRatio: '3 / 4.6',
              background: '#040406',
              border: '1px solid rgba(226, 190, 110, 0.5)',
              boxShadow: '0 18px 44px rgba(0, 0, 0, 0.78), 0 0 24px rgba(226, 190, 110, 0.14)',
            }}
          >
            {/* Top golden glitter waterfall curtain inside the black card */}
            <div className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden" style={{ height: 96 }}>
              <GoldWaterfallCanvas compact withFloor={false} seed={55} />
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(180deg, rgba(4,4,6,0.12) 0%, rgba(4,4,6,0.55) 75%, #040406 100%)',
                }}
              />
            </div>

            {interactive && (
              <button
                type="button"
                tabIndex={tab}
                onClick={closeCard}
                aria-label="Close RSVP card"
                className="absolute right-2.5 top-2.5 z-30 grid h-6 w-6 place-items-center rounded-full border border-[#e2be6e]/75 bg-[#040406]/85 text-[#fbe9b7] transition-colors hover:border-[#fbe9b7] hover:bg-[#1a1f3a]"
                style={{ cursor: 'pointer' }}
              >
                <X size={12} strokeWidth={2} aria-hidden="true" />
              </button>
            )}

            {/* Overlapping metallic gold 2027 */}
            <svg
              className="gold-glow-strong pointer-events-none relative z-10 mx-auto mt-2.5 block"
              width="124"
              height="52"
              viewBox="0 0 180 82"
              aria-label="2027"
            >
              <defs>
                <linearGradient id="rsvp-2027-gold" x1="0" y1="0" x2="0.8" y2="1">
                  <stop offset="0" stopColor="#fff4cf" />
                  <stop offset="0.3" stopColor="#efd07e" />
                  <stop offset="0.65" stopColor="#be8f38" />
                  <stop offset="1" stopColor="#f5da90" />
                </linearGradient>
              </defs>
              <g
                fill="none"
                stroke="url(#rsvp-2027-gold)"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* 2 */}
                <path d="M18 32 C18 19, 44 19, 44 33 C44 46, 18 57, 18 70 H48" />
                {/* 0 */}
                <ellipse cx="75" cy="42" rx="23" ry="26" />
                {/* 2 */}
                <path d="M97 32 C97 19, 123 19, 123 33 C123 46, 97 57, 97 70 H127" />
                {/* 7 */}
                <path d="M132 23 H164 L142 70" />
              </g>
            </svg>

            {/* Script-like RSVP title */}
            <h2
              className="font-serif-d gold-text relative z-10 text-center italic"
              style={{ fontSize: 19, lineHeight: '21px', letterSpacing: '0.06em' }}
            >
              RSVP
            </h2>
            <p
              className="font-caps relative z-10 mt-0.5 text-center"
              style={{ fontSize: 6.5, letterSpacing: '0.16em', color: '#e9cc85' }}
            >
              By the 15th of December
            </p>

            <div
              className="relative z-10 mx-auto my-2 h-px w-24"
              style={{ background: 'linear-gradient(90deg, transparent, #d4aa55, transparent)' }}
            />

            {rsvp.sent ? (
              <div className="relative z-10 px-4 pt-2 text-center" role="status">
                <span className="mx-auto flex h-7 w-7 items-center justify-center rounded-full border border-[#e6c373] bg-[#e6c373]/15 text-[#fbe9b7]">
                  <Check size={14} strokeWidth={2} aria-hidden="true" />
                </span>
                <p className="font-serif-d mt-2 text-[14px] text-[#fbe9b7]">
                  Thank you{firstName ? `, ${firstName}` : ''}!
                </p>
                <p className="font-body mt-1.5 text-[8.5px] leading-relaxed text-[#e6c373]/85">
                  {rsvp.attending === 'yes'
                    ? `We look forward to celebrating with you${guests > 1 ? ` and your party of ${guests}` : ''}.`
                    : 'We’ll miss you. Wishing you a sparkling start to 2027.'}
                </p>
                <button
                  type="button"
                  tabIndex={tab}
                  onClick={() => update({ sent: false })}
                  className="font-caps mt-3 text-[7.5px] tracking-[0.16em] text-[#e6c373] underline underline-offset-4 hover:text-[#fbe9b7]"
                  style={{ cursor: 'pointer' }}
                >
                  Edit Response
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="relative z-10 px-3.5 text-center">
                <p className="font-caps" style={{ fontSize: 6.2, letterSpacing: '0.12em', color: '#f3d995' }}>
                  Seats have been reserved in your name
                </p>

                {/* Circular gold radio options */}
                <div className="mx-auto mt-2 flex w-fit flex-col gap-1.5 text-left">
                  <button
                    type="button"
                    tabIndex={tab}
                    aria-pressed={rsvp.attending === 'yes'}
                    onClick={() => {
                      if (!interactive) return;
                      setTouched(false);
                      update({ attending: 'yes' });
                    }}
                    className="flex cursor-pointer items-center gap-2"
                  >
                    <span
                      className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border transition-all"
                      style={{
                        borderColor: rsvp.attending === 'yes' ? '#fbe9b7' : '#c99c48',
                        background: rsvp.attending === 'yes' ? '#e6c373' : 'transparent',
                        boxShadow: rsvp.attending === 'yes' ? '0 0 8px rgba(243,217,149,0.6)' : undefined,
                      }}
                    >
                      {rsvp.attending === 'yes' && <Check size={8} strokeWidth={2.6} className="text-[#040406]" />}
                    </span>
                    <span
                      className="font-caps"
                      style={{
                        fontSize: 6.8,
                        letterSpacing: '0.13em',
                        color: rsvp.attending === 'yes' ? '#fbe9b7' : '#e6c373',
                      }}
                    >
                      Accept with pleasure
                    </span>
                  </button>

                  <button
                    type="button"
                    tabIndex={tab}
                    aria-pressed={rsvp.attending === 'no'}
                    onClick={() => {
                      if (!interactive) return;
                      setTouched(false);
                      update({ attending: 'no' });
                    }}
                    className="flex cursor-pointer items-center gap-2"
                  >
                    <span
                      className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border transition-all"
                      style={{
                        borderColor: rsvp.attending === 'no' ? '#fbe9b7' : '#c99c48',
                        background: rsvp.attending === 'no' ? '#e6c373' : 'transparent',
                        boxShadow: rsvp.attending === 'no' ? '0 0 8px rgba(243,217,149,0.6)' : undefined,
                      }}
                    >
                      {rsvp.attending === 'no' && <Check size={8} strokeWidth={2.6} className="text-[#040406]" />}
                    </span>
                    <span
                      className="font-caps"
                      style={{
                        fontSize: 6.8,
                        letterSpacing: '0.13em',
                        color: rsvp.attending === 'no' ? '#fbe9b7' : '#e6c373',
                      }}
                    >
                      Decline with regret
                    </span>
                  </button>
                </div>

                <div
                  className="mx-auto my-2 h-px w-24"
                  style={{ background: 'linear-gradient(90deg, transparent, #d4aa55, transparent)' }}
                />

                <p className="font-caps mb-1.5" style={{ fontSize: 6.5, letterSpacing: '0.15em', color: '#d4aa55' }}>
                  # Attending &amp; Name
                </p>

                <div className="flex gap-1.5">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    tabIndex={tab}
                    readOnly={!interactive}
                    placeholder="#"
                    aria-label="Number of guests attending"
                    value={rsvp.guests}
                    onChange={(e) => update({ guests: e.target.value.replace(/\D/g, '') })}
                    className="font-caps w-7 rounded border border-[#c99c48]/50 bg-[#0b0c12] py-0.5 text-center text-[8px] text-[#fbe9b7] placeholder-[#c99c48]/50 focus:border-[#fbe9b7] focus:outline-none"
                  />
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    maxLength={40}
                    tabIndex={tab}
                    readOnly={!interactive}
                    placeholder="Your Name"
                    aria-label="Your name"
                    value={rsvp.name}
                    onChange={(e) => {
                      if (touched && e.target.value.trim()) setTouched(false);
                      update({ name: e.target.value });
                    }}
                    className={`font-caps min-w-0 flex-1 rounded border bg-[#0b0c12] px-2 py-0.5 text-[8px] text-[#fbe9b7] placeholder-[#c99c48]/50 focus:border-[#fbe9b7] focus:outline-none ${
                      touched && noName ? 'border-[#e06c55]' : 'border-[#c99c48]/50'
                    }`}
                  />
                </div>

                {touched && (noChoice || noName) && (
                  <p role="alert" className="mt-1 text-[7px] text-[#f0907a]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  tabIndex={tab}
                  className="font-caps mt-2 inline-flex items-center justify-center rounded-full border border-[#fbe9b7]/85 bg-[#e6c373]/90 px-4 py-1 text-[7.5px] font-semibold tracking-[0.16em] text-[#040406] transition-colors hover:bg-[#fbe9b7]"
                  style={{ cursor: 'pointer' }}
                >
                  Send RSVP
                </button>
              </form>
            )}
          </div>
        </div>
      )}
      {/* Credit badge at the bottom of the RSVP page */}
      <div className="pointer-events-none absolute inset-x-0 bottom-1.5 z-30 flex justify-center">
        <span
          className="font-caps rounded-full px-2.5 py-0.5 text-[5.8px] font-medium tracking-[0.14em]"
          style={{
            background: 'rgba(6, 10, 28, 0.48)',
            border: '1px solid rgba(226, 190, 110, 0.35)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            color: '#f3d995',
          }}
        >
          Designed by PatrikaStudio
        </span>
      </div>
    </div>
  );
}
