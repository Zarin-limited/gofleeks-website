import { EVENT_ID_RE } from '../../../utils/events'
import { eventIcs } from '../../../utils/ics'
import { siteApi } from '../../../utils/request'

type ListedEvent = { id: string, title: string, description: string | null, venue: string, startsAt: string, endsAt: string | null }

// "Add to Apple Calendar": a calendar file served as text/calendar, so iPhone and Mac open the
// Calendar app's add sheet straight away instead of saving a download.
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''
  const api = siteApi(event)
  if (!EVENT_ID_RE.test(id) || !api) throw createError({ statusCode: 404, statusMessage: 'Event not found' })
  const list = await $fetch<{ items: ListedEvent[] }>('/v1/site-events', { ...api, timeout: 10_000 })
    .catch(() => ({ items: [] as ListedEvent[] }))
  const found = list.items.find(e => e.id === id)
  if (!found) throw createError({ statusCode: 404, statusMessage: 'Event not found' })

  setResponseHeader(event, 'Cache-Control', 'no-store')
  setResponseHeader(event, 'Content-Type', 'text/calendar; charset=utf-8')
  setResponseHeader(event, 'Content-Disposition', 'inline; filename="gofleeks-event.ics"')
  return eventIcs(found)
})
