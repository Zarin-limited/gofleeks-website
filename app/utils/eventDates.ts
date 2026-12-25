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

type Dated = { startsAt: string, endsAt: string | null }

/** True for an event over several days (such as a competition) that has started and not ended. */
export function isOngoing(e: Dated, timeZone: string, now = new Date()) {
  return !!e.endsAt && daysUntil(e.startsAt, timeZone, now) < 0 && Date.parse(e.endsAt) > now.getTime()
}

/** The day to show on the calendar block: the start, or the last day once it's under way. */
export const shownDay = (e: Dated, timeZone: string, now = new Date()) =>
  isOngoing(e, timeZone, now) ? e.endsAt! : e.startsAt

/** One line for when it runs: a day with its times, or the first and last day. */
export function whenLine(e: Dated, timeZone: string, label: string) {
  const full = new Intl.DateTimeFormat('en-GB', {
    timeZone, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
  })
  const time = new Intl.DateTimeFormat('en-GB', { timeZone, hour: 'numeric', minute: '2-digit' })
  const day = new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  const start = new Date(e.startsAt)
  if (!e.endsAt) return `${full.format(start)}, ${label}`
  const end = new Date(e.endsAt)
  if (dayKey(start, timeZone) === dayKey(end, timeZone)) return `${full.format(start)}–${time.format(end)}, ${label}`
  return `${day.format(start)} to ${day.format(end)}`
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
