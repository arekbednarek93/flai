# FLAI

FLAI is a fast, ad-free, open-source live aircraft radar for the browser. It plots ADS-B traffic on a MapLibre map, interpolates motion between updates, and shows telemetry, photos, filters, and a selected-flight trail.

## Features

- Live aircraft from public ADS-B feeds (`adsb.lol`, with `adsb.fi` and OpenSky fallbacks)
- Viewport coverage that loads traffic for the visible map window, including wider desktop views
- WebGL symbol layer for hundreds of aircraft at once
- Dead-reckoning interpolation between ~5 s polls
- Aircraft drawer with photo, photographer credit, route, speed profile, and camera follow
- Search and filters for military, helicopters, cargo, ground/airborne, altitude, and emergency squawks
- Settings for language, units, sky facts, ATC/FIR boundaries, and civilian or military airports
- Country outlines with a highlight for the country under the map center
- Small airfields, with Polish airport names in the Polish locale
- Sky facts for worldwide, EU, and Polish traffic, with flights that can be opened on the map
- Aviation / metric units and a dark CARTO basemap, with an OpenStreetMap fallback
- No paid API keys required

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm test
npm run lint
npm run build
```

## Deploy on Vercel

1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com/new).
3. Keep the defaults from `vercel.json`: install with `npm ci`, build with `npm run build`.
4. No environment variables are required.

Vercel will publish a free `*.vercel.app` URL. The MapLibre worker is copied during `npm run build`.

## Data sources

- Primary: `https://api.adsb.lol/v2/point/{lat}/{lon}/{radius}`
- Fallback: `https://opendata.adsb.fi/api/v2/lat/{lat}/lon/{lon}/dist/{radius}`
- Military: `https://api.adsb.lol/v2/mil`
- Photos: Planespotters.net public photo API, with photographer attribution
- Airports: OurAirports
- Country outlines: Natural Earth
- FIR boundaries: VATSpy, CC BY-SA 4.0

A single ADS-B point query is capped at 250 NM. When the map window is wider than that, FLAI requests several overlapping point queries and merges the aircraft in view.

`npm run dev` and `npm run build` copy the MapLibre worker into `public/vendor/maplibre-gl` so the map can load tiles under Next.js Turbopack.
