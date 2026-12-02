import { useEffect, useState } from 'react';

interface Viewport {
  w: number;
  h: number;
}

const read = (): Viewport => ({
  w: document.documentElement.clientWidth || window.innerWidth,
  h: window.innerHeight,
});

/** Live viewport size (scrollbar-aware), throttled to one update per frame. */
export function useViewport(): Viewport {
  const [vp, setVp] = useState<Viewport>(read);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const next = read();
        setVp((prev) => (prev.w === next.w && prev.h === next.h ? prev : next));
      });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(document.documentElement);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      ro?.disconnect();
    };
  }, []);

  return vp;
}
