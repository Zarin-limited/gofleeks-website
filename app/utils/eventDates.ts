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

const icsTime = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const icsText = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** A calendar file for one event. With no end time, it is shown as two hours long. */
export function eventIcs(e: { id: string, title: string, description: string | null, venue: string, startsAt: string, endsAt: string | null }) {
  const start = new Date(e.startsAt)
  const end = e.endsAt ? new Date(e.endsAt) : new Date(start.getTime() + 2 * 3_600_000)
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Gofleeks//Events//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${e.id}@gofleeks`,
    `DTSTAMP:${icsTime(new Date())}`,
    `DTSTART:${icsTime(start)}`,
    `DTEND:${icsTime(end)}`,
    `SUMMARY:${icsText(e.title)}`,
    `LOCATION:${icsText(e.venue)}`,
    ...(e.description ? [`DESCRIPTION:${icsText(e.description)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}
