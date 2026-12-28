import { checkRsvp, EVENT_ID_RE, type RsvpInput } from '../../../utils/events'
import { assertSameOrigin, clientIp, siteApi } from '../../../utils/request'
import { rateLimited } from '../../../utils/waitlist'

// Free event sign-up. The API saves the spot and emails the ticket code. The code is never sent
// back to the page: anyone can type any address, so only the inbox owner should see it.
// The visitor's address goes to the API only for its per-device limit; it is not stored.
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  assertSameOrigin(event)
  const id = getRouterParam(event, 'id') ?? ''
  if (!EVENT_ID_RE.test(id)) throw createError({ statusCode: 404, statusMessage: 'This event is not open for sign-up.' })

  const ip = clientIp(event)
  // Looser than the waitlist: many phones share one address on mobile networks.
  if (rateLimited(`rsvp:${ip}`, Date.now(), 15)) {
    throw createError({ statusCode: 429, statusMessage: 'Too many attempts. Please try again later.' })
  }
  const body = await readBody<RsvpInput>(event).catch(() => null)
  if (!body || typeof body !== 'object') throw createError({ statusCode: 400, statusMessage: 'Bad request' })

  const check = checkRsvp(body)
  // The audition form's answers and photo go on to the API, which checks every field. Here only
  // their size, so nobody can push a huge body through this site.
  const { audition, photo } = body as { audition?: unknown, photo?: unknown }
  const extra: { audition?: unknown, photo?: string } = {}
  if (audition !== undefined || photo !== undefined) {
    if (typeof audition !== 'object' || audition === null || typeof photo !== 'string'
      || JSON.stringify(audition).length > 40_000 || photo.length > 210_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(photo)) {
      throw createError({ statusCode: 422, statusMessage: 'Please check your application and try again.', data: { path: 'audition' } })
    }
    extra.audition = audition
    extra.photo = photo
  }
  // Bots get a plain refusal with no detail, so the checks can't be probed.
  if (!check.ok && check.reason === 'spam') throw createError({ statusCode: 400, statusMessage: 'Bad request' })
  // `path` tells the page which field to point at.
  if (!check.ok) throw createError({ statusCode: 422, statusMessage: check.message, data: { path: check.field } })

  const api = siteApi(event)
  if (!api) throw createError({ statusCode: 503, statusMessage: 'Sign-up is not open yet. Please try again soon.' })

  const saved = await $fetch<{ status: 'confirmed' | 'waitlisted', created: boolean, emailed: boolean }>(`/v1/site-events/${id}/registrations`, {
    ...api,
    method: 'POST',
    headers: { ...api.headers, 'x-client-ip': ip },
    body: { ...check.rsvp, ...extra },
    timeout: 15_000,
  }).catch((err: { statusCode?: number, data?: { error?: { message?: string, issues?: { message?: string, path?: unknown }[] } } }) => {
    const status = err.statusCode ?? 0
    // A form the API turned down: its first reason, in its own words.
    const issue = err.data?.error?.issues?.[0]
    if (status === 400 && issue?.message) {
      throw createError({ statusCode: 422, statusMessage: issue.message, data: { path: typeof issue.path === 'string' ? issue.path.slice(0, 80) : undefined } })
    }
    // Pass on the API's own words for the cases it words for people.
    if ([404, 409, 429].includes(status)) {
      throw createError({ statusCode: status, statusMessage: err.data?.error?.message ?? 'This event is not open for sign-up.' })
    }
    console.error('events: API register failed', status || 'network')
    throw createError({ statusCode: 502, statusMessage: 'Something went wrong. Please try again.' })
  })
  return { status: saved.status, created: saved.created, emailed: saved.emailed }
})
