import { useEffect, useState } from 'react';
import { navigationRef } from '../navigation/navigationRef';

/** The screen in front, for overlays that live outside every screen. */
export function useCurrentRoute(): string | undefined {
  const [route, setRoute] = useState(() => (navigationRef.isReady() ? navigationRef.getCurrentRoute()?.name : undefined));
  useEffect(() => navigationRef.addListener('state', () => setRoute(navigationRef.getCurrentRoute()?.name)), []);
  return route;
}
