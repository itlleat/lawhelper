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
- Optional: set `VITE_GOOGLE_PLACES_API_KEY` (Places API New) in `.env.local` to
  get ratings and review counts. Response time is shown only if a source provides it
  (none currently does).

## Scripts
`npm install`, `npm run dev`, `npm run build`, `npm run lint`
