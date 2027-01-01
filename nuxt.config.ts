// Prerendered site (home page, Events page and six policy pages) with a few server routes: the waitlist signup, free event sign-up
// and each event's own page (/events/<slug>, rendered on request)
// (server/api/), all through the Gofleeks API with a shared token.
// No analytics or third-party scripts.

// Read through globalThis because this project doesn't include Node's type definitions.
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
// Vercel sets this at build time to the production host, e.g. gofleeks-website.vercel.app.
const vercelProductionHost = env.VERCEL_PROJECT_PRODUCTION_URL

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@nuxt/eslint'],
  css: ['~/assets/css/main.css'],
  components: [{ path: '~/components', pathPrefix: false }],
  devtools: { enabled: false },
  runtimeConfig: {
    // Server-only, set where the site is hosted. With neither the API nor an SMTP login set, the
    // form says the waitlist isn't open yet.
    waitlist: {
      apiUrl: '', // NUXT_WAITLIST_API_URL: Gofleeks API origin; signups are saved there, one per email
      apiToken: '', // NUXT_WAITLIST_API_TOKEN: same value as the API's WAITLIST_TOKEN
      smtpHost: '', // NUXT_WAITLIST_SMTP_HOST, default smtp.gmail.com
      smtpPort: '', // NUXT_WAITLIST_SMTP_PORT, default 465
      smtpUser: '', // NUXT_WAITLIST_SMTP_USER
      smtpPass: '', // NUXT_WAITLIST_SMTP_PASS (a Gmail app password for Gmail)
      fromEmail: '', // NUXT_WAITLIST_FROM_EMAIL, default the SMTP user
      notifyEmail: '', // NUXT_WAITLIST_NOTIFY_EMAIL: the inbox that receives each signup
    },
    public: {
      // The public domain, used for canonical links, the sitemap and share previews.
      siteUrl: 'https://gofleeksnow.com',
      // Share previews (WhatsApp, X, LinkedIn) need an absolute og:image address. Until siteUrl is
      // set, use the production address that Vercel provides at build time. This is not the
      // canonical domain and is never used for the canonical link.
      shareBaseUrl: vercelProductionHost ? `https://${vercelProductionHost}` : '',
      // Lets search engines list the site. NUXT_PUBLIC_INDEXABLE=false hides it again.
      indexable: true,
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      link: [
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'preload', href: '/fonts/anybody-latin-var.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
        { rel: 'preload', href: '/fonts/familjen-grotesk-latin-var.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
      ],
      meta: [{ name: 'theme-color', content: '#D6F23A' }],
      // Turn the pinned scenes on before the first paint, not after the app loads, so the page
      // doesn't flash its static layout first. Same test as app/plugins/scenes.client.ts.
      script: [{
        tagPosition: 'head',
        innerHTML: "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('scenes-on')",
      }],
    },
  },
  nitro: {
    prerender: {
      routes: ['/', '/events', '/privacy', '/terms', '/community-guidelines', '/child-safety', '/delete-account', '/support'],
      crawlLinks: false,
    },
  },
  eslint: {
    config: { stylistic: false },
  },
})
