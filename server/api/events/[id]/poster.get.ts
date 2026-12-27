import { EVENT_ID_RE } from '../../../utils/events'
import { siteApi } from '../../../utils/request'

const TYPES = ['image/jpeg', 'image/png', 'image/webp']

// An event's poster, served from this site so the page's security rules (images from this site
// only) hold. The address carries ?v=<when it changed>, so a cached copy is replaced when the
// poster is. Only events on the website have one; anything else is 404.
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''
  const api = siteApi(event)
  if (!EVENT_ID_RE.test(id) || !api) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const res = await $fetch.raw<ArrayBuffer>(`/v1/site-events/${id}/poster`, {
    ...api, responseType: 'arrayBuffer', timeout: 15_000,
  }).catch((err: { statusCode?: number }) => {
    const status = err.statusCode === 404 ? 404 : 502
    if (status !== 404) console.error('events: API poster failed', err.statusCode ?? 'network')
    throw createError({ statusCode: status, statusMessage: status === 404 ? 'Not found' : 'Bad gateway' })
  })
  const type = res.headers.get('content-type')?.split(';')[0]?.trim() ?? ''
  if (!TYPES.includes(type) || !res._data) throw createError({ statusCode: 502, statusMessage: 'Bad gateway' })
  setResponseHeaders(event, {
    'Content-Type': type,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=3600, s-maxage=86400',
  })
  return new Uint8Array(res._data)
})
