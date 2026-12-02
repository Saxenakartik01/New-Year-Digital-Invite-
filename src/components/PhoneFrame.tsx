import type { ReactNode } from 'react';

/** Design-pixel size of one handset; the screen inside is 206 × 464. */
export const SCREEN_W = 206;
export const SCREEN_H = 464;
export const PHONE_W = 216;
export const PHONE_H = 474;

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative" style={{ width: PHONE_W, height: PHONE_H }}>
      {/* hardware keys */}
      <span className="phone-key" style={{ left: -1.5, top: 96, height: 14 }} />
      <span className="phone-key" style={{ left: -1.5, top: 124, height: 26 }} />
      <span className="phone-key" style={{ left: -1.5, top: 158, height: 26 }} />
      <span className="phone-key" style={{ right: -1.5, top: 140, height: 44 }} />

      <div className="phone-body absolute inset-0">
        <div className="phone-glass absolute" style={{ inset: 3 }}>
          <div className="phone-screen absolute overflow-hidden" style={{ inset: 2 }}>
            {children}
            <div className="phone-island" />
          </div>
        </div>
      </div>
    </div>
  );
}
