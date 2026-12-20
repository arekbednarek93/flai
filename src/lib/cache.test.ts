import { describe, expect, it, vi } from "vitest";
import { TtlCache } from "./cache";

describe("TtlCache", () => {
  it("returns fresh values and hides expired ones", () => {
    vi.useFakeTimers();
    const cache = new TtlCache<string>(1000);
    cache.set("lot", "ok");
    expect(cache.get("lot")).toBe("ok");
    vi.advanceTimersByTime(1001);
    expect(cache.get("lot")).toBeUndefined();
    vi.useRealTimers();
  });

  it("keeps a stale value inside the grace window", () => {
    vi.useFakeTimers();
    const cache = new TtlCache<string>(100);
    cache.set("lot", "stale");
    vi.advanceTimersByTime(150);
    expect(cache.get("lot")).toBeUndefined();
    expect(cache.getStale("lot", 1000)).toBe("stale");
    vi.advanceTimersByTime(1000);
    expect(cache.getStale("lot", 1000)).toBeUndefined();
    vi.useRealTimers();
  });
});
