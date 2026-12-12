import { siteApi } from '../utils/request'

// Upcoming events from the Gofleeks API. Until the API is set up this answers an empty list, so
// the page simply shows no events section.
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const api = siteApi(event)
  if (!api) return { items: [] }
  return await $fetch<{ items: unknown[] }>('/v1/site-events', { ...api, timeout: 10_000 })
    .catch((err: { statusCode?: number }) => {
      console.error('events: API list failed', err.statusCode ?? 'network')
      return { items: [] }
    })
})
