let mapsPromise

export function loadGoogleMaps(apiKey) {
  if (window.google?.maps?.importLibrary) return Promise.resolve(window.google.maps)
  if (mapsPromise) return mapsPromise

  mapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const params = new URLSearchParams({
      key: apiKey,
      loading: 'async',
      callback: '__lawHelperMapsReady',
    })
    window.__lawHelperMapsReady = () => {
      delete window.__lawHelperMapsReady
      resolve(window.google.maps)
    }
    script.onerror = () => {
      delete window.__lawHelperMapsReady
      script.remove()
      mapsPromise = null
      reject(new Error('Google Maps could not be loaded'))
    }
    script.src = `https://maps.googleapis.com/maps/api/js?${params}`
    script.async = true
    document.head.appendChild(script)
  })
  return mapsPromise
}
