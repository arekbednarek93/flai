import { describe, expect, it } from "vitest";
import { normalizeAdsbResponse, normalizeOpenSkyStates } from "./normalize";

describe("normalize", () => {
  it("normalizes ADS-B v2 aircraft and drops records without position", () => {
    const aircraft = normalizeAdsbResponse({
      ac: [
        {
          hex: "48AF01",
          flight: "LOT7NA  ",
          r: "SP-LVB",
          t: "B38M",
          lat: 52.1,
          lon: 21.0,
          alt_baro: 21725,
          gs: 320.9,
          track: 259,
          squawk: "7700",
          dbFlags: 0,
        },
        { hex: "abcdef", flight: "NOPOS" },
      ],
    });

    expect(aircraft).toHaveLength(1);
    expect(aircraft[0]?.hex).toBe("48af01");
    expect(aircraft[0]?.callsign).toBe("LOT7NA");
    expect(aircraft[0]?.emergency).toBe(true);
    expect(aircraft[0]?.icon).toBe("jet");
    expect(aircraft[0]?.cargo).toBe(false);
  });

  it("marks cargo flights from callsign or operator", () => {
    const aircraft = normalizeAdsbResponse({
      ac: [
        {
          hex: "3c675a",
          flight: "UPS214",
          t: "B744",
          ownOp: "United Parcel Service",
          lat: 51.2,
          lon: 19.4,
          alt_baro: 28000,
        },
      ],
    });

    expect(aircraft[0]?.cargo).toBe(true);
  });

  it("keeps public technical ADS-B fields for the details panel", () => {
    const aircraft = normalizeAdsbResponse({
      ac: [
        {
          hex: "48af0b",
          lat: 52.3,
          lon: 20.1,
          roll: -0.7,
          track_rate: -0.03,
          nav_qnh: 1013.6,
          nav_modes: ["autopilot", "althold"],
          tat: 11,
          nic: 8,
          nac_p: 10,
          sil: 3,
          rssi: -18.6,
          nav_altitude_fms: 3008,
          type: "adsb_icao",
        },
      ],
    });

    expect(aircraft[0]?.rollDeg).toBe(-0.7);
    expect(aircraft[0]?.navModes).toEqual(["autopilot", "althold"]);
    expect(aircraft[0]?.positionSource).toBe("adsb_icao");
    expect(aircraft[0]?.selectedAltitudeFmsFt).toBe(3008);
  });

  it("treats ground altitude and military flags", () => {
    const aircraft = normalizeAdsbResponse({
      aircraft: [
        {
          hex: "ae266c",
          t: "AS65",
          category: "A7",
          lat: 20.6,
          lon: -156.8,
          alt_baro: "ground",
          dbFlags: 1,
        },
      ],
    });

    expect(aircraft[0]?.onGround).toBe(true);
    expect(aircraft[0]?.military).toBe(true);
    expect(aircraft[0]?.icon).toBe("helicopter");
  });

  it("converts OpenSky SI units", () => {
    const aircraft = normalizeOpenSkyStates([
      [
        "48af01",
        "LOT7NA  ",
        "Poland",
        1,
        1,
        21.0,
        52.0,
        1000,
        false,
        100,
        90,
        5,
        null,
        1100,
        "1000",
        false,
        0,
      ],
    ]);

    expect(aircraft[0]?.callsign).toBe("LOT7NA");
    expect(aircraft[0]?.altBaroFt ?? 0).toBeGreaterThan(3200);
    expect(aircraft[0]?.groundSpeedKt ?? 0).toBeGreaterThan(190);
    expect(aircraft[0]?.icon).toBe("unknown");
  });

  it("maps OpenSky emitter categories onto aircraft shapes", () => {
    const aircraft = normalizeOpenSkyStates([
      ["abc001", "LOT7NA", "Poland", 1, 1, 21, 52, 1000, false, 100, 90, 0, null, 1100, "1000", false, 0, 4],
      ["abc002", "RCH123", "United States", 1, 1, 21, 52, 1000, false, 100, 90, 0, null, 1100, "1000", false, 0, 6],
      ["abc003", "HELI1", "Poland", 1, 1, 21, 52, 400, false, 40, 90, 0, null, 420, "1000", false, 0, 8],
    ]);

    expect(aircraft.map((item) => item.icon)).toEqual(["jet", "heavy", "helicopter"]);
  });
});
