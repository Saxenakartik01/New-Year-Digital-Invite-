export interface ScreenProps {
  /** true inside the enlarged preview; false for the static storyboard thumbnails */
  interactive?: boolean;
  /** jump to another screen (preview only) */
  onGo?: (index: number) => void;
  musicOn?: boolean;
  onToggleMusic?: () => void;
  /** true when rendered full-bleed on mobile without a phone bezel */
  fullBleed?: boolean;
  /** true when the intro clock has struck 12:00 midnight */
  midnight?: boolean;
  /** true when the intro watch & text hide for the sky-shot blast */
  hideContent?: boolean;
  /** jump straight from intro to the RSVP card */
  onOpenRsvp?: () => void;
}
