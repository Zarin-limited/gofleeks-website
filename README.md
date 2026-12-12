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
  app.vue                 page composition and SEO metadata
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
| `NUXT_PUBLIC_SITE_URL` | empty | Public origin, used for the canonical URL and an absolute share image |
| `NUXT_PUBLIC_INDEXABLE` | `false` | Pages carry `noindex, nofollow` until launch |
| `NUXT_WAITLIST_RESEND_API_KEY` | empty | Resend API key. Without it the waitlist form says the list isn't open yet |
| `NUXT_WAITLIST_RESEND_SEGMENT_ID` | empty | Optional Resend segment that signups are added to |
| `NUXT_WAITLIST_NOTIFY_EMAIL` | empty | Optional inbox that gets an email for each new signup |
| `NUXT_WAITLIST_FROM_EMAIL` | `onboarding@resend.dev` | Sender for that email. Resend only delivers from its test sender to the Resend account's own address, so use an address on a domain verified in Resend |

## Waitlist

`server/api/waitlist.post.ts` takes `{ email }` from the form in the launch section and saves it as a Resend contact, so the list lives in Resend (Audience) and can later get a launch broadcast. An address already on the list gets the same success message. Spam checks: a hidden honeypot field, a minimum time to fill the form, same-origin requests only, and a per-address rate limit. The route needs a server, so deploy with `pnpm build` (Vercel's default for Nuxt); `pnpm generate` output has the form but no endpoint.

## Logo

The mark and the GOFLEEKS wordmark are the ones the Android app draws. `app/brand/logo.json` is copied from `apps/mobile/src/brand/logoGeometry.ts` in `Zarin-limited/gofleeks`; copy it again from there when the app's logo changes, then run `node scripts/make-images.mjs` to redraw the favicons and the share image. The logo is draft v0.1 and still needs the client's approval before launch.

## App screenshots

The two phones show concept screens until real screenshots are added. To use screenshots from the Android app, put the PNGs in `public/screens/` and set `src` under `screens` in `app/content/site.ts`. The caption then changes from "Concept illustration" to "Screenshot from the Gofleeks Android app". Use screenshots from an approved build that show demo or consented content only.

## Fonts

Anybody and Familjen Grotesk are distributed under the SIL Open Font License 1.1. See `public/fonts/OFL-*.txt`.

© 2026 ZARAIN LIMITED. All rights reserved.
