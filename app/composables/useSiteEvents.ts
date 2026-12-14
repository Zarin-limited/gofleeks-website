/** Upcoming events, loaded once and shared by the header notice and the events section. */
export type SiteEvent = {
  id: string, title: string, description: string | null, venue: string,
  startsAt: string, endsAt: string | null, spotsLeft: number | null, full: boolean,
}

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
