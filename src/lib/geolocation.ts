export interface UserLocation {
  lat: number;
  lon: number;
}

export function readUserLocation(position: GeolocationPosition): UserLocation | null {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return null;
  }
  return { lat, lon };
}

export function requestCurrentLocation(): Promise<UserLocation> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(Object.assign(new Error("unsupported"), { code: 2 }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = readUserLocation(position);
        if (!location) {
          reject(Object.assign(new Error("invalid"), { code: 2 }));
          return;
        }
        resolve(location);
      },
      (error) => reject(error),
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      },
    );
  });
}

export function isLocationDenied(error: unknown): boolean {
  return Boolean(error && typeof error === "object" && "code" in error && error.code === 1);
}
