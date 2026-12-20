import { describe, expect, it } from "vitest";
import { altitudeBand, classifyIcon, normalizeSquawk } from "./classify";

describe("classify", () => {
  it("does not treat Hawker or HondaJet type codes as helicopters", () => {
    expect(
      classifyIcon({
        typeCode: "H25B",
        category: "A2",
        description: "HAWKER 800",
        military: false,
      }),
    ).toBe("jet");
    expect(
      classifyIcon({
        typeCode: "HDJT",
        category: "A1",
        description: "HONDA HA-420 HONDAJET",
        military: false,
      }),
    ).toBe("jet");
  });

  it("classifies rotorcraft by category, description, or known type", () => {
    expect(
      classifyIcon({
        typeCode: "AS65",
        category: "A7",
        description: null,
        military: true,
      }),
    ).toBe("helicopter");
    expect(
      classifyIcon({
        typeCode: "H60",
        category: null,
        description: "SIKORSKY UH-60",
        military: true,
      }),
    ).toBe("helicopter");
  });

  it("pads squawk codes and bands altitude", () => {
    expect(normalizeSquawk(21)).toBe("0021");
    expect(altitudeBand(false, 35000, false)).toBe("high");
    expect(altitudeBand(true, 0, false)).toBe("ground");
    expect(altitudeBand(false, 12000, true)).toBe("emergency");
  });
});
