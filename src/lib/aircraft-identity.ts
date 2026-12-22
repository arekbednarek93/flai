import type { Aircraft } from "@/types/flight";

interface AircraftIdentity {
  registration: string | null;
  typeCode: string | null;
  description: string | null;
  operator: string | null;
  category: string | null;
  military: boolean;
  cargo: boolean;
  icon: Aircraft["icon"];
  storedAt: number;
}

const IDENTITY_TTL_MS = 30 * 60_000;
const identities = new Map<string, AircraftIdentity>();

function hasIdentity(aircraft: Aircraft): boolean {
  return Boolean(aircraft.typeCode || aircraft.category || aircraft.icon !== "unknown");
}

export function rememberAircraftIdentity(aircraft: Aircraft[]): void {
  const now = Date.now();
  for (const item of aircraft) {
    if (!hasIdentity(item)) {
      continue;
    }
    identities.set(item.hex, {
      registration: item.registration,
      typeCode: item.typeCode,
      description: item.description,
      operator: item.operator,
      category: item.category,
      military: item.military,
      cargo: item.cargo,
      icon: item.icon,
      storedAt: now,
    });
  }
}

export function applyAircraftIdentity(aircraft: Aircraft[]): Aircraft[] {
  const now = Date.now();
  return aircraft.map((item) => {
    const known = identities.get(item.hex);
    if (!known) {
      return item;
    }
    if (now - known.storedAt > IDENTITY_TTL_MS) {
      identities.delete(item.hex);
      return item;
    }
    if (item.typeCode && item.icon !== "unknown") {
      return item;
    }
    return {
      ...item,
      registration: item.registration ?? known.registration,
      typeCode: item.typeCode ?? known.typeCode,
      description: item.description ?? known.description,
      operator: item.operator ?? known.operator,
      category: item.category ?? known.category,
      military: item.military || known.military,
      cargo: item.cargo || known.cargo,
      icon: item.icon === "unknown" || !item.typeCode ? known.icon : item.icon,
    };
  });
}

export function clearAircraftIdentityForTests(): void {
  identities.clear();
}
