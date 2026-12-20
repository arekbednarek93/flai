# FLAI

FLAI is a fast, ad-free, open-source live aircraft radar for the browser. It plots ADS-B traffic on a MapLibre map, interpolates motion between updates, and shows telemetry, photos, filters, and a selected-flight trail.

## Features

- Live aircraft from public ADS-B feeds (`adsb.lol`, with `adsb.fi` and OpenSky fallbacks)
- WebGL symbol layer for hundreds of aircraft at once
- Dead-reckoning interpolation between ~5 s polls
- Aircraft drawer with photo, photographer credit, and camera follow
- Search and filters for military, helicopters, ground/airborne, altitude, and emergency squawks
- Aviation / metric units and Dark / Light / Satellite basemaps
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

Viewport queries are capped at 250 NM, matching the public ADS-B point endpoints.

`npm run dev` and `npm run build` copy the MapLibre worker into `public/vendor/maplibre-gl` so the map can load tiles under Next.js Turbopack.
