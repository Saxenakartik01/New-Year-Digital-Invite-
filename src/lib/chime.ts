/**
 * A tiny generative music-box loop built with the Web Audio API (no audio files).
 * Returns a function that fades the music out and releases the audio context.
 */
const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51]; // C major pentatonic, C5–E6
const PATTERN = [0, 2, 4, 5, 4, 2, 3, 1, 0, 3, 5, 7, 5, 3, 4, 2];
const STEP = 0.44;

export function startChimes(): () => void {
  const Ctor: typeof AudioContext | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return () => {};

  const ctx = new Ctor();
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.8);
  master.connect(ctx.destination);

  // soft echo for a little shimmer
  const delay = ctx.createDelay(1);
  delay.delayTime.value = STEP * 0.75;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.3;
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(master);

  const pluck = (freq: number, at: number, volume: number) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(volume, at + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, at + 1.5);
    osc.connect(env);
    env.connect(master);
    env.connect(delay);
    osc.start(at);
    osc.stop(at + 1.6);
  };

  let step = 0;
  let next = ctx.currentTime + 0.12;
  const schedule = () => {
    while (next < ctx.currentTime + 0.5) {
      const freq = NOTES[PATTERN[step % PATTERN.length]];
      pluck(freq, next, 0.5);
      if (step % 4 === 0) pluck(freq / 2, next, 0.32);
      next += STEP;
      step += 1;
    }
  };
  schedule();
  const timer = window.setInterval(schedule, 120);

  return () => {
    window.clearInterval(timer);
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.1);
    window.setTimeout(() => void ctx.close().catch(() => undefined), 500);
  };
}

let sharedCtx: AudioContext | null = null;
const CRYSTAL_CHORDS = [
  [1567.98, 1975.53, 2349.32, 3135.96], // G6 major9 shimmer
  [1760.0, 2217.46, 2637.02, 3520.0],   // A6 crystal
  [1318.51, 1661.22, 1975.53, 2637.02], // E6 crystal
  [1975.53, 2489.02, 2959.96, 3951.07], // B6 crystal
];

/** Plays a delicate crystal-glass chime when a chandelier is clicked. */
export function playChandelierChime(variant = 0): void {
  const Ctor: typeof AudioContext | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return;

  if (!sharedCtx || sharedCtx.state === 'closed') sharedCtx = new Ctor();
  const ctx = sharedCtx;
  if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);

  const chord = CRYSTAL_CHORDS[Math.abs(variant) % CRYSTAL_CHORDS.length];
  const now = ctx.currentTime;

  chord.forEach((freq, i) => {
    const start = now + i * 0.035;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = i % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.055 / (1 + i * 0.35), start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.35);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 1.4);
  });
}

/** Plays a crisp crystal wine/champagne glass clink sound. */
export function playGlassClink(): void {
  const Ctor: typeof AudioContext | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return;

  if (!sharedCtx || sharedCtx.state === 'closed') sharedCtx = new Ctor();
  const ctx = sharedCtx;
  if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);

  const now = ctx.currentTime;
  const partials = [
    { freq: 2340, amp: 0.08, dur: 0.85 },
    { freq: 3520, amp: 0.055, dur: 0.65 },
    { freq: 4980, amp: 0.03, dur: 0.45 },
    { freq: 1170, amp: 0.035, dur: 0.35 },
  ];

  partials.forEach(({ freq, amp, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(amp, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  });
}
