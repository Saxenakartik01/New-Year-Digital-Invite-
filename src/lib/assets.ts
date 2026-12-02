import bgAvif from '../assets/bg-night.avif';
import bg from '../assets/bg-night.webp';
import chandelier from '../assets/chandelier.webp';
import skylineAvif from '../assets/skyline.avif';
import skyline from '../assets/skyline.webp';
import firework from '../assets/firework.webp';
import coupleCutout from '../assets/couple-cutout.webp';
import rsvpCouple from '../assets/rsvp-couple.webp';
import detailsBgAvif from '../assets/details-bg.avif';
import detailsBg from '../assets/details-bg.webp';
import introArchAvif from '../assets/intro-arch.avif';
import introArch from '../assets/intro-arch.webp';
import champagne from '../assets/champagne.webp';
import champagneLeft from '../assets/champagne-left.webp';
import champagneRight from '../assets/champagne-right.webp';

/**
 * Artwork is imported (not served from /public) so the single-file build inlines it.
 * Photographic scenes provide AVIF + WebP via <Picture>; transparent cutouts use optimized RGBA WebP.
 */
export const IMG = {
  bg,
  chandelier,
  skyline,
  firework,
  coupleCutout,
  rsvpCouple,
  detailsBg,
  introArch,
  champagne,
  champagneLeft,
  champagneRight,
} as const;

export type ImageKey = keyof typeof IMG;

export const MEDIA: Record<ImageKey, { webp: string; avif?: string; width: number; height: number }> = {
  bg: { webp: bg, avif: bgAvif, width: 1200, height: 900 },
  chandelier: { webp: chandelier, width: 280, height: 280 },
  skyline: { webp: skyline, avif: skylineAvif, width: 540, height: 540 },
  firework: { webp: firework, width: 280, height: 280 },
  coupleCutout: { webp: coupleCutout, width: 420, height: 428 },
  rsvpCouple: { webp: rsvpCouple, width: 319, height: 480 },
  detailsBg: { webp: detailsBg, avif: detailsBgAvif, width: 576, height: 1024 },
  introArch: { webp: introArch, avif: introArchAvif, width: 682, height: 1024 },
  champagne: { webp: champagne, width: 260, height: 260 },
  champagneLeft: { webp: champagneLeft, width: 120, height: 240 },
  champagneRight: { webp: champagneRight, width: 120, height: 240 },
};

export const STEPS = [
  { id: 'teaser', num: '01', name: 'Teaser' },
  { id: 'invite', num: '02', name: 'Invite' },
  { id: 'details', num: '03', name: 'Details' },
  { id: 'rsvp', num: '04', name: 'RSVP' },
] as const;

/** Deterministic PRNG (mulberry32) so decorative sparkles land in the same place on every render. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
