import type { H3Event } from 'h3'

/** Same-origin only: browsers always send Origin on a POST from fetch. */
export function assertSameOrigin(event: H3Event) {
  const origin = getRequestHeader(event, 'origin')
  const host = getRequestHeader(event, 'x-forwarded-host') ?? getRequestHeader(event, 'host')
  let originHost = ''
  try { originHost = origin ? new URL(origin).host : '' }
  catch { /* malformed Origin */ }
  if (!originHost || originHost !== host) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }
}

export const clientIp = (event: H3Event) => getRequestIP(event, { xForwardedFor: true }) ?? 'unknown'

/** The Gofleeks API settings, shared with the waitlist. Null until both are set. */
export function siteApi(event: H3Event): { baseURL: string, headers: Record<string, string> } | null {
  const { waitlist } = useRuntimeConfig(event)
  if (!waitlist.apiUrl || !waitlist.apiToken) return null
  return { baseURL: waitlist.apiUrl, headers: { 'x-waitlist-token': waitlist.apiToken } }
}
