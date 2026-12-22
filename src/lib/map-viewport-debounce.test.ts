import { afterEach, describe, expect, it, vi } from "vitest";
import { createMoveDebouncer, MAP_MOVE_DEBOUNCE_MS } from "./map-viewport-debounce";

describe("map viewport debounce", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("publishes only after movement stays idle for 400 ms", () => {
    vi.useFakeTimers();
    const publish = vi.fn();
    const debouncer = createMoveDebouncer(MAP_MOVE_DEBOUNCE_MS, publish);

    debouncer.schedule();
    vi.advanceTimersByTime(250);
    debouncer.cancel();
    debouncer.schedule();
    vi.advanceTimersByTime(399);
    expect(publish).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(publish).toHaveBeenCalledTimes(1);
  });
});
