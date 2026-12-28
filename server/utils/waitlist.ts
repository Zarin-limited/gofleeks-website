// Validation and spam checks for the waitlist form. Kept free of Nitro imports so it is easy to test.

import { cleanEmail } from '../../app/utils/formCheck'

export { EMAIL_MAX } from '../../app/utils/formCheck'
// A person can't read the section and type an address faster than this.
export const MIN_FILL_MS = 2500
// Forms older than this are stale (or replayed) and must be reloaded.
export const MAX_FILL_MS = 24 * 60 * 60 * 1000

export type WaitlistInput = { email?: unknown, website?: unknown, startedAt?: unknown }
export type Check = { ok: true, email: string } | { ok: false, reason: 'invalid' | 'spam' }

/** The same rule as the pages and the API, after taking out hidden characters. */
export const normaliseEmail = cleanEmail

export function checkSubmission(body: WaitlistInput, now = Date.now()): Check {
  // Honeypot: the "website" field is hidden from people, so only bots fill it.
  if (typeof body.website === 'string' && body.website.trim() !== '') return { ok: false, reason: 'spam' }
  const started = typeof body.startedAt === 'number' ? body.startedAt : Number.NaN
  const elapsed = now - started
  if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS || elapsed > MAX_FILL_MS) return { ok: false, reason: 'spam' }
  const email = normaliseEmail(body.email)
  return email ? { ok: true, email } : { ok: false, reason: 'invalid' }
}

// Fixed-window limit per client, held in memory. On serverless this is per instance, so it slows a
// burst from one address rather than guaranteeing a global cap.
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map<string, { count: number, resetAt: number }>()

export function rateLimited(key: string, now = Date.now(), max = MAX_PER_WINDOW): boolean {
  if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k)
  const entry = hits.get(key)
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS })
    return false
  }
  entry.count++
  return entry.count > max
}
