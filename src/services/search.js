import { SERVICE_KEYWORDS } from '../i18n.js'

const OVERPASS = 'https://overpass-api.de/api/interpreter'
const PLACES = 'https://places.googleapis.com/v1/places:searchText'
const RADIUS_M = 15000

export function distanceMiles(a, b) {
  const rad = (d) => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLon = rad(b.lon - a.lon)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 3958.8 * 2 * Math.asin(Math.sqrt(h))
}

function normalizeUrl(url) {
  if (!url) return null
  const u = /^https?:\/\//i.test(url) ? url : `https://${url}`
  try {
    const parsed = new URL(u)
    return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : null
  } catch {
    return null
  }
}

export function matchesService(text, serviceType) {
  const words = SERVICE_KEYWORDS[serviceType].split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const t = text.toLowerCase()
  return words.some((w) => t.includes(w))
}

// Free, keyless source: OpenStreetMap data queried live through Overpass.
// It has no review data, so ratings are left empty.
export async function searchOverpass(center, serviceType, signal) {
  const query = `[out:json][timeout:25];
nwr["office"="lawyer"](around:${RADIUS_M},${center.lat},${center.lon});
out center 100;`
  const res = await fetch(OVERPASS, {
    method: 'POST',
    body: new URLSearchParams({ data: query }),
    signal,
  })
  if (!res.ok) throw new Error(`Overpass failed: ${res.status}`)
  const data = await res.json()
  const firms = data.elements
    .map((e) => {
      const t = e.tags || {}
      const lat = e.lat ?? e.center?.lat
      const lon = e.lon ?? e.center?.lon
      if (lat == null || lon == null || !t.name) return null
      const address = [t['addr:housenumber'], t['addr:street'], t['addr:city']]
        .filter(Boolean)
        .join(' ')
      return {
        id: `osm-${e.type}-${e.id}`,
        name: t.name,
        address,
        lat,
        lon,
        website: normalizeUrl(t.website || t['contact:website']),
        rating: null,
        reviewCount: null,
        responseTime: null,
        matches: matchesService(
          `${t.name} ${t.speciality || ''} ${t.description || ''}`,
          serviceType,
        ),
      }
    })
    .filter(Boolean)
  // Prefer firms matching the selected service, but fall back to all nearby firms.
  const matched = firms.filter((f) => f.matches)
  return withDistance(matched.length ? matched : firms, center)
}

// Optional richer source (ratings + review counts) when a Google Places key is configured.
export async function searchPlaces(center, serviceType, apiKey, signal) {
  const keywords = SERVICE_KEYWORDS[serviceType]
  const res = await fetch(PLACES, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask':
        'places.id,places.displayName,places.formattedAddress,places.location,places.websiteUri,places.rating,places.userRatingCount',
    },
    body: JSON.stringify({
      textQuery: `${keywords} lawyer`.trim(),
      maxResultCount: 20,
      locationBias: {
        circle: {
          center: { latitude: center.lat, longitude: center.lon },
          radius: RADIUS_M,
        },
      },
    }),
    signal,
  })
  if (!res.ok) throw new Error(`Places failed: ${res.status}`)
  const data = await res.json()
  return withDistance(
    (data.places || []).map((p) => ({
      id: `g-${p.id}`,
      name: p.displayName?.text || '',
      address: p.formattedAddress || '',
      lat: p.location.latitude,
      lon: p.location.longitude,
      website: normalizeUrl(p.websiteUri),
      rating: p.rating ?? null,
      reviewCount: p.userRatingCount ?? null,
      responseTime: null, // not exposed by any public API
    })),
    center,
  )
}

function withDistance(firms, center) {
  return firms
    .map((f) => ({ ...f, distance: distanceMiles(center, f) }))
    .sort((a, b) => a.distance - b.distance)
}

export function searchFirms(center, serviceType, signal) {
  const key = import.meta.env.VITE_GOOGLE_PLACES_API_KEY
  return key
    ? searchPlaces(center, serviceType, key, signal)
    : searchOverpass(center, serviceType, signal)
}
