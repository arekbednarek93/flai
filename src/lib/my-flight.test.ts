import { afterEach, describe, expect, it, vi } from "vitest";
import {
  readFlightSearchParam,
  readMyFlight,
  writeFlightSearchParam,
  writeMyFlight,
} from "./my-flight";

function stubWindow(search = "") {
  const store = new Map<string, string>();
  const location = {
    href: `http://localhost/${search}`,
    search,
  };
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    },
    location,
    history: {
      replaceState: (_state: unknown, _title: string, url: string) => {
        const next = new URL(url);
        location.href = next.toString();
        location.search = next.search;
      },
    },
    dispatchEvent: vi.fn(),
  });
}

describe("my flight storage", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("stores and clears the saved flight in the browser", () => {
    stubWindow();
    writeMyFlight("lo5ed");
    expect(readMyFlight()).toBe("LO5ED");
    writeMyFlight(null);
    expect(readMyFlight()).toBeNull();
  });

  it("reads and updates the shareable flight query", () => {
    stubWindow("?flight=LO5ED");
    expect(readFlightSearchParam()).toBe("LO5ED");
    writeFlightSearchParam("PGT67WB");
    expect(readFlightSearchParam()).toBe("PGT67WB");
    writeFlightSearchParam(null);
    expect(readFlightSearchParam()).toBeNull();
  });
});
