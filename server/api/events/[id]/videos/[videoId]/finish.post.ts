import { EVENT_ID_RE } from '../../../../../utils/events'
import { assertSameOrigin, siteApi } from '../../../../../utils/request'

// Tells the API every part of a video is in, so storage joins them into one file.
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  assertSameOrigin(event)
  const id = getRouterParam(event, 'id') ?? ''
  const videoId = getRouterParam(event, 'videoId') ?? ''
  if (!EVENT_ID_RE.test(id) || !EVENT_ID_RE.test(videoId)) {
    throw createError({ statusCode: 404, statusMessage: 'This upload has expired. Add your video again.' })
  }
  const api = siteApi(event)
  if (!api) throw createError({ statusCode: 503, statusMessage: 'Uploads are not open yet. Please try again soon.' })
  return await $fetch<{ ready: true }>(`/v1/site-events/${id}/videos/${videoId}/finish`, {
    ...api,
    method: 'POST',
    body: {},
    timeout: 30_000,
  }).catch((err: { statusCode?: number, data?: { error?: { message?: string, issues?: { message?: string }[] } } }) => {
    const status = err.statusCode ?? 0
    if (status === 400) throw createError({ statusCode: 422, statusMessage: err.data?.error?.issues?.[0]?.message ?? 'Part of your video did not arrive. Please try again.' })
    if ([404, 409, 503].includes(status)) {
      throw createError({ statusCode: status, statusMessage: err.data?.error?.message ?? 'This upload has expired. Add your video again.' })
    }
    console.error('events: API video finish failed', status || 'network')
    throw createError({ statusCode: 502, statusMessage: 'Something went wrong. Please try again.' })
  })
})
