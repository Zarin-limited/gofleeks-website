import { EVENT_ID_RE } from '../../../utils/events'
import { assertSameOrigin, clientIp, siteApi } from '../../../utils/request'
import { rateLimited } from '../../../utils/waitlist'

const TYPES = ['video/mp4', 'video/quicktime', 'video/webm', 'video/3gpp']

// Starts an audition video upload. The API answers with one signed link per part; the browser
// sends the parts straight to storage, so the video itself never passes through this site.
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  assertSameOrigin(event)
  const id = getRouterParam(event, 'id') ?? ''
  if (!EVENT_ID_RE.test(id)) throw createError({ statusCode: 404, statusMessage: 'This event is not taking auditions.' })
  const ip = clientIp(event)
  if (rateLimited(`video:${ip}`, Date.now(), 12)) {
    throw createError({ statusCode: 429, statusMessage: 'Too many uploads. Please try again later.' })
  }
  const body = await readBody<Record<string, unknown>>(event).catch(() => null)
  const ok = body && typeof body === 'object'
    && (body.kind === 'audition' || body.kind === 'intro')
    && typeof body.type === 'string' && TYPES.includes(body.type)
    && Number.isInteger(body.size) && (body.size as number) > 0 && (body.size as number) <= 100 * 1024 * 1024
    && typeof body.seconds === 'number' && body.seconds >= 0 && body.seconds <= 91
  if (!ok) throw createError({ statusCode: 422, statusMessage: 'Choose a video of up to 1:30 and 100 MB.' })
  const api = siteApi(event)
  if (!api) throw createError({ statusCode: 503, statusMessage: 'Uploads are not open yet. Please try again soon.' })
  return await $fetch<{ videoId: string, partBytes: number, urls: string[] }>(`/v1/site-events/${id}/videos`, {
    ...api,
    method: 'POST',
    headers: { ...api.headers, 'x-client-ip': ip },
    body: { kind: body.kind, type: body.type, size: body.size, seconds: body.seconds },
    timeout: 15_000,
  }).catch((err: { statusCode?: number, data?: { error?: { message?: string, issues?: { message?: string }[] } } }) => {
    const status = err.statusCode ?? 0
    if (status === 400) throw createError({ statusCode: 422, statusMessage: err.data?.error?.issues?.[0]?.message ?? 'Choose a video of up to 1:30 and 100 MB.' })
    if ([404, 409, 429, 503].includes(status)) {
      throw createError({ statusCode: status, statusMessage: err.data?.error?.message ?? 'This event is not taking auditions.' })
    }
    console.error('events: API video start failed', status || 'network')
    throw createError({ statusCode: 502, statusMessage: 'Something went wrong. Please try again.' })
  })
})
