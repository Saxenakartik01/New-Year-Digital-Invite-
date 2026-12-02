import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Pause, Volume2 } from 'lucide-react';
import musicUrl from './assets/music.mp3';
import { FlowBoard, STAGE_H, STAGE_W, Storyboard } from './components/Board';
import { IntroPage } from './components/IntroPage';
import { Lightbox } from './components/Lightbox';
import { MobileShowcase } from './components/MobileShowcase';
import { TapShine } from './components/TapShine';
import { RsvpProvider } from './lib/rsvp';
import { useViewport } from './lib/useViewport';

export default function App() {
  const { w, h } = useViewport();
  const [entered, setEntered] = useState(false);
  const [heroVisible, setHeroVisible] = useState(false);
  const [view, setView] = useState<'showcase' | 'storyboard'>('showcase');
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [musicOn, setMusicOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio(musicUrl);
      audio.loop = true;
      audio.preload = 'auto';
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const startMusic = useCallback(() => {
    const audio = getAudio();
    audio
      .play()
      .then(() => setMusicOn(true))
      .catch(() => setMusicOn(false));
  }, [getAudio]);

  const openRsvpFromIntro = useCallback(() => {
    startMusic();
    setActiveIndex(2);
    setHeroVisible(true);
    setEntered(true);
  }, [startMusic]);

  const toggleMusic = useCallback(() => {
    const audio = getAudio();
    if (!audio.paused) {
      audio.pause();
      setMusicOn(false);
    } else {
      audio
        .play()
        .then(() => setMusicOn(true))
        .catch(() => setMusicOn(false));
    }
  }, [getAudio]);

  const closeLightbox = useCallback(() => {
    setOpen(null);
  }, []);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (entered) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [entered]);

  // Landscape viewports get the artwork as one faithfully scaled canvas;
  // portrait / small ones get the same pieces stacked and enlarged.
  const fit = Math.min(w / STAGE_W, h / STAGE_H);
  const useStage = fit >= 0.56 && w / h >= 1.2;

  return (
    <RsvpProvider>
      <div
        className={`hero-stage${heroVisible || entered ? ' is-visible' : ''}`}
        aria-hidden={!entered}
        inert={!entered || undefined}
      >
        {view === 'showcase' ? (
          <MobileShowcase
            vw={w}
            vh={h}
            activeIndex={activeIndex}
            scrollLocked={!entered}
            onIndex={setActiveIndex}
            musicOn={musicOn}
            onToggleMusic={toggleMusic}
            onOpenStoryboard={() => setView('storyboard')}
          />
        ) : (
          <>
            {useStage ? <Storyboard w={w} scale={fit} onOpen={setOpen} /> : <FlowBoard w={w} onOpen={setOpen} />}
            <button
              type="button"
              onClick={() => setView('showcase')}
              className="font-caps fixed left-4 top-4 z-40 inline-flex items-center gap-2 rounded-full border border-[#e2be6e]/60 bg-[#060a1e]/85 px-4 py-2 text-[11px] tracking-[0.16em] text-[#fbe9b7] backdrop-blur-sm transition-colors hover:border-[#fbe9b7] hover:bg-[#101944]"
              style={{ cursor: 'pointer' }}
            >
              <ArrowLeft size={13} strokeWidth={1.6} aria-hidden="true" />
              <span>Interactive View</span>
            </button>
          </>
        )}
      </div>

      {!entered && (
        <IntroPage
          vw={w}
          vh={h}
          onStartMusic={startMusic}
          onExiting={() => setHeroVisible(true)}
          onEnter={() => {
            setHeroVisible(true);
            setEntered(true);
          }}
          onOpenRsvp={openRsvpFromIntro}
        />
      )}

      {entered && (
        <button
          type="button"
          onClick={toggleMusic}
          aria-label={musicOn ? 'Pause music' : 'Play music'}
          aria-pressed={musicOn}
          title={musicOn ? 'Pause music' : 'Play music'}
          className={`fixed bottom-4 right-4 z-40 grid h-11 w-11 place-items-center rounded-full border transition-all sm:bottom-6 sm:right-6 ${
            musicOn
              ? 'border-[#fbe9b7] bg-[#e6c373] text-[#070d24] shadow-[0_0_24px_rgba(243,217,149,0.55)]'
              : 'border-[#e2be6e]/75 bg-[#080d26]/80 text-[#f3d995] shadow-[0_0_16px_rgba(0,0,0,0.5)] hover:border-[#fbe9b7] hover:bg-[#101944]'
          }`}
          style={{ cursor: 'pointer', backdropFilter: 'blur(6px)' }}
        >
          {musicOn ? <Pause size={18} strokeWidth={2} aria-hidden="true" /> : <Volume2 size={18} strokeWidth={1.8} aria-hidden="true" />}
        </button>
      )}

      {open !== null && (
        <Lightbox
          index={open}
          vw={w}
          vh={h}
          musicOn={musicOn}
          onToggleMusic={toggleMusic}
          onIndex={setOpen}
          onClose={closeLightbox}
        />
      )}

      <TapShine />
    </RsvpProvider>
  );
}
