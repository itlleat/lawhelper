import { useEffect } from 'react'
import { MapContainer, Marker, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const icon = L.divIcon({
  className: 'firm-marker',
  html: '<span>⚖</span>',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
})

function Fit({ center, firms }) {
  const map = useMap()
  useEffect(() => {
    const pts = [[center.lat, center.lon], ...firms.map((f) => [f.lat, f.lon])]
    map.fitBounds(pts, { padding: [30, 30], maxZoom: 14 })
  }, [map, center, firms])
  return null
}

export function Stars({ rating }) {
  const full = Math.round(rating)
  return (
    <span className="stars" aria-hidden="true">
      {'★'.repeat(full)}
      {'☆'.repeat(5 - full)}
    </span>
  )
}

export function FirmSummary({ firm, t }) {
  const hasReviews = firm.rating != null
  return (
    <div className="firm-summary">
      <strong>{firm.name}</strong>
      {firm.address && <div>{firm.address}</div>}
      {hasReviews ? (
        <>
          <div className="rating-bar" title={`${firm.rating} / 5`}>
            <div style={{ width: `${(firm.rating / 5) * 100}%` }} />
          </div>
          <div>
            <Stars rating={firm.rating} /> {firm.rating.toFixed(1)} · {t('rating')}
          </div>
          {firm.reviewCount != null && (
            <div>
              {firm.reviewCount} {t('reviews')}
            </div>
          )}
        </>
      ) : (
        <div className="muted">{t('noReviewData')}</div>
      )}
      <div>
        {t('responseTime')}: {firm.responseTime ?? t('notAvailable')}
      </div>
      {firm.website ? (
        <a href={firm.website} target="_blank" rel="noopener noreferrer">
          {t('website')}
        </a>
      ) : (
        <span className="muted">{t('noWebsite')}</span>
      )}
      {firm.attributions?.map((a, index) => (
        <div key={`${a.provider}-${index}`}>
          {a.url ? <a href={a.url} target="_blank" rel="noopener noreferrer">{a.provider}</a> : a.provider}
        </div>
      ))}
    </div>
  )
}

export default function FirmMap({ center, firms, t, selectedId, onSelect }) {
  return (
    <MapContainer center={[center.lat, center.lon]} zoom={11} className="map">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Fit center={center} firms={firms} />
      {firms.map((f) => (
        <Marker
          key={f.id}
          position={[f.lat, f.lon]}
          icon={icon}
          zIndexOffset={f.id === selectedId ? 1000 : 0}
          eventHandlers={{ click: () => onSelect(f.id) }}
        >
          <Tooltip direction="top" offset={[0, -12]}>
            <FirmSummary firm={f} t={t} />
          </Tooltip>
          <Popup>
            <FirmSummary firm={f} t={t} />
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
