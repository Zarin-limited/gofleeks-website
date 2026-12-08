# Gofleeks pre-launch website

The one-page website introducing **Gofleeks**, a social app from ZARAIN LIMITED that is coming soon to Android. The site is static, built with Nuxt 4, Vue 3 and TypeScript, and has no backend, analytics or third-party scripts.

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
  components/brand/       decorative colour field
public/                   fonts (SIL OFL 1.1, licences included), icons, share image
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

## Fonts

Anybody and Familjen Grotesk are distributed under the SIL Open Font License 1.1. See `public/fonts/OFL-*.txt`.

© 2026 ZARAIN LIMITED. All rights reserved.
