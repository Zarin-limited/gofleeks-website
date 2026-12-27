// Checks for the event sign-up form. Kept free of Nitro imports so it is easy to test.
import { checkSubmission } from './waitlist'

export const NAME_MAX = 100
const WHATSAPP_RE = /^\+?\d{7,15}$/
export const CANCEL_TOKEN_RE = /^[A-Za-z0-9_-]{20,100}$/
/** An event page's address part: lowercase words joined by hyphens. */
export const EVENT_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const EVENT_SLUG_MAX = 80
export const EVENT_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export type RsvpInput = {
  name?: unknown, email?: unknown, whatsapp?: unknown, updatesOptIn?: unknown,
  website?: unknown, startedAt?: unknown,
}
export type Rsvp = { name: string, email: string, whatsapp: string | null, updatesOptIn: boolean }
export type RsvpCheck =
  | { ok: true, rsvp: Rsvp }
  | { ok: false, reason: 'spam' }
  | { ok: false, reason: 'invalid', message: string }

export function checkRsvp(body: RsvpInput, now = Date.now()): RsvpCheck {
  const base = checkSubmission({ email: body.email, website: body.website, startedAt: body.startedAt }, now)
  if (!base.ok && base.reason === 'spam') return { ok: false, reason: 'spam' }
  const name = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : ''
  if (!name || name.length > NAME_MAX) return { ok: false, reason: 'invalid', message: 'Please enter your name.' }
  if (!base.ok) return { ok: false, reason: 'invalid', message: 'Please enter a valid email address.' }
  let whatsapp: string | null = null
  if (typeof body.whatsapp === 'string' && body.whatsapp.trim()) {
    whatsapp = body.whatsapp.replace(/[\s().-]/g, '')
    if (!WHATSAPP_RE.test(whatsapp)) {
      return { ok: false, reason: 'invalid', message: 'Please enter a WhatsApp number with its country code, or leave it empty.' }
    }
  }
  return { ok: true, rsvp: { name, email: base.email, whatsapp, updatesOptIn: body.updatesOptIn === true } }
}
