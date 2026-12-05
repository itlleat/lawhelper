import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FirmSummary } from './FirmMap.jsx'
import { googlePlacesKey } from './services/search.js'
import { loadGoogleMaps } from './services/googleMaps.js'

export default function GoogleFirmMap({ center, firms, t, selectedId, onSelect }) {
  const containerRef = useRef(null)
  const [mapState, setMapState] = useState(null)
  const [hoveredId, setHoveredId] = useState(null)
  const [failedFirms, setFailedFirms] = useState(null)

  useEffect(() => {
    let active = true
    let markers = []
    let infoWindow
    async function initialize() {
      const maps = await loadGoogleMaps(googlePlacesKey)
      const [{ Map, InfoWindow }, { Marker }, { LatLngBounds }] = await Promise.all([
        maps.importLibrary('maps'),
        maps.importLibrary('marker'),
        maps.importLibrary('core'),
      ])
      if (!active) return
      const position = { lat: center.lat, lng: center.lon }
      const map = new Map(containerRef.current, { center: position, zoom: 11 })
      const bounds = new LatLngBounds()
      bounds.extend(position)
      const content = document.createElement('div')
      infoWindow = new InfoWindow({ content })
      infoWindow.addListener('closeclick', () => onSelect(null))
      markers = firms.map((firm) => {
        const point = { lat: firm.lat, lng: firm.lon }
        bounds.extend(point)
        const marker = new Marker({ map, position: point, title: firm.name })
        marker.addListener('mouseover', () => setHoveredId(firm.id))
        marker.addListener('mouseout', () => setHoveredId(null))
        marker.addListener('click', () => onSelect(firm.id))
        return { id: firm.id, marker }
      })
      map.fitBounds(bounds, 30)
      if (!firms.length) map.setZoom(11)
      setHoveredId(null)
      setMapState({ map, infoWindow, markers, content, center, firms })
    }

    initialize().catch((err) => {
      console.error('Google map failed to load:', err)
      if (active) setFailedFirms(firms)
    })
    return () => {
      active = false
      infoWindow?.close()
      markers.forEach(({ marker }) => marker.setMap(null))
    }
  }, [center, firms, onSelect])

  const currentMap = mapState?.firms === firms && mapState.center === center ? mapState : null
  const visibleFirm = firms.find((firm) => firm.id === (hoveredId ?? selectedId))
  useEffect(() => {
    if (!currentMap) return
    const marker = currentMap.markers.find((item) => item.id === visibleFirm?.id)?.marker
    if (marker) currentMap.infoWindow.open({ map: currentMap.map, anchor: marker, shouldFocus: false })
    else currentMap.infoWindow.close()
  }, [currentMap, visibleFirm])

  return (
    <div>
      {failedFirms === firms && <p role="alert">{t('mapError')}</p>}
      <div ref={containerRef} className="map" />
      {currentMap && visibleFirm && createPortal(
        <FirmSummary firm={visibleFirm} t={t} />,
        currentMap.content,
      )}
    </div>
  )
}
