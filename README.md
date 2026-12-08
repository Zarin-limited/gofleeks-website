# Gofleeks pre-launch website

A one-page, statically generated site that introduces **Gofleeks** (owned by ZARAIN LIMITED) ahead of its Android launch. It is built with Nuxt 4, Vue 3 and TypeScript, and has no backend, analytics or third-party scripts.

- Brief: [WEBSITE_BRIEF.md](WEBSITE_BRIEF.md)
- Approved design: [docs/design/approved-direction.md](docs/design/approved-direction.md)
- Copy and the official vocabulary: [app/content/site.ts](app/content/site.ts)

## Requirements

- Node 22 or 24 LTS (`.nvmrc` pins 22; `engines` allows >=22.22.3 <23 or >=24.15.0 <25)
- pnpm 10.28 (`packageManager` field; run `corepack enable`)

## Commands

```bash
pnpm install --frozen-lockfile
pnpm dev                 # local dev server
pnpm lint                # ESLint (@nuxt/eslint)
pnpm typecheck           # vue-tsc through nuxt typecheck
pnpm build               # production build
pnpm generate            # static output in .output/public
pnpm serve:static        # serve .output/public at http://localhost:4173 (IPv4 and IPv6 loopback)
pnpm exec playwright install chromium   # first time only
pnpm test:e2e            # Playwright tests against the generated output (run generate first)
```

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `NUXT_PUBLIC_SITE_URL` | empty | Public origin, used for the canonical URL and an absolute `og:image`. Set it only once the domain is confirmed. |
| `NUXT_PUBLIC_INDEXABLE` | `false` | Leave it `false`: pages carry `noindex, nofollow` until the launch is approved. `noindex` is not access control. |

## Structure

```
app/
  app.vue                 page composition and SEO metadata
  content/site.ts         all copy and the five official terms
  assets/css/main.css     tokens, fonts, glass, motion
  components/sections/    one component per narrative section
  components/brand/       DriftField (decorative colour field)
public/                   fonts (OFL) with licences, icons, share image
scripts/                  static server, image generator
tests/e2e/                Playwright tests
docs/design/              research, concepts, approved direction, licences, screenshots
```

## Changing copy

Edit `app/content/site.ts` only. Keep the official spellings (Gofleeks, Fleeks, Fleekin, Fleekers, Gofleekers) and the launch-scope rules in the brief (§2–3). The e2e suite fails if the page mentions encryption, group chat, trending, downloads or calls.

## Deployment

The site is hosted on Vercel, in project `gofleeks-website` under the team "bos-code's projects". `.github/workflows/deploy.yml` builds and deploys every push to `main` with the Vercel CLI. That needs a repository secret, `VERCEL_TOKEN`; without it the workflow skips the deploy. Vercel's Git integration isn't used because the Hobby plan can't link a private organisation repo.

There's no custom domain yet. Vercel Authentication is on, so only signed-in team members can open the `*.vercel.app` address until launch.
