import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type Attending = 'yes' | 'no' | null;

export interface RsvpState {
  attending: Attending;
  name: string;
  guests: string;
  note: string;
  sent: boolean;
}

interface RsvpContextValue {
  rsvp: RsvpState;
  update: (patch: Partial<RsvpState>) => void;
}

const INITIAL: RsvpState = { attending: null, name: '', guests: '', note: '', sent: false };

const RsvpContext = createContext<RsvpContextValue | null>(null);

/** One shared reply, so the storyboard thumbnail and the enlarged preview always agree. */
export function RsvpProvider({ children }: { children: ReactNode }) {
  const [rsvp, setRsvp] = useState<RsvpState>(INITIAL);
  const value = useMemo<RsvpContextValue>(
    () => ({ rsvp, update: (patch) => setRsvp((s) => ({ ...s, ...patch })) }),
    [rsvp],
  );
  return <RsvpContext.Provider value={value}>{children}</RsvpContext.Provider>;
}

export function useRsvp(): RsvpContextValue {
  const ctx = useContext(RsvpContext);
  if (!ctx) throw new Error('useRsvp must be used inside <RsvpProvider>');
  return ctx;
}
