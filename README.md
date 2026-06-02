```markdown
# FlightTracker — Flight Tracking & Operations Dashboard

A real-time Aviation Operations Dashboard built with Angular 16+ and Leaflet Maps,
enabling operations personnel to monitor flights, view routes, and track KPIs.

---

## Prerequisites

Ensure the following are installed before proceeding:

| Tool | Version |
|------|---------|
| Node.js | 18.x or higher |
| npm | 9.x or higher |
| Angular CLI | 16.x or higher |

Verify installations:

```bash
node -v
npm -v
ng version
```

Install Angular CLI globally if not present:

```bash
npm install -g @angular/cli@16
```

---

## Installation

**1. Clone the repository**

```bash
git clone https://github.com/your-username/flight-tracker.git
cd flight-tracker
```

**2. Install dependencies**

```bash
npm install
```

This installs all required packages including:
- `leaflet` + `@types/leaflet`
- `leaflet.markercluster` + `@types/leaflet.markercluster`
- Angular core packages (`@angular/forms`, `@angular/router`, `@angular/common/http`)
- `rxjs`

---

## Running the Development Server

```bash
ng serve
```

Navigate to `http://localhost:4200` in your browser. The app auto-reloads on source file changes.

To run on a custom port:

```bash
ng serve --port 4300
```

---

## Building for Production

```bash
ng build --configuration production
```

Output is generated in the `dist/flight-tracker/` directory with AOT compilation,
tree-shaking, and minification applied.

---

## Running Unit Tests

```bash
ng test
```

Runs unit tests via [Karma](https://karma-runner.github.io) with live reload.

For a single non-watch run:

```bash
ng test --watch=false --browsers=ChromeHeadless
```

---

## Project Structure

```
src/
├── app/
│   ├── core/
│   │   ├── models/
│   │   │   ├── flight.model.ts         # Flight & Airport interfaces, FlightStatus type
│   │   │   └── airport.model.ts
│   │   └── services/
│   │       ├── flight.service.ts       # Data loading, filtering, KPIs via RxJS
│   │       └── map.service.ts
│   ├── shared/
│   │   └── components/
│   │       └── kpi-card/               # Reusable KPI metric card
│   ├── features/
│   │   ├── dashboard/                  # Root layout — wires all child components
│   │   ├── map/                        # Leaflet map, markers, clustering, routes
│   │   ├── flight-list/                # Filterable flight list with reactive forms
│   │   └── flight-detail/              # Selected flight detail panel
│   ├── app-routing.module.ts
│   ├── app.module.ts
│   └── app.component.ts
├── assets/
│   └── data/
│       └── flights.json                # Mock data — 20 flights with full metadata
└── styles.scss                         # Global CSS variables and theme definitions
```

---

## Features

- **Interactive Leaflet Map** — dark-themed CartoDB basemap with 20 mock flights plotted
- **Plane Markers** — rotated per heading, color-coded by status, with hover popups
- **Marker Clustering** — groups nearby flights at lower zoom levels
- **Route Visualization** — polyline drawn on flight selection with completed-segment highlight
- **Flight Detail Panel** — aircraft type, route, altitude, speed, progress bar, ETD/ETA
- **KPI Dashboard** — total, active, delayed, arrived, scheduled, cancelled counts
- **Search & Filters** — reactive forms filtering by callsign, status, origin, destination
- **Dark/Light Mode** — toggleable theme with matching map tile layer swap
- **Responsive Layout** — adapts for desktop (3-column) and tablet (2-column) viewports

---

## Mock Data

All flight data is served from `src/assets/data/flights.json`.
No backend is required. The file contains 20 flights across global routes with fields:

- `flightNumber`, `callsign`, `aircraftType`
- `origin` / `destination` — IATA code, name, city, lat/lng
- `status` — `active | delayed | arrived | scheduled | cancelled`
- `currentLat`, `currentLng`, `altitude`, `speed`, `heading`
- `estimatedDeparture`, `estimatedArrival`, `progress`

To add or modify flights, edit `src/assets/data/flights.json` directly.
The service picks up changes on the next page load.

---

## Environment Notes

- The app uses no external API keys. All map tiles are fetched from CartoDB's public CDN.
- Leaflet icon assets are loaded from `unpkg.com`. An active internet connection is
  required for tile rendering and marker icons.
- If running in a restricted network, download Leaflet assets locally and update
  the icon paths in `src/polyfills.ts` and `map.component.ts` accordingly.

---

## Known Limitations

- Flight positions are static mock data. There is no real-time position update without
  a backend or live aviation API (e.g. OpenSky Network, FlightAware).
- Route polylines use straight great-circle approximations, not actual flight path data.

---

## Extending the App

**Connect a live data source:**
Replace the `HttpClient` call in `FlightService.loadFlights()` with a polling interval:

```typescript
interval(30000).pipe(
  startWith(0),
  switchMap(() => this.http.get<{ flights: Flight[] }>('YOUR_API_ENDPOINT'))
).subscribe(data => this.flightsSubject.next(data.flights));
```

**Add weather overlays:**
Integrate OpenWeatherMap tile layers into `MapComponent.initMap()`:

```typescript
L.tileLayer(
  `https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=YOUR_KEY`
).addTo(this.map);
```

---

## License

MIT
```