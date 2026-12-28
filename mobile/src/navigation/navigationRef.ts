import { createNavigationContainerRef } from '@react-navigation/native';

/** Lets overlays that live above the screens, like game invitations, open one of them. */
export const navigationRef = createNavigationContainerRef<any>();

export function openScreen(name: string, params?: object): void {
  if (navigationRef.isReady()) navigationRef.navigate(name, params);
}

export const currentRoute = (): string | undefined => (navigationRef.isReady() ? navigationRef.getCurrentRoute()?.name : undefined);
