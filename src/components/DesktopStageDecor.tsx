import { Firework, StarField, sparklePath } from './Deco';
import { Picture } from './Picture';

interface DesktopStageDecorProps {
  onRingChandelier?: (side: 0 | 1) => void;
  outerLit?: [number, number];
}

const SKY_MASK =
  'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.65) 55%, transparent 100%), linear-gradient(to left, #000 0%, #000 65%, transparent 100%)';

/**
 * Festive New Year desktop/laptop backdrop matching the 3-column showcase aesthetic:
 * top-left hanging chandeliers & gold stars, top-right fireworks, bottom-right skyline &
 * champagne flutes, and shimmering golden waterfall/floor reflections.
 */
export function DesktopStageDecor({ onRingChandelier, outerLit = [0, 0] }: DesktopStageDecorProps) {
  return (
    <>
      {/* Deep midnight starry sky + subtle bottom horizon glow (waterfall stays inside the hero phone view) */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 42%, #0c173d 0%, #060d24 55%, #030614 100%)',
        }}
      >
        <StarField seed={99} count={180} width={1440} height={900} />
        <div
          className="absolute inset-x-0 bottom-0"
          style={{
            height: 90,
            background:
              'linear-gradient(180deg, transparent 0%, rgba(212, 170, 85, 0.08) 55%, rgba(4, 7, 20, 0.85) 100%)',
          }}
        />
      </div>

      {/* Top-right celebratory fireworks */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <Firework x={1120} y={110} size={220} rotate={12} delay={0} opacity={0.78} />
        <Firework x={1280} y={190} size={170} rotate={-22} delay={1.6} opacity={0.68} />
        <Firework x={1020} y={200} size={130} rotate={28} delay={2.8} opacity={0.58} />

        {/* Hanging gold stars on top-left */}
        <svg className="absolute left-28 top-0 opacity-85" width="90" height="150" viewBox="0 0 90 150" fill="none">
          <line x1="24" y1="0" x2="24" y2="82" stroke="#e6c373" strokeWidth="0.7" strokeOpacity="0.65" />
          <path d={sparklePath(9)} transform="translate(24 88)" fill="#fbe9b7" />
          <line x1="62" y1="0" x2="62" y2="52" stroke="#e6c373" strokeWidth="0.6" strokeOpacity="0.55" />
          <path d={sparklePath(6.5)} transform="translate(62 58)" fill="#f3d995" />
        </svg>

        {/* Bottom-right city skyline silhouette & champagne flutes */}
        <Picture
          asset="skyline"
          alt=""
          className="art absolute bottom-0 right-0 opacity-55"
          style={{
            width: 460,
            height: 260,
            objectFit: 'cover',
            objectPosition: '50% 60%',
            WebkitMaskImage: SKY_MASK,
            maskImage: SKY_MASK,
            WebkitMaskComposite: 'source-in',
            maskComposite: 'intersect',
          }}
        />
        <Picture
          asset="champagne"
          alt=""
          className="art absolute bottom-2 right-6 opacity-90"
          style={{
            width: 170,
            height: 170,
            filter: 'drop-shadow(0 0 18px rgba(246, 205, 120, 0.35))',
          }}
        />
      </div>

      {/* Hanging chandeliers (interactive when onRingChandelier is provided) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
        {onRingChandelier ? (
          <>
            <button
              type="button"
              onClick={() => onRingChandelier(0)}
              aria-label="Ring left crystal chandelier"
              className="chandelier pointer-events-auto absolute left-2 top-[-4px] w-[148px] cursor-pointer focus-visible:outline-none"
            >
              {outerLit[0] > 0 && (
                <span
                  key={`hl-${outerLit[0]}`}
                  aria-hidden="true"
                  className="chandelier-halo pointer-events-none absolute -inset-4 rounded-full"
                />
              )}
              <Picture
                key={outerLit[0]}
                asset="chandelier"
                alt=""
                className={`art chandelier-img relative h-auto w-full${outerLit[0] > 0 ? ' is-lit' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={() => onRingChandelier(1)}
              aria-label="Ring right crystal chandelier"
              className="chandelier pointer-events-auto absolute right-2 top-[-4px] w-[148px] cursor-pointer focus-visible:outline-none"
              style={{ animationDelay: '-4s' }}
            >
              {outerLit[1] > 0 && (
                <span
                  key={`hr-${outerLit[1]}`}
                  aria-hidden="true"
                  className="chandelier-halo pointer-events-none absolute -inset-4 rounded-full"
                />
              )}
              <Picture
                key={outerLit[1]}
                asset="chandelier"
                alt=""
                className={`art chandelier-img relative h-auto w-full${outerLit[1] > 0 ? ' is-lit' : ''}`}
              />
            </button>
          </>
        ) : (
          <>
            <Picture
              asset="chandelier"
              alt=""
              className="art chandelier absolute left-2 top-[-4px] w-[148px]"
            />
            <Picture
              asset="chandelier"
              alt=""
              className="art chandelier absolute right-2 top-[-4px] w-[148px]"
              style={{ animationDelay: '-4s' }}
            />
          </>
        )}
      </div>
    </>
  );
}

