import { checkSubmission, rateLimited, type WaitlistInput } from '../utils/waitlist'

// Adds an address to the Gofleeks waitlist. Signups are kept as Resend contacts (deduplicated by
// email), optionally in a segment, and each new signup can be emailed to the business inbox.
// Nothing is stored here: no IP addresses are kept beyond the in-memory rate-limit window.

const RESEND = 'https://api.resend.com'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')

  // Same-origin only: browsers always send Origin on a POST from fetch.
  const origin = getRequestHeader(event, 'origin')
  const host = getRequestHeader(event, 'x-forwarded-host') ?? getRequestHeader(event, 'host')
  let originHost = ''
  try { originHost = origin ? new URL(origin).host : '' }
  catch { /* malformed Origin */ }
  if (!originHost || originHost !== host) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }

  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'unknown'
  if (rateLimited(ip)) {
    throw createError({ statusCode: 429, statusMessage: 'Too many attempts. Please try again later.' })
  }

  const body = await readBody<WaitlistInput>(event).catch(() => null)
  if (!body || typeof body !== 'object') throw createError({ statusCode: 400, statusMessage: 'Bad request' })

  const check = checkSubmission(body)
  // Bots get the same answer as people, so the checks can't be probed.
  if (!check.ok && check.reason === 'spam') return { ok: true }
  if (!check.ok) throw createError({ statusCode: 422, statusMessage: 'Please enter a valid email address.' })

  const { waitlist } = useRuntimeConfig(event)
  if (!waitlist.resendApiKey) {
    throw createError({ statusCode: 503, statusMessage: 'The waitlist is not open yet. Please try again soon.' })
  }
  const headers = { 'Authorization': `Bearer ${waitlist.resendApiKey}`, 'Content-Type': 'application/json' }

  const res = await fetch(`${RESEND}/contacts`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      email: check.email,
      unsubscribed: false,
      ...(waitlist.resendSegmentId ? { segments: [{ id: waitlist.resendSegmentId }] } : {}),
    }),
  })

  // An address that is already on the list gets the same success message, so the form can't be
  // used to find out who has signed up.
  const duplicate = res.status === 409 || (!res.ok && /already exist/i.test(await res.clone().text()))
  if (!res.ok && !duplicate) {
    console.error('waitlist: Resend contacts returned', res.status)
    throw createError({ statusCode: 502, statusMessage: 'Something went wrong. Please try again.' })
  }

  if (!duplicate && waitlist.notifyEmail) {
    // Best effort: a failed notification never fails the signup, because the contact is saved.
    await fetch(`${RESEND}/emails`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        from: waitlist.fromEmail || 'Gofleeks waitlist <onboarding@resend.dev>',
        to: [waitlist.notifyEmail],
        subject: 'New Gofleeks waitlist signup',
        text: `${check.email} joined the Gofleeks waitlist on ${new Date().toISOString()}.`,
      }),
    }).then(r => r.ok || console.error('waitlist: notify email returned', r.status))
      .catch(() => console.error('waitlist: notify email failed'))
  }

  return { ok: true }
})
