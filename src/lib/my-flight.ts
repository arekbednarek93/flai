const MY_FLIGHT_KEY = "flai-my-flight";

export function readMyFlight(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  const value = window.localStorage.getItem(MY_FLIGHT_KEY)?.trim().toUpperCase() ?? "";
  return value || null;
}

export function writeMyFlight(query: string | null): void {
  if (typeof window === "undefined") {
    return;
  }
  if (!query) {
    window.localStorage.removeItem(MY_FLIGHT_KEY);
  } else {
    window.localStorage.setItem(MY_FLIGHT_KEY, query);
  }
  window.dispatchEvent(new Event("flai:my-flight"));
}

export function readFlightSearchParam(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return new URLSearchParams(window.location.search).get("flight");
}

export function writeFlightSearchParam(query: string | null): void {
  const url = new URL(window.location.href);
  if (query) {
    url.searchParams.set("flight", query);
  } else {
    url.searchParams.delete("flight");
  }
  window.history.replaceState(null, "", url);
}
