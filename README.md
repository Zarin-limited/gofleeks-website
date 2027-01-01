# Gofleeks pre-launch website

The one-page website introducing **Gofleeks**, a social app from ZARAIN LIMITED that is coming soon to Android. The page is prerendered with Nuxt 4, Vue 3 and TypeScript. Its one server route is the waitlist signup. There are no analytics or third-party scripts.

## Requirements

- Node 22 or 24 LTS (`.nvmrc` pins 22)
- pnpm 10.28 (`corepack enable`)

## Commands

```bash
pnpm install --frozen-lockfile
pnpm dev                 # http://localhost:3000
pnpm lint
pnpm typecheck
pnpm build
pnpm generate            # static output in .output/public
pnpm serve:static        # serve .output/public at http://localhost:4173
pnpm exec playwright install chromium   # first time only
pnpm test:e2e            # Playwright tests against the generated output (run generate first)
```

## Structure

```
app/
  app.vue                 renders the current page
  pages/                  home page (index.vue) and the six policy pages
  content/policies.ts     policy text and the client blanks to fill
  content/site.ts         all copy and the official terms
  assets/css/main.css     tokens, fonts, glass, motion
  components/sections/    one component per section
  components/brand/       logo, Android phone frame, concept screens, colour field
  brand/logo.json         GOFLEEKS mark and wordmark geometry, copied from the app
public/                   fonts (SIL OFL 1.1, licences included), icons, share image
server/api/                waitlist signup route
scripts/                  static preview server, image generator
tests/e2e/                Playwright tests
```

## Copy

All copy lives in `app/content/site.ts`. Keep the official spellings: Gofleeks, Fleeks, Fleekin, Fleekers and Gofleekers. The e2e suite fails if the page mentions encryption, group chat, trending, downloads or calls.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `NUXT_PUBLIC_SITE_URL` | `https://gofleeksnow.com` | Public origin, used for the canonical URL and an absolute share image |
| `NUXT_PUBLIC_INDEXABLE` | `true` | Set to `false` to add `noindex, nofollow` to every page |
| `NUXT_WAITLIST_API_URL` | empty | Gofleeks API origin. Signups are saved in its `waitlist_signups` table, one row per email |
| `NUXT_WAITLIST_API_TOKEN` | empty | Same value as the API's `WAITLIST_TOKEN` |
| `NUXT_WAITLIST_SMTP_USER` | empty | SMTP login. With neither the API nor SMTP set, the form says the list isn't open yet |
| `NUXT_WAITLIST_SMTP_PASS` | empty | SMTP password. For Gmail, an app password (needs 2-Step Verification) |
| `NUXT_WAITLIST_NOTIFY_EMAIL` | empty | Inbox that receives one email per signup |
| `NUXT_WAITLIST_SMTP_HOST` | `smtp.gmail.com` | SMTP server |
| `NUXT_WAITLIST_SMTP_PORT` | `465` | `465` (TLS) or `587` (STARTTLS) |
| `NUXT_WAITLIST_FROM_EMAIL` | the SMTP user | Sender address |

## Waitlist

`server/api/waitlist.post.ts` takes `{ email }` from the form in the launch section. With the API set, it saves the address through the Gofleeks API (`POST /v1/waitlist` in the identity service, Zarin-limited/gofleeks) and emails `NUXT_WAITLIST_NOTIFY_EMAIL` with Nodemailer only when the address is new; a repeat signup gets the same success message and no email. Without the API, every signup is emailed and the inbox is the list (subject `Gofleeks waitlist: <address>`). Spam checks: a hidden honeypot field, a minimum time to fill the form, same-origin requests only, and a per-address rate limit.

The route needs a Node server, so deploy with `pnpm build` (Vercel's default for Nuxt); `pnpm generate` output has the form but no endpoint. Render's free web services block outgoing SMTP ports (25, 465, 587), so on Render the form needs a paid instance, or a host that allows SMTP such as Vercel.

## Events

An Upcoming events section appears under the launch section when the Gofleeks API has published events; with none it isn't shown. Guests register with a name and email (WhatsApp and an updates box are optional), no account. The API saves the spot and emails a 6-character ticket code; the code is never shown on the page, since anyone can type any address. A failed email is retried by the API's worker. The page tells guests to check their spam folder. Registering again with the same email keeps the original spot. When an event is full, sign-ups join its own waitlist, and the cancel link in the ticket email (`/?cancel=…`) asks before it cancels and gives the spot to the next guest. Staff set up events and check guests in on the Events page of the admin tool.

The routes (`server/api/events*.ts`) use the same two settings as the waitlist, `NUXT_WAITLIST_API_URL` and `NUXT_WAITLIST_API_TOKEN`. Ticket emails are sent by the API (its `SMTP_URL`, `MAIL_FROM`, `SITE_PUBLIC_URL`), not by this site.

## Logo

The mark and the GOFLEEKS wordmark are the ones the Android app draws. `app/brand/logo.json` is copied from `apps/mobile/src/brand/logoGeometry.ts` in `Zarin-limited/gofleeks`; copy it again from there when the app's logo changes, then run `node scripts/make-images.mjs` to redraw the favicons and the share image. The logo is draft v0.1 and still needs the client's approval before launch.

## App screenshots

The two phones show concept screens until real screenshots are added. To use screenshots from the Android app, put the PNGs in `public/screens/` and set `src` under `screens` in `app/content/site.ts`. The caption then changes from "Concept illustration" to "Screenshot from the Gofleeks Android app". Use screenshots from an approved build that show demo or consented content only.

## Fonts

Anybody and Familjen Grotesk are distributed under the SIL Open Font License 1.1. See `public/fonts/OFL-*.txt`.

© 2026 ZARAIN LIMITED. All rights reserved.
