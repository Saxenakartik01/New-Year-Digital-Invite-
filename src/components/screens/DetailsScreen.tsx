import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { playGlassClink } from '../../lib/chime';
import { sparklePath } from '../Deco';
import { Picture } from '../Picture';
import { SlowStarsCanvas } from '../SlowStarsCanvas';
import type { ScreenProps } from './types';

/* All coordinates are in screen px (206 × 464). */

const HIGHLIGHTS = ['Live Music & DJ', 'Gourmet Dinner', 'Midnight Toast', 'Sky Fireworks'];

function HangerIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9.9 5.4a2.1 2.1 0 1 1 3 1.9c-.6.3-.9.7-.9 1.3" />
      <path d="M12 8.6 3.6 15.2a1.3 1.3 0 0 0 .8 2.3h15.2a1.3 1.3 0 0 0 .8-2.3L12 8.6Z" />
    </svg>
  );
}

function DetailCard({ icon, label, title, sub }: { icon: ReactNode; label: string; title: string; sub: string }) {
  return (
    <div
      className="flex items-center gap-2.5 rounded-xl px-3 py-2"
      style={{
        background: 'rgba(6, 10, 28, 0.64)',
        border: '1px solid rgba(226, 190, 110, 0.32)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
      }}
    >
      <span
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#d4aa55]/70 bg-[#0b1335]/80 text-[#f3d995]"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="font-caps text-[6.5px] tracking-[0.16em]" style={{ color: 'rgba(233, 204, 133, 0.72)' }}>
          {label}
        </p>
        <p className="font-serif-d truncate text-[10.5px] leading-tight" style={{ color: '#fbe9b7' }}>
          {title}
        </p>
        <p className="font-body truncate text-[8px]" style={{ color: 'rgba(241, 234, 214, 0.78)' }}>
          {sub}
        </p>
      </div>
    </div>
  );
}

const GLASS_FADE = 'linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%)';

export function DetailsScreen({ interactive = false, fullBleed = false }: ScreenProps) {
  const [cheersKey, setCheersKey] = useState(0);
  const cheersTimer = useRef<number | null>(null);
  const clinkTimer = useRef<number | null>(null);
  const tab = interactive ? 0 : -1;

  useEffect(() => {
    return () => {
      if (cheersTimer.current !== null) window.clearTimeout(cheersTimer.current);
      if (clinkTimer.current !== null) window.clearTimeout(clinkTimer.current);
    };
  }, []);

  const handleCheers = () => {
    if (!interactive) return;
    if (cheersTimer.current !== null) window.clearTimeout(cheersTimer.current);
    if (clinkTimer.current !== null) window.clearTimeout(clinkTimer.current);
    setCheersKey((k) => k + 1);
    // Play crystal clink right as the rims meet in slow motion
    clinkTimer.current = window.setTimeout(() => playGlassClink(), 450);
    cheersTimer.current = window.setTimeout(() => {
      setCheersKey(0);
    }, 2150);
  };

  return (
    <div className={fullBleed ? 'absolute inset-0' : 'screen-details absolute inset-0'}>
      {!fullBleed && (
        <>
          <Picture
            asset="detailsBg"
            alt=""
            loading="lazy"
            className="art absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: '50% 40%' }}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(4,7,20,0.42) 0%, rgba(4,7,20,0.34) 45%, rgba(4,7,20,0.72) 100%)',
            }}
          />
          <SlowStarsCanvas compact seed={311} />
        </>
      )}

      {/* Art-Deco gold corner filigree & hanging star ornaments */}
      <svg
        className="pointer-events-none absolute inset-x-0 top-0 z-10"
        width="206"
        height="90"
        viewBox="0 0 206 90"
        fill="none"
        aria-hidden="true"
      >
        {/* Top-left & top-right stepped Art-Deco corners */}
        <g stroke="#e2be6e" strokeOpacity="0.65">
          <path d="M8 28V8H28" strokeWidth="0.9" />
          <path d="M12 22V12H22" strokeWidth="0.6" strokeOpacity="0.6" />
          <path d="M198 28V8H178" strokeWidth="0.9" />
          <path d="M194 22V12H184" strokeWidth="0.6" strokeOpacity="0.6" />
        </g>
        {/* Delicate hanging gold stars */}
        <line x1="26" y1="0" x2="26" y2="38" stroke="#e6c373" strokeWidth="0.55" strokeOpacity="0.55" />
        <path d={sparklePath(4.5)} transform="translate(26 41)" fill="#fbe9b7" className="twinkle" />
        <line x1="180" y1="0" x2="180" y2="32" stroke="#e6c373" strokeWidth="0.55" strokeOpacity="0.55" />
        <path
          d={sparklePath(4)}
          transform="translate(180 35)"
          fill="#f3d995"
          className="twinkle"
          style={{ animationDelay: '-2s' }}
        />
      </svg>

      {/* Header */}
      <div className="relative z-10 px-4 pt-11 text-center">
        <p className="font-caps text-[7px] tracking-[0.22em]" style={{ color: '#e9cc85' }}>
          New Year’s Eve &bull; 2027
        </p>
        <h3 className="font-display gold-text gold-glow mt-1 text-[23px] leading-none tracking-[0.06em]">
          Event Details
        </h3>
        <div className="mt-2.5 flex items-center justify-center gap-2" aria-hidden="true">
          <span className="h-px w-10" style={{ background: 'linear-gradient(90deg, transparent, #d4aa55)' }} />
          <svg width="8" height="8" viewBox="-7 -7 14 14" fill="#e6c373">
            <path d={sparklePath(6)} />
          </svg>
          <span className="h-px w-10" style={{ background: 'linear-gradient(90deg, #d4aa55, transparent)' }} />
        </div>
      </div>

      {/* Frosted glass detail cards */}
      <div className="relative z-10 mt-3.5 flex flex-col gap-2 px-3.5">
        <DetailCard
          icon={<Calendar size={11} strokeWidth={1.5} aria-hidden="true" />}
          label="Date & Time"
          title="December 31, 2026"
          sub="8:00 PM – Midnight & Beyond"
        />
        <DetailCard
          icon={<MapPin size={11} strokeWidth={1.5} aria-hidden="true" />}
          label="Venue"
          title="Sharrmere Grand Lawns"
          sub="City Center Pavilion"
        />
        <DetailCard
          icon={<HangerIcon />}
          label="Dress Code"
          title="Evening Glamour"
          sub="Black Tie • Gold & Midnight"
        />

        {/* Highlights card */}
        <div
          className="rounded-xl px-3 py-2.5"
          style={{
            background: 'rgba(6, 10, 28, 0.64)',
            border: '1px solid rgba(226, 190, 110, 0.32)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
          }}
        >
          <p className="font-caps mb-1.5 text-center text-[6.5px] tracking-[0.18em]" style={{ color: '#e9cc85' }}>
            Evening Highlights
          </p>
          <div className="grid grid-cols-2 gap-x-2 gap-y-1">
            {HIGHLIGHTS.map((item) => (
              <div key={item} className="flex items-center gap-1.5 text-[7.8px]" style={{ color: '#f1ead6' }}>
                <span className="h-1 w-1 shrink-0 rounded-full bg-[#e6c373]" aria-hidden="true" />
                <span className="truncate">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Separated interactive champagne glasses — tap to clink & cheers */}
      <button
        type="button"
        tabIndex={tab}
        onClick={handleCheers}
        aria-label="Tap glasses to clink and cheers"
        className="absolute bottom-1 left-1/2 z-20 flex h-[86px] w-[124px] -translate-x-1/2 cursor-pointer items-end justify-center bg-transparent focus-visible:outline-none"
        style={{ WebkitMaskImage: GLASS_FADE, maskImage: GLASS_FADE }}
      >
        {cheersKey > 0 && (
          <>
            {/* Champagne splash & droplets erupting between the clinked rims */}
            <svg
              key={`splash-${cheersKey}`}
              className="cheers-splash pointer-events-none absolute bottom-[62px] left-1/2 -translate-x-1/2"
              width="66"
              height="46"
              viewBox="0 0 66 46"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M33 44 C31 32, 26 24, 18 16 M33 44 C33 30, 34 20, 33 8 M33 44 C36 33, 41 25, 48 18"
                stroke="#ffe9a6"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.85"
              />
              <path
                d="M33 43 C29 35, 22 30, 14 27 M33 43 C38 35, 44 31, 52 28"
                stroke="#f3cf7a"
                strokeWidth="0.9"
                strokeLinecap="round"
                opacity="0.7"
              />
              {[
                [16, 14, 1.4],
                [23, 9, 1.1],
                [33, 5, 1.6],
                [41, 10, 1.2],
                [50, 16, 1.3],
                [12, 24, 1.0],
                [27, 19, 0.9],
                [39, 20, 1.0],
                [54, 25, 1.1],
                [29, 13, 0.8],
                [37, 15, 0.85],
              ].map(([cx, cy, r], i) => (
                <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 === 0 ? '#fff8dc' : '#f7d47c'} />
              ))}
            </svg>
            <span
              key={`toast-${cheersKey}`}
              className="cheers-toast font-serif-d pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] italic tracking-wider text-[#fbe9b7]"
              style={{ textShadow: '0 0 10px rgba(255, 224, 140, 0.9)' }}
            >
              Cheers!
            </span>
          </>
        )}
        <Picture
          key={`l-${cheersKey}`}
          asset="champagneLeft"
          alt=""
          loading="lazy"
          className={`art cheers-left h-[82px] w-[41px] object-contain${cheersKey > 0 ? ' is-clinking' : ''}`}
        />
        <Picture
          key={`r-${cheersKey}`}
          asset="champagneRight"
          alt=""
          loading="lazy"
          className={`art cheers-right h-[82px] w-[41px] object-contain${cheersKey > 0 ? ' is-clinking' : ''}`}
        />
      </button>

      {/* Subtle Art-Deco bottom corner flourishes */}
      <svg
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10"
        width="206"
        height="48"
        viewBox="0 0 206 48"
        fill="none"
        stroke="#d4aa55"
        aria-hidden="true"
      >
        <g strokeOpacity="0.45">
          <path d="M0 48 C14 46, 26 36, 32 22" strokeWidth="0.7" />
          <path d="M0 48 C10 47, 19 40, 23 30" strokeWidth="0.55" />
          <path d="M206 48 C192 46, 180 36, 174 22" strokeWidth="0.7" />
          <path d="M206 48 C196 47, 187 40, 183 30" strokeWidth="0.55" />
        </g>
        <path d={sparklePath(3.2)} transform="translate(20 39)" fill="#fbe9b7" stroke="none" opacity="0.75" />
        <path d={sparklePath(3.2)} transform="translate(186 39)" fill="#fbe9b7" stroke="none" opacity="0.75" />
      </svg>

      {/* Golden bottom border line */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20"
        aria-hidden="true"
        style={{
          height: 2,
          background: 'linear-gradient(90deg, transparent 0%, #c99c48 18%, #fbe9b7 50%, #c99c48 82%, transparent 100%)',
          boxShadow: '0 0 10px rgba(243, 217, 149, 0.65)',
        }}
      />
    </div>
  );
}
