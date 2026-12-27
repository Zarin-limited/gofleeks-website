import { EVENT_SLUG_MAX, EVENT_SLUG_RE } from '../../../utils/events'
import { siteApi } from '../../../utils/request'

// One event for its own page, by its address (/events/voice-alive). Ended events still open, so
// shared links keep working; drafts and cancelled events answer 404.
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const slug = getRouterParam(event, 'slug') ?? ''
  const api = siteApi(event)
  if (!api || slug.length > EVENT_SLUG_MAX || !EVENT_SLUG_RE.test(slug)) {
    throw createError({ statusCode: 404, statusMessage: 'Event not found' })
  }
  return await $fetch<Record<string, unknown>>(`/v1/site-events/by-slug/${slug}`, { ...api, timeout: 10_000 })
    .catch((err: { statusCode?: number }) => {
      if (err.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'Event not found' })
      console.error('events: API page failed', err.statusCode ?? 'network')
      throw createError({ statusCode: 502, statusMessage: 'Something went wrong. Please try again.' })
    })
})
