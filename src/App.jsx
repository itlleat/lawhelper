import { useEffect, useState } from 'react'
import { LANGUAGES, SERVICE_TYPES, detectLanguage, translate } from './i18n.js'
import { googlePlacesKey, searchFirms } from './services/search.js'
import LocationInput from './LocationInput.jsx'
import FirmMap from './FirmMap.jsx'
import GoogleFirmMap from './GoogleFirmMap.jsx'
import './index.css'

export default function App() {
  const [lang, setLang] = useState(detectLanguage)
  const [serviceType, setServiceType] = useState('any')
  const [place, setPlace] = useState(null)
  const [center, setCenter] = useState(null)
  const [firms, setFirms] = useState([])
  const [status, setStatus] = useState('idle') // idle | loading | done | error | permissionDenied | needLocation
  const [selectedId, setSelectedId] = useState(null)

  const t = (key) => translate(lang, key)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = LANGUAGES[lang].dir
  }, [lang])

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!place) {
      setStatus('needLocation')
      return
    }
    setStatus('loading')
    try {
      const results = await searchFirms(place, serviceType)
      setCenter(place)
      setFirms(results)
      setSelectedId(null)
      setStatus('done')
    } catch (error) {
      console.error('Firm search failed:', error)
      setStatus(error?.code === 'PERMISSION_DENIED' && error?.endpoint === 'PLACES_SEARCH_TEXT'
        ? 'permissionDenied'
        : 'error')
    }
  }

  return (
    <div className="app">
      <header>
        <h1>⚖ {t('title')}</h1>
        <p>{t('tagline')}</p>
        <div className="field lang">
          <label htmlFor="lang">{t('language')}</label>
          <select id="lang" value={lang} onChange={(e) => setLang(e.target.value)}>
            {Object.entries(LANGUAGES).map(([code, { label }]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </header>

      <form className="search" onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="service">{t('serviceType')}</label>
          <select
            id="service"
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
          >
            {SERVICE_TYPES.map((s) => (
              <option key={s} value={s}>
                {t(`type.${s}`)}
              </option>
            ))}
          </select>
        </div>
        <LocationInput
          label={t('location')}
          placeholder={t('locationPlaceholder')}
          onSelect={setPlace}
        />
        <button type="submit" disabled={status === 'loading'}>
          {status === 'loading' ? t('searching') : t('search')}
        </button>
      </form>

      <main>
        {status === 'needLocation' && <p role="alert">{t('pickLocation')}</p>}
        {status === 'error' && <p role="alert">{t('error')}</p>}
        {status === 'permissionDenied' && <p role="alert">{t('placesPermissionDenied')}</p>}
        {status === 'done' && firms.length === 0 && <p>{t('noResults')}</p>}
        {status === 'done' && !googlePlacesKey && <p>{t('reviewsUnavailable')}</p>}
        {center && status !== 'error' && status !== 'permissionDenied' && (
          <div className="results">
            {googlePlacesKey ? <GoogleFirmMap
              center={center}
              firms={firms}
              t={t}
              selectedId={selectedId}
              onSelect={setSelectedId}
            /> : <FirmMap
              center={center}
              firms={firms}
              t={t}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />}
            {firms.length > 0 && (
              <section>
                <h2>
                  {t('results')} ({firms.length})
                </h2>
                <ul className="firm-list">
                  {firms.map((f) => (
                    <li
                      key={f.id}
                      className={f.id === selectedId ? 'selected' : ''}
                      onClick={() => setSelectedId(f.id)}
                    >
                      <strong>{f.name}</strong>
                      <span className="muted">
                        {' '}
                        {f.distance.toFixed(1)} {t('mi')} {t('distance')}
                      </span>
                      {f.website && (
                        <div>
                          <a href={f.website} target="_blank" rel="noopener noreferrer">
                            {t('website')}
                          </a>
                        </div>
                      )}
                      {f.attributions?.map((a, index) => (
                        <div key={`${a.provider}-${index}`}>
                          {a.url ? <a href={a.url} target="_blank" rel="noopener noreferrer">{a.provider}</a> : a.provider}
                        </div>
                      ))}
                    </li>
                  ))}
                </ul>
                {googlePlacesKey && (
                  <img className="google-attribution" src="/google-maps-attribution.svg" alt="Google Maps" />
                )}
              </section>
            )}
          </div>
        )}
      </main>
      <footer className="muted">
        {googlePlacesKey ? 'Location: OpenStreetMap contributors / Nominatim' : 'Data: OpenStreetMap contributors / Nominatim / Overpass'}
      </footer>
    </div>
  )
}
