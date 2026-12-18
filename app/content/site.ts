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
    descriptor: 'A new social app. Coming soon to Android.',
    statement: 'Post it. Say it. Find your people.',
    sliderLabel: 'How loud is your Go?',
    concept: 'Concept illustration, not the final app.',
    /** Pexels License (free for commercial use). Credited here; decorative in the page. */
    photo: {
      src: '/photos/hero-friends-travel.webp',
      credit: 'Pexels photo 4901943',
      source: 'https://www.pexels.com/photo/tourists-at-airport-lounge-sitting-and-checking-smart-phones-4901943/',
    },
  },
  fleeks: { term: 'Fleeks', line: 'One post. Yours.', detail: 'A photo, a video, a song or a few words, shared with whoever you choose.' },
  fleekin: { term: 'Fleekin', line: 'Many Fleeks. Many voices.' },
  fleekers: { term: 'Fleekers', line: 'Private messages and community discussions.', bubbles: ['Just you two.', 'Or the whole community.'] },
  gofleekers: { term: 'Gofleekers', line: 'Everyone here is a Gofleeker. The first ones set the tone.' },
  /**
   * Real screenshots from the Android app for the phone mockups. Put the PNGs in public/screens/
   * and set src (for example '/screens/fleekin.png'). While src is empty the phone shows the concept
   * screen with the concept caption. Screenshots must come from an approved build with demo or
   * consented content only.
   */
  screens: {
    fleekin: { src: '' as string, alt: 'The Fleekin feed in the Gofleeks Android app.' },
    fleekers: { src: '' as string, alt: 'A Fleekers conversation in the Gofleeks Android app.' },
    caption: 'Screenshot from the Gofleeks Android app.',
  },
  /**
   * Stock photos (Pexels License: free for commercial use, no attribution required; credited
   * here anyway). Real people, not Gofleeks users: never present them as members or quote them.
   */
  people: {
    photos: [
      {
        src: '/photos/friends-phone-lagos.webp',
        alt: 'Two friends in Lagos looking at a phone together.',
        credit: 'Ninthgrid on Pexels',
        source: 'https://www.pexels.com/photo/friends-smiling-at-phone-in-lagos-nigeria-30677716/',
      },
      {
        src: '/photos/friends-zaria.webp',
        alt: 'Two friends in Zaria laughing and hugging, one holding a phone.',
        credit: 'Jagaba Denis on Pexels',
        source: 'https://www.pexels.com/photo/joyful-friends-embracing-outdoors-in-nigeria-39082924/',
      },
    ],
  },
  launch: { heading: 'Soon. On Android.', body: 'No download and no launch date yet. For adults 18 and over.' },
  waitlist: {
    heading: 'Join the waitlist',
    label: 'Email address',
    placeholder: 'you@example.com',
    button: 'Join',
    sending: 'Joining…',
    note: 'We will only email you about the Gofleeks launch. You can unsubscribe at any time.',
    success: 'You are on the list. We have sent you a confirmation email. If it is not in your inbox, check your spam folder.',
    invalid: 'Please enter a valid email address.',
    error: 'Something went wrong. Please try again.',
  },
  events: {
    eyebrow: 'What’s on',
    heading: 'Upcoming events',
    intro: 'Free to attend. No account needed, just your name and email.',
    free: 'Free entry',
    countdown: (days: number) => (days <= 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`),
    fillingFast: 'Filling fast',
    addToCalendar: 'Add to calendar',
    calendarGoogle: 'Google',
    calendarApple: 'Apple / iPhone',
    calendarOutlook: 'Outlook',
    noticeTag: 'New event',
    noticeCta: 'Get a free spot',
    noticeCtaShort: 'Free spot',
    noticeMore: (n: number) => `+${n} more`,
    noticeHide: 'Hide the event notice',
    timeZone: 'Africa/Lagos',
    timeZoneLabel: 'Lagos time',
    spotsLeft: (n: number) => (n === 1 ? '1 spot left' : `${n} spots left`),
    full: 'Full. You can join the waitlist.',
    open: 'Register',
    openFull: 'Join the waitlist',
    name: 'Your name',
    email: 'Email address',
    whatsapp: 'WhatsApp number (optional)',
    whatsappHint: 'With the country code, for example +234…',
    updates: 'Email me Gofleeks news and future events',
    submit: 'Save my spot',
    submitFull: 'Join the waitlist',
    sending: 'Saving…',
    close: 'Close',
    confirmed: 'Your spot is saved. We have emailed your ticket code. Show it at the door.',
    waitlisted: 'The event is full, so you are on its waitlist. We will email you if a spot opens.',
    emailed: 'If it is not in your inbox in a few minutes, check your spam folder.',
    notEmailed: 'Your email is on its way and may take a few minutes. Check your spam folder too.',
    again: 'You had already registered, so you keep your original spot.',
    error: 'Something went wrong. Please try again.',
    cancelAsk: 'Cancel your spot? Someone on the waitlist will get it.',
    cancelYes: 'Yes, cancel my spot',
    cancelNo: 'Keep my spot',
    cancelled: (title: string) => `Your spot at ${title} is cancelled.`,
  },
} as const
