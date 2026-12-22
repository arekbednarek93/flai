const CARGO_CALLSIGNS = new Set([
  "ABW",
  "ABX",
  "ADB",
  "AJT",
  "ATN",
  "BCS",
  "BOX",
  "CAO",
  "CKK",
  "CKS",
  "CLX",
  "CSS",
  "DHK",
  "FDX",
  "GEC",
  "GTI",
  "ICV",
  "KYE",
  "LCO",
  "MNB",
  "MPH",
  "NCR",
  "PAC",
  "RCF",
  "RUN",
  "SQC",
  "TAY",
  "TPA",
  "UPS",
  "VDA",
  "WGN",
  "YZR",
]);

const CARGO_TYPES = new Set([
  "A337",
  "A3ST",
  "BLCF",
  "MD11F",
]);

const CARGO_OPERATOR =
  /\b(CARGO|FREIGHT|FREIGHTER|CARGOLUX|FEDEX|FEDERAL EXPRESS|UNITED PARCEL|ATLAS AIR|KALITTA|POLAR AIR|ABX AIR|AEROLOGIC|AIRBRIDGE|WESTERN GLOBAL|CARGOJET|EUROPEAN AIR TRANSPORT|VOLGA[- ]?DNEPR|ANTONOV AIRLINES|NIPPON CARGO|SILK WAY|AMAZON AIR|STAR AIR)\b|\b(UPS|DHL|TNT)\b/;

const CARGO_DESCRIPTION = /\b(CARGO|FREIGHTER|FREIGHT)\b/;

const FREIGHTER_TYPE = /^(?!F\d)[A-Z0-9]{3,5}F$/;

export interface CargoIdentity {
  callsign: string | null;
  typeCode: string | null;
  description: string | null;
  operator: string | null;
  military: boolean;
}

function callsignPrefix(callsign: string | null): string | null {
  const compact = callsign?.toUpperCase().replace(/[^A-Z0-9]/g, "") ?? "";
  const prefix = compact.slice(0, 3);
  return /^[A-Z]{3}$/.test(prefix) ? prefix : null;
}

export function isCargoAircraft(identity: CargoIdentity): boolean {
  if (identity.military) {
    return false;
  }

  const operator = identity.operator?.toUpperCase() ?? "";
  const description = identity.description?.toUpperCase() ?? "";
  const type = identity.typeCode?.toUpperCase() ?? "";
  const prefix = callsignPrefix(identity.callsign);

  if (CARGO_OPERATOR.test(operator) || CARGO_DESCRIPTION.test(description)) {
    return true;
  }
  if (CARGO_TYPES.has(type) || FREIGHTER_TYPE.test(type)) {
    return true;
  }
  return prefix != null && CARGO_CALLSIGNS.has(prefix);
}
