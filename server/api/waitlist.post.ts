import nodemailer from 'nodemailer'
import { checkSubmission, rateLimited, type WaitlistInput } from '../utils/waitlist'

// Adds an address to the Gofleeks waitlist. When the Gofleeks API is configured, the address is
// saved in its waitlist table (unique per email) and only a new address is emailed to the business
// inbox over SMTP (Nodemailer). Without the API, the inbox is the list. No IP addresses are kept
// beyond the in-memory rate-limit window. Gmail with an app password is the default SMTP server.

let transport: ReturnType<typeof nodemailer.createTransport> | undefined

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
  const canStore = Boolean(waitlist.apiUrl && waitlist.apiToken)
  const canEmail = Boolean(waitlist.smtpUser && waitlist.smtpPass && waitlist.notifyEmail)
  if (!canStore && !canEmail) {
    throw createError({ statusCode: 503, statusMessage: 'The waitlist is not open yet. Please try again soon.' })
  }

  if (canStore) {
    // Server to server, with the shared token. The API answers whether the address is new.
    const saved = await $fetch<{ created: boolean }>('/v1/waitlist', {
      baseURL: waitlist.apiUrl,
      method: 'POST',
      headers: { 'x-waitlist-token': waitlist.apiToken },
      body: { email: check.email, source: 'website' },
      timeout: 10_000,
    }).catch((err: { statusCode?: number }) => {
      console.error('waitlist: API save failed', err.statusCode ?? 'network')
      throw createError({ statusCode: 502, statusMessage: 'Something went wrong. Please try again.' })
    })
    // Already on the list: same answer as a new signup, and no second email.
    if (!saved.created || !canEmail) return { ok: true }
  }

  const port = Number(waitlist.smtpPort) || 465
  transport ??= nodemailer.createTransport({
    host: waitlist.smtpHost || 'smtp.gmail.com',
    port,
    secure: port === 465, // 465 is TLS from the start; 587 upgrades with STARTTLS
    requireTLS: port !== 465,
    auth: { user: waitlist.smtpUser, pass: waitlist.smtpPass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  })

  try {
    await transport.sendMail({
      from: waitlist.fromEmail || `Gofleeks waitlist <${waitlist.smtpUser}>`,
      to: waitlist.notifyEmail,
      // The subject carries the address, so the inbox can be searched and sorted as the list.
      subject: `Gofleeks waitlist: ${check.email}`,
      text: `${check.email} joined the Gofleeks waitlist on ${new Date().toISOString()}.`,
    })
  }
  catch (err) {
    console.error('waitlist: SMTP send failed', (err as { code?: string }).code ?? 'unknown')
    // When the API saved it, the signup is kept and only the alert is lost.
    if (!canStore) throw createError({ statusCode: 502, statusMessage: 'Something went wrong. Please try again.' })
  }

  return { ok: true }
})
