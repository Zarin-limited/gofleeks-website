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
    captions: ['Words, photos, video, voice or a song.', 'To everyone, or only to the people you pick.', 'Follow the ones who get you.'],
    concept: 'Concept illustration, not the final app.',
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
  energy: {
    heading: 'Say it the way you feel it.',
    body: 'A social app for photos, videos, music and words, and for talking with the people who share them.',
  },
  places: {
    tag: 'Where it happens',
    words: ['Post it', 'anywhere'],
    shots: [
      { src: '/photos/place-city.webp', label: 'The city', alt: 'A crowded Lagos market street under tall buildings.' },
      { src: '/photos/place-road.webp', label: 'The road', alt: 'Yellow buses waiting beside a Lagos road.' },
      { src: '/photos/place-market.webp', label: 'The market', alt: 'People trading at an open-air market.' },
      { src: '/photos/place-night.webp', label: 'The night', alt: 'A woman in headphones playing music at night.' },
    ],
  },
  banner: {
    tag: 'Launch',
    title: ['Your people', 'are coming'],
    stats: [['5', 'ways to post'], ['4', 'audience choices'], ['18+', 'adults only'], ['Soon', 'on Android']],
    foot: 'Be early.',
  },
  ways: {
    heading: 'One post. Five ways.',
    swipe: 'Swipe to see all',
    words: 'Lagos, you were loud tonight.',
    likeLabel: 'Like this photo',
    concept: 'Concept illustration.',
    kinds: [
      { id: 'words', label: 'Words', line: 'Say it in a line.', img: '/photos/way-words.webp' },
      { id: 'photo', label: 'Photo', line: 'Show the moment.', img: '/photos/way-photo.webp' },
      { id: 'video', label: 'Video', line: 'Let it move.', img: '/photos/way-video.webp' },
      { id: 'voice', label: 'Voice note', line: 'Say it out loud.', img: '/photos/way-voice.webp' },
      { id: 'song', label: 'Song', line: 'Share the sound.', img: '/photos/way-song.webp' },
    ],
  },
  audience: {
    heading: 'You choose who sees it.',
    options: [
      { label: 'Public', line: 'Anyone on Gofleeks.', reach: 36 },
      { label: 'Followers', line: 'Only the people who follow you.', reach: 18 },
      { label: 'Selected people', line: 'Just the ones you pick.', reach: 4 },
      { label: 'A group', line: 'Only that community.', reach: 11 },
    ],
  },
  footer: {
    slogan: 'Everything good happens here.',
    explore: 'Explore',
    company: 'Company',
    ways: 'Five ways to post',
    audience: 'Who sees it',
    age: 'For adults 18 and over.',
    top: 'Back to top',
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
    ongoing: (until: string) => `Open until ${until}`,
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
