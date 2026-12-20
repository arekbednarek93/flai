export const DRAWER_TRANSITION_MS = 240;
export const DRAWER_TRANSITION_REDUCED_MS = 120;

export function drawerTransitionMs(reduceMotion: boolean): number {
  return reduceMotion ? DRAWER_TRANSITION_REDUCED_MS : DRAWER_TRANSITION_MS;
}
