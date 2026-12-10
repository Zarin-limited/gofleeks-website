// Static, prerendered one-page site. No runtime backend, analytics or third-party scripts.
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@nuxt/eslint'],
  css: ['~/assets/css/main.css'],
  components: [{ path: '~/components', pathPrefix: false }],
  devtools: { enabled: false },
  runtimeConfig: {
    public: {
      // Set NUXT_PUBLIC_SITE_URL only once the owner confirms the public domain.
      siteUrl: '',
      // Share previews (WhatsApp, X, LinkedIn) need an absolute og:image address. Until siteUrl is
      // set, use the production address that Vercel provides at build time. This is not the
      // canonical domain and is never used for the canonical link.
      shareBaseUrl: process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : '',
      // Keep the preview out of search engines until the launch is approved.
      indexable: false,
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
    },
  },
  nitro: {
    prerender: { routes: ['/'], crawlLinks: false },
  },
  eslint: {
    config: { stylistic: false },
  },
})
