# Squawk 7700

An air traffic control simulator that runs fully in the browser, with no server and no internet connection. You are the controller for a busy airport. Give aircraft headings, altitudes and speeds, and land every flight safely.

Built with React, TypeScript, Tailwind and Vite.

## Run

```
npm install
npm run dev
```

Then open http://localhost:5173/.

## Current state

- Radar scope with range rings every 10 NM and one runway at the centre
- Five aircraft spawn at the edge, heading for the airport, with random callsigns, altitudes and speeds
- Radar refresh once a second, with short position trails
- Click an aircraft to select it, then type `H 270` (heading), `A 3000` (altitude) or `S 180` (speed)
- An aircraft counts as landed when it reaches the airport at or below 3,000 ft
- One fixed flight model for every aircraft: standard rate turns, 2,000 ft per minute climb and descent
- Traffic uses `Math.random`, so every load is different
- No separation checks, no weather, no runway direction, no scoring

## Planned

- Seeded traffic and exact replay from the same commands
- Flight model per aircraft type, with performance tables, wake categories and fuel
- Airport model with runways, approach routes, holding fixes and taxiways
- Command parser with pilot read-backs, holds, approach clearances and handoffs
- Separation and conflict prediction in 3D, with alerts and incident reports
- Weather, NOTAMs and emergencies (squawk 7700) that change the rules mid-session
- Scoring for safety, delays and fuel
- A dev panel opened with `?dev`

## Licence

MIT
