import { CANCEL_TOKEN_RE } from '../../utils/events'
import { assertSameOrigin, clientIp, siteApi } from '../../utils/request'
import { rateLimited } from '../../utils/waitlist'

// The cancel link in a ticket email. The page asks the guest to confirm first, so a mail scanner
// opening the link cancels nothing.
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  assertSameOrigin(event)
  if (rateLimited(`cancel:${clientIp(event)}`)) {
    throw createError({ statusCode: 429, statusMessage: 'Too many attempts. Please try again later.' })
  }
  const body = await readBody<{ token?: unknown }>(event).catch(() => null)
  const token = typeof body?.token === 'string' ? body.token : ''
  if (!CANCEL_TOKEN_RE.test(token)) throw createError({ statusCode: 404, statusMessage: 'This cancel link has expired or was already used.' })
  const api = siteApi(event)
  if (!api) throw createError({ statusCode: 503, statusMessage: 'Please try again soon.' })
  return await $fetch<{ eventTitle: string }>('/v1/site-events/cancel', {
    ...api, method: 'POST', body: { token }, timeout: 10_000,
  }).catch((err: { statusCode?: number }) => {
    if (err.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'This cancel link has expired or was already used.' })
    console.error('events: API cancel failed', err.statusCode ?? 'network')
    throw createError({ statusCode: 502, statusMessage: 'Something went wrong. Please try again.' })
  })
})
