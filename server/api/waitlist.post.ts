import nodemailer from 'nodemailer'
import { checkSubmission, rateLimited, type WaitlistInput } from '../utils/waitlist'

// Adds an address to the Gofleeks waitlist by emailing it to the business inbox over SMTP
// (Nodemailer). The inbox is the list: nothing is stored here, and no IP addresses are kept beyond
// the in-memory rate-limit window. Gmail with an app password is the default; any SMTP relay works.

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
  if (!waitlist.smtpUser || !waitlist.smtpPass || !waitlist.notifyEmail) {
    throw createError({ statusCode: 503, statusMessage: 'The waitlist is not open yet. Please try again soon.' })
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
    throw createError({ statusCode: 502, statusMessage: 'Something went wrong. Please try again.' })
  }

  return { ok: true }
})
