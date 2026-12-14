/** Date helpers for events, always in the event's own time zone. */

const dayKey = (d: Date, timeZone: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)

/** Whole calendar days from today to the event's day, in that time zone (0 = today). */
export function daysUntil(iso: string, timeZone: string, now = new Date()) {
  const a = Date.parse(dayKey(now, timeZone))
  const b = Date.parse(dayKey(new Date(iso), timeZone))
  return Math.round((b - a) / 86_400_000)
}

/** The parts of a date for a tear-off calendar block: Sat / 9 / Jan. */
export function dateParts(iso: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'short', day: 'numeric', month: 'short' })
    .formatToParts(new Date(iso))
  const get = (t: string) => parts.find(p => p.type === t)?.value ?? ''
  return { weekday: get('weekday'), day: get('day'), month: get('month') }
}

type CalendarEvent = { title: string, description: string | null, venue: string, startsAt: string, endsAt: string | null }

/** Start and end; with no end time the event is shown as two hours long. */
function span(e: CalendarEvent) {
  const start = new Date(e.startsAt)
  const end = e.endsAt ? new Date(e.endsAt) : new Date(start.getTime() + 2 * 3_600_000)
  return { start, end }
}
const compact = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

/** Opens Google Calendar with the event filled in, ready to save. */
export function googleCalendarUrl(e: CalendarEvent) {
  const { start, end } = span(e)
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${compact(start)}/${compact(end)}`,
    location: e.venue,
    details: e.description ?? '',
  })
  return `https://calendar.google.com/calendar/render?${q}`
}

/** Opens Outlook on the web with the event filled in, ready to save. */
export function outlookCalendarUrl(e: CalendarEvent) {
  const { start, end } = span(e)
  const q = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: e.title,
    startdt: start.toISOString(),
    enddt: end.toISOString(),
    location: e.venue,
    body: e.description ?? '',
  })
  return `https://outlook.live.com/calendar/0/deeplink/compose?${q}`
}
