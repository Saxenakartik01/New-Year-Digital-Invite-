import type { KeyboardEvent } from 'react';
import { Gem, Layers, Pointer, Smartphone } from 'lucide-react';
import { STEPS, seeded } from '../lib/assets';
import { BaselineText, StepLabel, Strands, sparklePath, type Strand } from './Deco';
import { PHONE_H, PHONE_W, PhoneFrame } from './PhoneFrame';
import { Picture } from './Picture';
import { Scaled } from './Scaled';
import { Screen } from './screens';

/* ------------------------------------------------------------------ */
/* Geometry of the storyboard artwork (design px)                       */
/* ------------------------------------------------------------------ */
export const STAGE_W = 1200;
export const STAGE_H = 896;
const UPPER_H = 836; // everything above the brushed-metal bar
const BAR_H = STAGE_H - UPPER_H;

const PHONE_CENTERS = [178, 457, 766, 1033];
const PHONE_TOP = 322;
const LABEL_TOP = 283;

const PANELS = [
  { x: 20, y: 18, w: 602, h: 804 },
  { x: 640, y: 18, w: 542, h: 804 },
];

/** cx = centre line, w = image width (the fitting itself is ~69% of that) */
const CHANDELIERS = [
  { cx: 62, w: 168, delay: 0 },
  { cx: 580, w: 164, delay: -3 },
  { cx: 1135, w: 164, delay: -6 },
];

const STAGE_STRANDS: Strand[] = [
  // beside the left chandelier
  { x: 98, len: 150, o: 0.8, d: 0 },
  { x: 105, len: 215, o: 0.9, d: 1.2 },
  { x: 112, len: 125, o: 0.7, d: 2.1 },
  { x: 119, len: 275, o: 0.95, d: 0.6 },
  { x: 127, len: 170, o: 0.75, d: 3 },
  { x: 134, len: 235, o: 0.85, d: 1.8 },
  { x: 141, len: 110, o: 0.6, d: 2.6 },
  // left of the centre chandelier
  { x: 511, len: 160, o: 0.75, d: 0.4 },
  { x: 519, len: 230, o: 0.9, d: 1.6 },
  { x: 526, len: 185, o: 0.8, d: 2.8 },
  { x: 534, len: 255, o: 0.95, d: 0.9 },
  { x: 542, len: 135, o: 0.7, d: 2.2 },
  { x: 550, len: 205, o: 0.85, d: 3.3 },
  // right panel, left side
  { x: 653, len: 195, o: 0.8, d: 1.1 },
  { x: 661, len: 125, o: 0.7, d: 2.4 },
  { x: 669, len: 245, o: 0.95, d: 0.2 },
  { x: 678, len: 165, o: 0.8, d: 3.1 },
  { x: 687, len: 215, o: 0.9, d: 1.7 },
  { x: 696, len: 105, o: 0.6, d: 0.7 },
  // left of the right chandelier
  { x: 1081, len: 175, o: 0.8, d: 2 },
  { x: 1089, len: 235, o: 0.95, d: 0.5 },
  { x: 1096, len: 145, o: 0.7, d: 2.9 },
  { x: 1104, len: 205, o: 0.85, d: 1.3 },
];

const SKY = (() => {
  const r = seeded(101);
  return Array.from({ length: 380 }, () => ({
    x: +(r() * STAGE_W).toFixed(1),
    y: +(Math.pow(r(), 1.35) * 800).toFixed(1),
    s: +(0.3 + Math.pow(r(), 3) * 1.0).toFixed(2),
    o: +(0.3 + r() * 0.7).toFixed(2),
    gold: r() > 0.8,
    tw: r() > 0.9,
    d: +(r() * 6).toFixed(1),
  }));
})();

const SPARKLES: [number, number, number][] = [
  [735, 118, 6.5],
  [848, 205, 6],
  [1015, 232, 5],
  [688, 213, 5],
  [905, 62, 5.5],
  [975, 150, 4.5],
  [1060, 96, 4.5],
  [800, 128, 4],
  [468, 52, 4.5],
  [170, 56, 4],
  [262, 262, 4.5],
  [392, 266, 4],
  [912, 268, 4.5],
  [1128, 262, 4],
  [560, 196, 4],
];

/**
 * The photo backdrop only shows through at the far left, far right and centre —
 * exactly where the artwork has its fairy-lit trees — leaving open sky elsewhere.
 */
const BG_MASK =
  'linear-gradient(90deg, transparent 0%, #000 3%, #000 8.5%, transparent 17%, transparent 83%, #000 91.5%, #000 97%, transparent 100%), radial-gradient(ellipse 13% 46% at 51.5% 54%, #000 30%, transparent 100%)';

function notched(x: number, y: number, w: number, h: number, n: number): string {
  const r = x + w;
  const b = y + h;
  return `M${x + n} ${y}H${r - n}V${y + n}H${r}V${b - n}H${r - n}V${b}H${x + n}V${b - n}H${x}V${y + n}H${x + n}Z`;
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                        */
/* ------------------------------------------------------------------ */

/** Title lock-up on a 400 × 176 canvas. */
export function TitleBlock() {
  return (
    <div className="relative" style={{ width: 400, height: 176 }}>
      <h1 aria-label="A Night Under the Stars">
        <BaselineText y={50} size={53} squeeze={0.9} textClassName="font-display gold-text" glowClassName="gold-glow">
          A NIGHT UNDER
        </BaselineText>
        <BaselineText y={97} size={53} squeeze={0.9} textClassName="font-display gold-text" glowClassName="gold-glow">
          THE STARS
        </BaselineText>
      </h1>
      <p
        className="font-caps absolute inset-x-0 whitespace-nowrap text-center"
        style={{
          top: 111,
          fontSize: 18.5,
          lineHeight: '22px',
          letterSpacing: '0.163em',
          paddingLeft: '0.163em',
          fontWeight: 500,
          color: '#e9cc85',
        }}
      >
        New Year 2027
      </p>
      <p
        className="font-caps absolute inset-x-0 whitespace-nowrap text-center"
        style={{
          top: 146,
          fontSize: 15,
          lineHeight: '20px',
          letterSpacing: '0.168em',
          paddingLeft: '0.168em',
          fontWeight: 500,
          color: '#ecd59b',
        }}
      >
        Mobile Digital Invite Storyboard
      </p>
    </div>
  );
}

/** A handset thumbnail that opens the enlarged, interactive preview. */
function PhoneButton({ index, onOpen }: { index: number; onOpen: (index: number) => void }) {
  const step = STEPS[index];
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen(index);
    }
  };
  return (
    <div
      role="button"
      tabIndex={0}
      className="phone-button"
      aria-label={`Open the ${step.num} ${step.name} screen`}
      onClick={() => onOpen(index)}
      onKeyDown={onKeyDown}
    >
      <PhoneFrame>
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <Screen index={index} />
        </div>
      </PhoneFrame>
      <span className="phone-hint" aria-hidden="true">
        Tap to open
      </span>
    </div>
  );
}

function BarItems({ stacked = false }: { stacked?: boolean }) {
  const gap = (px: number) => ({ marginLeft: stacked ? 12 : px });
  return (
    <>
      <span className="bar-item">
        <Smartphone size={27} strokeWidth={1.2} aria-hidden="true" />
        <span style={gap(6)}>Mobile-First</span>
      </span>
      {!stacked && <span className="bar-sep" style={{ marginLeft: 26, marginRight: 23 }} aria-hidden="true" />}
      <span className="bar-item">
        <Layers size={28} strokeWidth={1.2} aria-hidden="true" />
        <span style={gap(16)}>Interactive Storyboard</span>
      </span>
      {!stacked && <span className="bar-sep" style={{ marginLeft: 21, marginRight: 15 }} aria-hidden="true" />}
      <span className="bar-item">
        <Gem size={26} strokeWidth={1.2} aria-hidden="true" />
        <span style={gap(14)}>Premium Experience</span>
      </span>
    </>
  );
}

function Gesture({ kind, label }: { kind: 'tap' | 'swipe' | 'press'; label: string }) {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      <Pointer x={7} y={11} size={24} strokeWidth={1.3} />
      {kind === 'tap' && <path d="M15 8V4.5M10.4 9.6 8.4 7M19.6 9.6l2-2.6" />}
      {kind === 'swipe' && <path d="M6 6.5h18M9 3.5l-3 3 3 3M21 3.5l3 3-3 3" />}
      {kind === 'press' && (
        <>
          <path d="M10.2 12.4a5 5 0 0 1 9.6 0" />
          <path d="M6.6 11.2a8.8 8.8 0 0 1 16.8 0" />
        </>
      )}
    </svg>
  );
}

function Gestures() {
  return (
    <>
      <Gesture kind="tap" label="Tap a screen to open it" />
      <Gesture kind="swipe" label="Swipe between screens" />
      <Gesture kind="press" label="Press and interact" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Storyboard stage (landscape) — a pixel-faithful 1200 × 896 canvas    */
/* ------------------------------------------------------------------ */
function StageBackdrop() {
  return (
    <>
      {/* open night sky */}
      <svg
        className="pointer-events-none absolute left-0 top-0"
        width={STAGE_W}
        height={UPPER_H}
        viewBox={`0 0 ${STAGE_W} ${UPPER_H}`}
        aria-hidden="true"
      >
        {SKY.map((s, i) => (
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
        {SPARKLES.map(([x, y, s], i) => (
          <path
            key={i}
            d={sparklePath(s)}
            transform={`translate(${x} ${y})`}
            fill="#fff8e6"
            className="twinkle"
            style={{ animationDelay: `${(i * 0.9) % 5}s`, animationDuration: '4.6s' }}
          />
        ))}
      </svg>

      {/* fairy-lit trees */}
      <Picture
        asset="bg"
        alt=""
        loading="lazy"
        className="art absolute"
        style={{
          left: 0,
          top: 0,
          width: STAGE_W,
          height: UPPER_H,
          objectFit: 'cover',
          objectPosition: '50% 30%',
          WebkitMaskImage: BG_MASK,
          maskImage: BG_MASK,
        }}
      />
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(180deg, rgba(5,9,26,0) 52%, rgba(5,9,26,.55) 100%)' }}
      />

      {/* art-deco panel frames */}
      <svg
        className="pointer-events-none absolute left-0 top-0"
        width={STAGE_W}
        height={UPPER_H}
        viewBox={`0 0 ${STAGE_W} ${UPPER_H}`}
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="frame-gold" x1="0" y1="0" x2={STAGE_W} y2={UPPER_H} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#f6dfa1" />
            <stop offset="0.28" stopColor="#c99c48" />
            <stop offset="0.52" stopColor="#f1d28a" />
            <stop offset="0.78" stopColor="#b78a3c" />
            <stop offset="1" stopColor="#ecd193" />
          </linearGradient>
        </defs>
        {PANELS.map((p) => (
          <g key={p.x} stroke="url(#frame-gold)">
            <rect x={p.x} y={p.y} width={p.w} height={p.h} strokeWidth="1.5" />
            <path d={notched(p.x + 9, p.y + 9, p.w - 18, p.h - 18, 14)} strokeWidth="1" opacity="0.88" />
            {[
              [p.x + 16, p.y + 16],
              [p.x + p.w - 16, p.y + 16],
              [p.x + 16, p.y + p.h - 16],
              [p.x + p.w - 16, p.y + p.h - 16],
            ].map(([cx, cy]) => (
              <rect
                key={`${cx}-${cy}`}
                x={cx - 2.6}
                y={cy - 2.6}
                width="5.2"
                height="5.2"
                strokeWidth="0.8"
                opacity="0.9"
                transform={`rotate(45 ${cx} ${cy})`}
              />
            ))}
          </g>
        ))}
      </svg>

      <Strands strands={STAGE_STRANDS} />

      {CHANDELIERS.map((c) => (
        <Picture
          key={c.cx}
          asset="chandelier"
          alt=""
          loading="lazy"
          className="art chandelier absolute"
          style={{ left: c.cx - c.w / 2, top: -1, width: c.w, height: c.w, animationDelay: `${c.delay}s` }}
        />
      ))}
    </>
  );
}

interface BoardProps {
  w: number;
  onOpen: (index: number) => void;
}

export function Storyboard({ w, scale, onOpen }: BoardProps & { scale: number }) {
  const left = (w - STAGE_W * scale) / 2;
  return (
    <div className="star-wall fixed inset-0 flex flex-col overflow-hidden">
      <main className="sky relative shrink-0" style={{ height: UPPER_H * scale }}>
        <div className="absolute top-0" style={{ left }}>
          <Scaled width={STAGE_W} height={UPPER_H} scale={scale}>
            <div className="stage absolute inset-0 overflow-hidden">
              <StageBackdrop />

              <div className="absolute" style={{ left: 121, top: 72 }}>
                <TitleBlock />
              </div>

              {STEPS.map((s, i) => (
                <section
                  key={s.id}
                  className="absolute"
                  style={{ left: PHONE_CENTERS[i] - PHONE_W / 2, top: LABEL_TOP, width: PHONE_W }}
                  aria-label={`${s.num} ${s.name}`}
                >
                  <div className="flex justify-center">
                    <StepLabel num={s.num} name={s.name} />
                  </div>
                  <div style={{ marginTop: PHONE_TOP - LABEL_TOP - 28 }}>
                    <PhoneButton index={i} onOpen={onOpen} />
                  </div>
                </section>
              ))}
            </div>
          </Scaled>
        </div>
      </main>

      <footer className="bar relative min-h-0 flex-1">
        <div className="absolute" style={{ left, top: '50%', marginTop: (-BAR_H * scale) / 2 }}>
          <Scaled width={STAGE_W} height={BAR_H} scale={scale}>
            <div className="bar-row absolute flex items-center" style={{ left: 246, top: 0, height: BAR_H }}>
              <BarItems />
            </div>
            <div
              className="absolute flex items-center"
              style={{ left: 1022, top: 0, height: BAR_H, gap: 14, color: '#e3c88c' }}
            >
              <Gestures />
            </div>
          </Scaled>
        </div>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Flow layout (portrait / small viewports) — same pieces, stacked      */
/* ------------------------------------------------------------------ */
const FLOW_BG_FADE = 'linear-gradient(180deg, #000 0%, #000 50%, transparent 100%)';

export function FlowBoard({ w, onOpen }: BoardProps) {
  const cols = w >= 860 ? 4 : w >= 540 ? 2 : 1;
  const cell = w / cols;
  const phoneScale =
    cols === 1
      ? Math.min((w - 76) / PHONE_W, 1.55)
      : Math.min((cell - (cols === 4 ? 30 : 44)) / PHONE_W, cols === 4 ? 1.3 : 1.4);
  const labelScale = Math.max(1, Math.min(phoneScale, 1.25));

  const cw = Math.max(130, Math.min(w * 0.36, 230)); // chandelier image width
  const between = (w - cw * 1.5 - 16) / 400; // title scale if it sat between the chandeliers
  const sideBySide = between >= 0.9;
  const titleScale = sideBySide ? Math.min(between, 1.35) : Math.min((w - 40) / 400, 1.35);
  const padTop = sideBySide ? 58 : cw * 0.95;

  const strands: Strand[] = [0, 1, 2, 3, 4].flatMap((i) => {
    const len = 70 + ((i * 53) % 90);
    return [
      { x: cw * 0.76 + i * 7, len, o: 0.8, d: i * 0.7 },
      { x: w - cw * 0.76 - i * 7, len: len + 20, o: 0.8, d: i * 0.5 + 0.3 },
    ];
  });

  return (
    <div className="star-wall relative flex min-h-screen flex-col overflow-x-hidden" style={{ minHeight: '100dvh' }}>
      {/* spare height (tall tablets) is shared evenly above, between and below the title and phones */}
      <div className="relative flex flex-1 flex-col justify-evenly">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden"
          style={{ height: Math.min(Math.max(w * 0.95, 460), 760) }}
          aria-hidden="true"
        >
          <Picture
            asset="bg"
            alt=""
            loading="lazy"
            className="art h-full w-full object-cover"
            style={{ objectPosition: '50% 20%', WebkitMaskImage: FLOW_BG_FADE, maskImage: FLOW_BG_FADE }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 75% 42% at 50% 46%, rgba(7,13,36,.78) 0%, rgba(7,13,36,.3) 70%, rgba(7,13,36,0) 100%)',
            }}
          />
        </div>

        {/* chandeliers always hang from the very top of the page */}
        <Strands strands={strands} />
        <Picture
          asset="chandelier"
          alt=""
          loading="lazy"
          className="art chandelier absolute"
          style={{ left: -cw * 0.12, top: -2, width: cw, height: cw }}
        />
        <Picture
          asset="chandelier"
          alt=""
          loading="lazy"
          className="art chandelier absolute"
          style={{ right: -cw * 0.12, top: -2, width: cw, height: cw, animationDelay: '-4s' }}
        />

        <header className="relative flex flex-col items-center" style={{ paddingTop: padTop, paddingBottom: 30 }}>
          <Scaled width={400} height={176} scale={titleScale}>
            <TitleBlock />
          </Scaled>
        </header>

        <main
          className="relative grid justify-items-center"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, rowGap: 46, padding: '6px 0 64px' }}
        >
          {STEPS.map((s, i) => (
            <section key={s.id} className="flex flex-col items-center" aria-label={`${s.num} ${s.name}`}>
              <Scaled width={120} height={28} scale={labelScale}>
                <StepLabel num={s.num} name={s.name} />
              </Scaled>
              <div style={{ height: 12 * labelScale }} />
              <Scaled width={PHONE_W} height={PHONE_H} scale={phoneScale}>
                <PhoneButton index={i} onOpen={onOpen} />
              </Scaled>
            </section>
          ))}
        </main>

        <div className="flow-frame" aria-hidden="true" />
      </div>

      <footer className="bar relative">
        <div
          className={`bar-row flex items-center justify-center ${cols === 1 ? 'flex-col' : 'flex-wrap'}`}
          style={{ padding: '20px 16px', rowGap: 14 }}
        >
          <BarItems stacked={cols === 1} />
          <span
            className="flex items-center"
            style={{ gap: 14, marginLeft: cols === 1 ? 0 : 28, color: '#e3c88c' }}
          >
            <Gestures />
          </span>
        </div>
      </footer>
    </div>
  );
}
