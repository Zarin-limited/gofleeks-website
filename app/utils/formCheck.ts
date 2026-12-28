/**
 * The one set of checks for email addresses and phone numbers, used by the pages and by the
 * site's server, and the same rule the Gofleeks API uses (zod's email check). Phone keyboards and
 * copy-paste can slip in characters nobody sees; they are taken out before anything is checked.
 */
export const EMAIL_MAX = 254
const EMAIL_RE = /^(?:[A-Za-z0-9_'+-]+\.)*[A-Za-z0-9_'+-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/

/** Removes zero-width spaces and joiners and the byte-order mark; no-break spaces become spaces. */
export const withoutHidden = (v: string) => v.replace(/[\u200B-\u200D\u2060\uFEFF]/g, '').replace(/\u00A0/g, ' ')

/** The address as it will be saved (lowercase, trimmed), or null when it can't be one. */
export function cleanEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const email = withoutHidden(value).trim().toLowerCase()
  return email && email.length <= EMAIL_MAX && EMAIL_RE.test(email) ? email : null
}

/** Digits with an optional leading +, or null when it isn't a phone number with its country code. */
export function cleanPhone(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const phone = withoutHidden(value).replace(/[\s().-]/g, '')
  return /^\+?\d{7,15}$/.test(phone) ? phone : null
}
