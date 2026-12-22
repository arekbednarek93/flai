export const MAP_MOVE_DEBOUNCE_MS = 400;

export function createMoveDebouncer(delayMs: number, publish: () => void) {
  let timer: ReturnType<typeof setTimeout> | 0 = 0;

  return {
    schedule() {
      globalThis.clearTimeout(timer);
      timer = globalThis.setTimeout(() => {
        timer = 0;
        publish();
      }, delayMs);
    },
    cancel() {
      globalThis.clearTimeout(timer);
      timer = 0;
    },
  };
}
