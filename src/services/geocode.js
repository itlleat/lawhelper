const NOMINATIM = 'https://nominatim.openstreetmap.org/search'

// Live location autocomplete via OpenStreetMap Nominatim (nothing stored locally).
export async function suggestLocations(query, signal) {
  const q = query.trim()
  if (q.length < 3) return []
  const params = new URLSearchParams({
    q,
    format: 'jsonv2',
    addressdetails: '1',
    countrycodes: 'us',
    limit: '6',
  })
  const res = await fetch(`${NOMINATIM}?${params}`, { signal })
  if (!res.ok) throw new Error(`Geocoding failed: ${res.status}`)
  const data = await res.json()
  return data.map((d) => ({
    id: String(d.place_id),
    label: d.display_name,
    lat: Number(d.lat),
    lon: Number(d.lon),
  }))
}
