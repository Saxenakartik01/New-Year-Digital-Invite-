import { DetailsScreen } from './DetailsScreen';
import { InviteScreen } from './InviteScreen';
import { RsvpScreen } from './RsvpScreen';
import { TeaserScreen } from './TeaserScreen';
import type { ScreenProps } from './types';

export function Screen({ index, ...props }: ScreenProps & { index: number }) {
  switch (index) {
    case 0:
      return <TeaserScreen {...props} />;
    case 1:
      return <InviteScreen {...props} />;
    case 2:
      return <DetailsScreen {...props} />;
    default:
      return <RsvpScreen {...props} />;
  }
}
