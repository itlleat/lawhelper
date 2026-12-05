import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { searchPlaces } from './search.js'

afterEach(() => {
  delete globalThis.window
})

test('Google search returns ratings and review counts from matching places', async () => {
  let request
  globalThis.window = {
    google: { maps: { importLibrary: async () => ({
      Place: { searchByText: async (value) => {
        request = value
        return { places: [
          {
            id: 'one',
            displayName: 'Example Law',
            formattedAddress: '123 Main St',
            location: { lat: () => 40.1, lng: () => -73.1 },
            websiteURI: 'https://example.com',
            rating: 4.7,
            userRatingCount: 123,
            attributions: [{ provider: 'Provider', providerURI: 'https://example.org' }],
          },
          {
            id: 'two',
            displayName: 'Unrated Law',
            location: { lat: () => 40, lng: () => -73 },
          },
        ] }
      } },
    }) } },
  }
  const firms = await searchPlaces({ lat: 40, lon: -73 }, 'family', 'test-key')
  assert.equal(request.textQuery, 'family divorce lawyer')
  assert.deepEqual(request.locationBias, { center: { lat: 40, lng: -73 }, radius: 15000 })
  assert.ok(request.fields.includes('rating'))
  assert.ok(request.fields.includes('userRatingCount'))
  assert.equal(firms[0].name, 'Unrated Law')
  assert.equal(firms[0].rating, null)
  assert.equal(firms[0].reviewCount, null)
  assert.equal(firms[1].rating, 4.7)
  assert.equal(firms[1].reviewCount, 123)
  assert.deepEqual(firms[1].attributions, [{ provider: 'Provider', url: 'https://example.org/' }])
})

test('Google search propagates provider errors and cancellation', async () => {
  globalThis.window = {
    google: { maps: { importLibrary: async () => ({
      Place: { searchByText: async () => { throw new Error('API denied') } },
    }) } },
  }
  await assert.rejects(searchPlaces({ lat: 0, lon: 0 }, 'any', 'test-key'), /API denied/)
  const controller = new AbortController()
  controller.abort()
  await assert.rejects(searchPlaces({ lat: 0, lon: 0 }, 'any', 'test-key', controller.signal), { name: 'AbortError' })
})
