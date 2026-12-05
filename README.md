# LawHelper

A React (Vite) search engine that connects people with legal services nearby.
No firm data is stored: every search queries live public services.

- Language menu (English, Español, Français, 中文, Tiếng Việt, العربية; RTL supported)
- Legal service type menu
- City / state / ZIP field with autocomplete (OpenStreetMap Nominatim)
- Map of law firms (Leaflet + OpenStreetMap) with links to firm websites
- Hover/click a marker for a review summary: rating, number of reviews, response time

## Data sources
- Default: OpenStreetMap Overpass (free, no key). It has no review data, so the
  summary shows "No review data available".
- To get Google ratings and review counts, enable billing, Maps JavaScript API,
  Places API, and Places API (New) in Google Cloud, and set
  `VITE_GOOGLE_PLACES_API_KEY=your_browser_key` in `.env.local`. Restart the dev
  server after changing the file. Restrict the browser key to your site's HTTP
  referrers and the required APIs; Vite exposes this key in client-side code.
  Google searches use Google Maps rather than OpenStreetMap and may incur
  charges. Ratings and counts are shown only when Google provides them.
- Response time is shown only if a source provides it (none currently does).

## Scripts
`npm install`, `npm run dev`, `npm run build`, `npm run lint`
