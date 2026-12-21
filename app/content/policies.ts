/**
 * Policy pages (privacy, terms, community guidelines, child safety, account deletion, support).
 * Text approved by Dera from the Gofleeks Policy Pack, 19 Dec 2026.
 *
 * FILL THE BLANKS HERE. Every fact only ZARAIN LIMITED can give is a key in `policyBlanks`.
 * While a value is '', the pages show a highlighted "[To confirm: …]" marker in its place.
 * Set the value (plain text) and every page that uses it updates. The public domain is set
 * separately with NUXT_PUBLIC_SITE_URL (see nuxt.config.ts); the planned domain is gofleeks.com.
 * No postal address is published (client's request, 21 Dec 2026). The RC number is unconfirmed.
 *
 * Text markup used below: **bold**, {{blankKey}}, [[link text|/path]].
 */

export const policyBlanks = {
  effectiveDate: { value: '19 December 2026', label: 'effective date' },
  supportEmail: { value: 'Zarainltd@gmail.com', label: 'support email' },
  contactPhone: { value: '+2348163989617', label: 'corporate communication number (Lagos office)' },
  privacyEmail: { value: 'Zarainltd@gmail.com', label: 'privacy contact / Data Protection Officer email' },
  dataLocations: { value: 'Europe', label: 'countries or regions of servers and storage' },
  emailProvider: { value: 'Brevo, with Gmail as a fallback', label: 'email provider (Brevo, with Gmail as fallback)' },
  pushProvider: { value: 'Firebase Cloud Messaging (Google), through Expo', label: 'push notification provider, once switched on' },
  retentionRemoved: { value: '21 days', label: 'how long removed content and report records are kept' },
  retentionLegalHold: { value: 'for as long as the law or the authorities require', label: 'legal hold period for child safety evidence' },
  retentionBackups: { value: '21 days', label: 'how long backups and security logs are kept' },
  retentionWebsite: { value: 'waitlist emails until launch, and event sign-ups until the event ends', label: 'how long waitlist and event sign-ups are kept' },
  messageCopies: { value: 'messages you sent stay in the other person’s chat history', label: 'whether copies stay in the other person’s chat history' },
  privacyResponseTime: { value: '7 days', label: 'privacy reply time (the NDPA allows up to 30 days)' },
  deletionResponseTime: { value: '7 days', label: 'time to start a deletion request, e.g. 7 days' },
  supportResponseTime: { value: '7 days', label: 'support reply time' },
  appealWindow: { value: '14 days', label: 'time allowed to appeal a removal or suspension' },
  governingLaw: { value: 'the laws of the Federal Republic of Nigeria', label: 'governing law, e.g. the laws of the Federal Republic of Nigeria' },
  courts: { value: 'the courts of Lagos State', label: 'courts for disputes, e.g. the courts of Lagos State' },
  liabilityCap: { value: 'to the maximum extent permitted by Nigerian law', label: 'limit on our liability' },
} as const

export type PolicyBlankKey = keyof typeof policyBlanks

/** Confirmed by the client for child safety reports. */
export const childSafetyEmail = 'Zarainltd@gmail.com'
export const company = 'ZARAIN LIMITED'

export type PolicyBlock = { h: string } | { p: string } | { list: string[] } | { deleteRequest: true }

export interface PolicyPage {
  path: string
  title: string
  footerLabel: string
  description: string
  effectiveDate: boolean
  blocks: PolicyBlock[]
}

const CO = company

export const policyPages: PolicyPage[] = [
  {
    path: '/privacy',
    title: 'Privacy Policy',
    footerLabel: 'Privacy',
    description: 'What personal data Gofleeks collects, why, who it is shared with, how long it is kept and the choices you have.',
    effectiveDate: true,
    blocks: [
      { p: `This policy explains what personal data Gofleeks collects, why, who it is shared with, how long it is kept and the choices you have. Gofleeks is run by ${CO} (“we”, “us”). You can Contact us through {{supportEmail}} or our corporate communication number {{contactPhone}} for our Nigeria-lagos office, any business concierge, crisis resolutions or enquiries. We are the data controller for your data under the Nigeria Data Protection Act 2023 (NDPA). Gofleeks is only for adults aged 18 and over.` },
      { h: '1. What we collect' },
      { p: '**Information you give us**' },
      { list: [
        '**Account details:** your name, username, email address, password (stored only in scrambled, hashed form) and date of birth. We use your date of birth only to check you are 18 or over; it is never shown on your profile.',
        '**Google sign-in:** if you sign in with Google, we receive your name, email address and Google account ID from Google.',
        '**Profile:** profile photo, bio and the privacy settings you choose.',
        '**What you post and share:** Fleeks (posts), comments, likes, shares, tags and mentions; Status updates (photos and short videos that disappear after 24 hours); groups you create or join and group discussions; photos, videos, audio and files you upload.',
        '**Messages:** the private messages and voice notes you send and receive, so they can be delivered and kept in your chat history.',
        '**Reports and support requests:** what you tell us when you report something or contact us.',
      ] },
      { p: '**Information collected as you use Gofleeks**' },
      { list: [
        '**Activity:** who you follow, block or mute, your settings (for example read receipts, activity status, who can message or tag you) and your notifications.',
        '**Devices and sign-ins:** a label for each device you are signed in on, when you signed in and when it was last active, so you can see and sign out of your devices.',
        '**Security and server logs:** technical information such as IP address, app version and error logs, used to keep the service running and to stop abuse.',
      ] },
      { p: '**What we do not collect:** we do not collect your precise location or read your phone’s contacts. The app uses your camera, microphone and photo library only when you choose to take or upload a photo, video or voice note. If you turn on app lock with your fingerprint or face, that check happens on your phone; we never receive your fingerprint or face data. The app contains no advertising and no third-party analytics.' },
      { p: '**Website:** if you join the waitlist we collect your email address. If you register for an event we collect your name, email and, if you give it, your phone number, and send your ticket by email. The website uses no analytics or advertising cookies.' },
      { h: '2. Why we use it (and our legal basis)' },
      { list: [
        '**To provide Gofleeks** (performing our contract with you): create and secure your account, show your content to the audience you choose, deliver messages and notifications, run groups and Status.',
        '**To keep people safe** (legitimate interests and legal obligations): check age, fight spam and abuse, review reports, filter blocked words, remove content that breaks our rules, and act on child safety concerns.',
        '**To communicate with you** (contract): send verification codes, security alerts, data download links and service messages.',
        '**To meet the law** (legal obligation): respond to lawful requests from authorities and keep records the law requires.',
        '**With your consent:** anything else we ask your permission for. You can withdraw consent at any time.',
      ] },
      { p: 'We do not sell your personal data, and we do not use it for advertising.' },
      { h: '3. Who can see what you share' },
      { p: 'Your name, username, profile photo and bio are visible to other people. Who sees your Fleeks depends on the audience you pick: public, followers, selected people or a group. A private account means only approved followers see your posts. Messages are seen only by the people in the conversation. Messages are protected in transit and on our servers, but they are not end-to-end encrypted, and authorised staff may review a message when it is reported.' },
      { h: '4. Who we share data with' },
      { p: 'We share personal data only with service providers that help us run Gofleeks, under contracts that require them to protect it:' },
      { list: [
        '**Hosting and databases:** Blitz (app servers and databases).',
        '**Media storage:** Cloudflare R2 (photos, videos, audio and files).',
        '**Email delivery:** {{emailProvider}}.',
        '**Sign in with Google:** Google, when you choose it.',
        '**Website hosting:** Vercel.',
        '**Push notifications:** {{pushProvider}}.',
      ] },
      { p: 'We may also share data with authorities when the law requires it, or to protect someone from serious harm, including reporting child sexual abuse material to the relevant authorities. If Gofleeks is ever sold or merged, your data would pass to the new owner under this policy.' },
      { h: '5. Transfers outside Nigeria' },
      { p: 'Some of our providers store data outside Nigeria: {{dataLocations}}. When we transfer data abroad we use the safeguards the NDPA allows, such as contracts requiring the same level of protection.' },
      { h: '6. How long we keep it' },
      { list: [
        '**Your account:** while your account is open. When you delete it, it is erased after a 30-day period in which you can change your mind (see [[Account Deletion|/delete-account]]).',
        '**Status updates:** deleted for good, with their photos and videos, 24 hours after posting.',
        '**Content you delete:** removed from view straight away and erased when your account is erased.',
        '**Content removed by staff and records of reports:** {{retentionRemoved}}. A record of moderation actions is kept as an audit trail; child safety evidence may be kept longer, {{retentionLegalHold}}.',
        '**Backups and security logs:** {{retentionBackups}}.',
        '**Website waitlist and event sign-ups:** {{retentionWebsite}}.',
      ] },
      { h: '7. Your rights and choices' },
      { p: 'Under the NDPA you can ask to access, correct, delete or download your data, object to or restrict how we use it, and withdraw consent. In the app you can:' },
      { list: [
        'edit your profile and email (Settings > Account);',
        'download a copy of your data (Settings > Download your data). We email you a link that works for 4 days;',
        'make your account private, control who can message, tag or mention you, and turn off read receipts and activity status (Settings > Privacy);',
        'block or mute people, and sign out of other devices;',
        'deactivate or delete your account (Settings > Account).',
      ] },
      { p: 'For anything else, email {{privacyEmail}}. We reply within {{privacyResponseTime}}. If you are unhappy with our answer you can complain to the Nigeria Data Protection Commission (NDPC).' },
      { h: '8. Keeping your data safe' },
      { p: 'Passwords are hashed, connections are encrypted (HTTPS), sign-in sessions can be ended from any device, and only authorised staff can use admin tools, with their actions logged. No system is perfectly secure; if a breach puts you at risk we will tell you and the NDPC as the law requires.' },
      { h: '9. Age' },
      { p: 'Gofleeks is for adults 18 and over. We check age at sign-up and remove accounts that belong to anyone under 18. If you believe a child is using Gofleeks, report the account in the app or email us.' },
      { h: '10. Changes and contact' },
      { p: `If we change this policy we will update the date above and, for important changes, ask you to read and accept it again in the app. Questions: ${CO}, {{supportEmail}}.` },
    ],
  },
  {
    path: '/terms',
    title: 'Terms of Service',
    footerLabel: 'Terms',
    description: 'The agreement between you and ZARAIN LIMITED about using Gofleeks.',
    effectiveDate: true,
    blocks: [
      { p: `These terms are an agreement between you and ${CO} about your use of Gofleeks (the app and website). You can Contact us through {{supportEmail}} or our corporate communication number {{contactPhone}} for our Nigeria-lagos office, any business concierge, crisis resolutions or enquiries. By creating an account you agree to these terms, the [[Privacy Policy|/privacy]] and the [[Community Guidelines|/community-guidelines]].` },
      { h: '1. Who can use Gofleeks' },
      { p: 'You must be 18 or over and able to make a binding agreement. You may not use Gofleeks if we have removed you before, or if the law stops you from using it.' },
      { h: '2. Your account' },
      { list: [
        'Give accurate details, including your real date of birth.',
        'Keep your password safe and do not share your account. You are responsible for what happens on it.',
        'One person, one account; do not impersonate anyone.',
        'Tell us at once if you think someone has got into your account.',
      ] },
      { h: '3. What you post' },
      { p: `You own what you post. By posting, you give ${CO} a non-exclusive, royalty-free, worldwide licence to host, store, copy, display and share it, only to run and improve Gofleeks and to show it to the audience you chose. This licence ends when you delete the content or your account, except where others have already re-shared it within the app, or where we must keep it by law. You must have the rights to everything you post.` },
      { h: '4. Rules' },
      { p: 'You must follow the [[Community Guidelines|/community-guidelines]]. You may not: break the law; post content that exploits or endangers children; harass, threaten or abuse others; spread hate; post spam or scams; collect other people’s data; use bots or automated access without our permission; try to break or get around our security; or interfere with the service.' },
      { h: '5. Groups' },
      { p: 'Group admins manage their group’s members and posts, and must follow these terms. Our rules apply inside every group, including private ones.' },
      { h: '6. Reports and enforcement' },
      { p: 'Anyone can report content, accounts, groups or messages. We may remove content, limit features, suspend or close accounts that break these terms or the law, and we may report illegal content to the authorities. Where we can, we tell you why. If you disagree with a decision, you can appeal by emailing {{supportEmail}} within {{appealWindow}} of it.' },
      { h: '7. Copyright' },
      { p: 'Respect other people’s work. If you believe content on Gofleeks infringes your copyright, send the details (the content, your work, and your contact details) to {{supportEmail}} and we will review it.' },
      { h: '8. Ending your account' },
      { p: 'You can deactivate your account or delete it at any time (see [[Account Deletion|/delete-account]]). We may suspend or close your account as described above. Sections that by their nature should survive (such as the licence for content already shared, and limits on liability) continue after your account ends.' },
      { h: '9. The service' },
      { p: 'Gofleeks is free to use. We work to keep it running but may change, pause or stop features, and the service is provided “as is”, without promises that it will always be available or error-free. Future paid features, if any, will have their own terms that you accept before paying.' },
      { h: '10. Liability' },
      { p: `To the extent the law allows, ${CO} is not liable for indirect or consequential losses, for content posted by other users, or for losses caused by events outside our control. Our total liability is limited {{liabilityCap}}. Nothing in these terms limits rights you have under Nigerian consumer law.` },
      { h: '11. Law and disputes' },
      { p: 'These terms are governed by {{governingLaw}}. Please contact us first so we can try to settle any problem; otherwise disputes go to {{courts}}.' },
      { h: '12. Changes and contact' },
      { p: 'We may update these terms. For important changes we will ask you to accept the new version in the app before you continue. Contact: {{supportEmail}}.' },
    ],
  },
  {
    path: '/community-guidelines',
    title: 'Community Guidelines',
    footerLabel: 'Community guidelines',
    description: 'The rules that keep Gofleeks safe and welcoming.',
    effectiveDate: false,
    blocks: [
      { p: 'Gofleeks is for adults to connect, share and have fun. These guidelines keep it safe and welcoming. They apply to Fleeks, comments, profiles, Status, groups, group discussions and private messages.' },
      { h: 'Not allowed' },
      { list: [
        '**Child sexual abuse and exploitation:** zero tolerance. Any content that sexualises, grooms, exploits or endangers a child is removed, the account is suspended, and we report it to the authorities.',
        '**Under 18s:** Gofleeks is for adults only. Accounts belonging to anyone under 18 are removed.',
        '**Violence and threats:** threats, promotion of violence or terrorism, or praise for violent attacks.',
        '**Self-harm:** content that encourages suicide or self-harm. If someone seems at risk, report it so we can help.',
        '**Harassment and bullying:** targeting, insulting, shaming or threatening people, or sharing their private information.',
        '**Hate:** attacking people because of ethnicity, tribe, religion, nationality, sex, gender, sexual orientation, disability or illness.',
        '**Sexual content:** nudity and sexual content, and sharing intimate images of anyone without their consent.',
        '**Impersonation:** pretending to be another person, brand or organisation.',
        '**False information:** false claims that can cause real harm, such as dangerous health claims or election misinformation.',
        '**Spam and scams:** fake engagement, mass unwanted messages, fraud, phishing, or selling illegal goods.',
        '**Illegal activity and copyright:** anything illegal in Nigeria, and posting other people’s work without permission.',
      ] },
      { h: 'Your tools' },
      { list: [
        '**Report:** tap Report on a Fleek, comment, account, group, discussion or message, and pick a reason. Reports are anonymous: the person reported is not told who reported them.',
        '**Block:** a blocked person cannot see your profile or content, or message you.',
        '**Mute:** hide someone’s posts without them knowing.',
        '**Privacy controls:** make your account private and choose who can message, tag, mention or comment on you.',
      ] },
      { h: 'How we enforce' },
      { p: 'Our team reviews reports with the most serious first: child safety and under-18 reports, then threats and violence, then self-harm, then other harms. Depending on how serious it is, we may remove the content, give a warning, limit features, or suspend or close the account. Serious cases may be reported to the authorities. You can appeal a decision by emailing {{supportEmail}} within {{appealWindow}} of it.' },
    ],
  },
  {
    path: '/child-safety',
    title: 'Child Safety Standards',
    footerLabel: 'Child safety',
    description: 'How Gofleeks prevents and acts on child sexual abuse and exploitation.',
    effectiveDate: false,
    blocks: [
      { p: `Gofleeks is a social app for adults 18 and over, made by ${CO}. We do not allow child sexual abuse and exploitation (CSAE) of any kind, and we act on it as soon as we learn of it.` },
      { h: 'Zero tolerance' },
      { p: 'We never allow child sexual abuse material (CSAM), or any content or behaviour that sexualises, grooms, exploits or endangers a child. This applies to Fleeks, comments, profiles, groups, group discussions and private messages. Accounts that belong to someone under 18 are removed.' },
      { h: 'Age check' },
      { p: 'Everyone gives their date of birth at sign-up, and only people aged 18 or over can create an account.' },
      { h: 'Reporting' },
      { p: 'Fleeks, comments, accounts, groups, discussions and messages each have a Report option, and “Child safety” is the first reason listed. Reports of child safety and of someone under 18 are marked critical and go to the top of our team’s queue.' },
      { h: 'What we do' },
      { list: [
        'Remove the content and suspend the account straight away.',
        'Keep a secure record of what was reported, for the authorities.',
        'Close every open report about the same content.',
        'Report CSAM to the relevant national and regional authorities, and cooperate with law enforcement.',
      ] },
      { h: 'Contact' },
      { p: `Child safety point of contact: ZARAIN, ${CO}, email [[${childSafetyEmail}|mailto:${childSafetyEmail}]]. Authorities and members of the public can use this address to report concerns. We keep evidence {{retentionLegalHold}}.` },
    ],
  },
  {
    path: '/delete-account',
    title: 'Delete your account',
    footerLabel: 'Delete account',
    description: 'How to delete your Gofleeks account, in the app or without it, and what happens to your data.',
    effectiveDate: false,
    blocks: [
      { p: 'This page explains how to delete your Gofleeks account and what happens to your data.' },
      { h: 'Delete in the app' },
      { list: [
        'Open Gofleeks and go to **Settings > Account > Delete account**.',
        'Confirm your password (or Google sign-in) and, if you like, tell us why.',
        'You are signed out. You have **30 days** to change your mind; after that your account is erased.',
      ] },
      { h: 'Delete without the app' },
      { p: 'If you no longer have the app, email {{supportEmail}} from the email address on your account (or include your username) with the subject “Delete my account”. We will check it is your account and start deletion within {{deletionResponseTime}}.' },
      { deleteRequest: true },
      { h: 'What is deleted' },
      { list: [
        'Your account, profile, photo, bio, email, date of birth and settings.',
        'Your Fleeks, comments, likes, Status updates, group posts and discussions, and the photos, videos, audio and files you uploaded.',
        'Your messages are removed from your side; {{messageCopies}}.',
        'Your follows, blocks, mutes and device sign-ins.',
        'Your username and email become free for others to use.',
      ] },
      { h: 'What we keep, and for how long' },
      { list: [
        'A record of moderation actions and reports, and content removed for breaking our rules: {{retentionRemoved}}.',
        'Child safety evidence, {{retentionLegalHold}}.',
        'Backups, which are overwritten within {{retentionBackups}}.',
      ] },
      { h: 'Deactivate instead' },
      { p: 'If you only need a break, choose **Settings > Account > Deactivate account**. Your profile is hidden until you sign in again.' },
      { h: 'Download your data first' },
      { p: 'Before deleting, you can get a copy of your data at **Settings > Download your data**.' },
    ],
  },
  {
    path: '/support',
    title: 'Support',
    footerLabel: 'Support',
    description: 'How to get help with Gofleeks.',
    effectiveDate: false,
    blocks: [
      { p: 'Need help with Gofleeks? We’re here.' },
      { list: [
        '**Email:** {{supportEmail}}',
        '**In the app:** Settings > Help and support.',
        '**Report a problem with content or an account:** use Report in the app. It is the fastest way to reach our safety team.',
        `**Child safety:** [[${childSafetyEmail}|mailto:${childSafetyEmail}]], or see our [[Child Safety Standards|/child-safety]].`,
        '**Privacy and your data:** {{privacyEmail}}.',
        '**Delete your account:** see [[Delete your account|/delete-account]].',
        `**Company:** ${CO}`,
        '**Contact:** You can Contact us through {{supportEmail}} or our corporate communication number {{contactPhone}} for our Nigeria-lagos office, any business concierge, crisis resolutions or enquiries.',
        '**Reply time:** we aim to reply within {{supportResponseTime}}.',
      ] },
      { h: 'Common questions' },
      { list: [
        '**I can’t sign in:** use “Forgot password” on the sign-in screen to get a code by email.',
        '**I didn’t get my code:** check your spam folder, wait a minute and tap Resend.',
        '**Someone is bothering me:** block them from their profile and report them.',
        '**How do I make my account private?** Settings > Privacy.',
      ] },
    ],
  },
]

export function policyByPath(path: string): PolicyPage {
  const page = policyPages.find(p => p.path === path)
  if (!page) throw new Error(`No policy page for ${path}`)
  return page
}
