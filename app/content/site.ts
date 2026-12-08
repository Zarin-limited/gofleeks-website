/**
 * Single source of truth for site copy and the official Gofleeks vocabulary.
 * Keep the official spellings exactly: Gofleeks, Fleeks, Fleekin, Fleekers, Gofleekers.
 * Launch claims must stay within the confirmed first-release scope: no dates, downloads,
 * group chat, trending or encryption claims.
 */

export type OfficialTerm = 'Gofleeks' | 'Fleeks' | 'Fleekin' | 'Fleekers' | 'Gofleekers'

export interface TermCopy {
  term: OfficialTerm
  /** Short explanation, written for a first-time visitor. */
  body: string
}

export const site = {
  name: 'Gofleeks' as const,
  owner: 'ZARAIN LIMITED',
  launchStatus: 'Coming soon to Android',
  audience: 'For adults 18 and over.',
  seo: {
    title: 'Gofleeks: coming soon to Android',
    description:
      'Gofleeks is a new social app for sharing photos, videos, music and words, and talking with the people who share them. Coming soon to Android, for adults 18 and over.',
  },
  hero: {
    statement: 'Post it. Say it. Find your people.',
    sliderLabel: 'How loud is your Go?',
    summary: 'A social app for photos, videos, music, words and conversation. For adults 18 and over.',
  },
  idea: "Share what you make, what you love and what you're up to. Then talk about it.",
  fleeks: {
    term: 'Fleeks',
    body: 'One post: a photo, a video, a song, a voice note or a few words. You choose who sees it: everyone, your followers, or only the people you pick.',
  } satisfies TermCopy,
  fleekin: {
    term: 'Fleekin',
    body: 'Many Fleeks from many Gofleekers, all at once. Every one of them in its own voice.',
  } satisfies TermCopy,
  fleekers: {
    term: 'Fleekers',
    body: 'Where Gofleeks talks. At launch that means private one-to-one messages, and discussions inside the communities you join.',
  } satisfies TermCopy,
  fleekersLines: ['Just you two.', 'Or the whole community.'],
  gofleekers: {
    term: 'Gofleekers',
    body: "That's what we call everyone on Gofleeks. The community is only just getting started, so the first Gofleekers will set its tone.",
  } satisfies TermCopy,
  launch: {
    heading: 'Soon. On Android.',
    body: "There's no download and no launch date yet. When there is, it will be announced on this page. Gofleeks is for adults aged 18 and over.",
  },
} as const
