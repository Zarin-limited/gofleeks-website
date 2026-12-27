/** Upcoming events, loaded once and shared by the header notice and the events section. */
export type SiteEvent = {
  id: string, title: string, description: string | null, venue: string,
  startsAt: string, endsAt: string | null, spotsLeft: number | null, full: boolean,
  /** The event page is /events/<slug>. Missing until the API has event pages. */
  slug?: string,
  /** Changes when the poster does; null or missing when there is none. */
  poster?: string | null,
  /** Over: its page still opens, but sign-up is closed. */
  ended?: boolean,
  /** `audition`: the long application on the event's page; missing or `basic`: the short form. */
  form?: 'basic' | 'audition',
}

/** Where the event's poster is served from this site, or null without one. */
export const posterUrl = (e: Pick<SiteEvent, 'id' | 'poster'>) =>
  e.poster ? `/api/events/${e.id}/poster?v=${encodeURIComponent(e.poster)}` : null

/** The event's own page, or null when the API doesn't give one yet. */
export const eventPath = (e: Pick<SiteEvent, 'slug'>) => (e.slug ? `/events/${e.slug}` : null)

let pending: Promise<void> | null = null

export function useSiteEvents() {
  const events = useState<SiteEvent[]>('site-events', () => [])
  /** The event whose sign-up form is open in the events section. */
  const openId = useState<string | null>('site-events-open', () => null)

  function load(force = false) {
    if (pending && !force) return pending
    pending = $fetch<{ items: SiteEvent[] }>('/api/events')
      .then((r) => { events.value = r.items ?? [] })
      .catch(() => { /* keep what we have; no events means no section */ })
    return pending
  }

  return { events, openId, load }
}
