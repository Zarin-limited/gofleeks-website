/**
 * Single source of truth for site copy.
 * Keep the official spellings exactly: Gofleeks, Fleeks, Fleekin, Fleekers, Gofleekers.
 * Launch claims must stay within the confirmed first-release scope: no dates, downloads,
 * group chat, trending or encryption claims. One idea per scene, as few words as possible.
 */

export const site = {
  name: 'Gofleeks' as const,
  owner: 'ZARAIN LIMITED',
  launchStatus: 'Coming soon to Android',
  seo: {
    title: 'Gofleeks: coming soon to Android',
    description:
      'Gofleeks is a new social app for sharing photos, videos, music and words, and talking with the people who share them. Coming soon to Android, for adults 18 and over.',
  },
  hero: {
    statement: 'Post it. Say it. Find your people.',
    sliderLabel: 'How loud is your Go?',
    concept: 'Concept illustration, not the final app.',
  },
  fleeks: { term: 'Fleeks', line: 'One post. Yours.', detail: 'A photo, a video, a song or a few words, shared with whoever you choose.' },
  fleekin: { term: 'Fleekin', line: 'Many Fleeks. Many voices.' },
  fleekers: { term: 'Fleekers', line: 'Private messages and community discussions.', bubbles: ['Just you two.', 'Or the whole community.'] },
  gofleekers: { term: 'Gofleekers', line: 'Everyone here is a Gofleeker. The first ones set the tone.' },
  launch: { heading: 'Soon. On Android.', body: 'No download and no launch date yet. For adults 18 and over.' },
} as const
