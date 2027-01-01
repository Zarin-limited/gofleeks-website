<script setup lang="ts">
import { site } from '~/content/site'

const config = useRuntimeConfig()
const siteUrl = config.public.siteUrl.replace(/\/$/, '')
const shareBase = siteUrl || config.public.shareBaseUrl.replace(/\/$/, '')
const ogImage = shareBase ? `${shareBase}/og-image.png` : '/og-image.png'

useSeoMeta({
  title: site.seo.title,
  description: site.seo.description,
  ogTitle: site.seo.title,
  ogDescription: site.seo.description,
  ogUrl: siteUrl ? `${siteUrl}/` : undefined,
  ogType: 'website',
  ogLocale: 'en_NG',
  ogSiteName: site.name,
  ogImage,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'The Gofleeks wordmark on lemon green, with the words Coming soon to Android.',
  twitterCard: 'summary_large_image',
  robots: config.public.indexable ? 'index, follow' : 'noindex, nofollow',
})

// Tells search engines who publishes the site and what the app is.
const structured = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${siteUrl}/#owner`, name: site.owner, url: `${siteUrl}/`, logo: `${siteUrl}/apple-touch-icon.png`, brand: { '@type': 'Brand', name: site.name } },
    { '@type': 'WebSite', '@id': `${siteUrl}/#site`, name: site.name, url: `${siteUrl}/`, description: site.seo.description, inLanguage: 'en', publisher: { '@id': `${siteUrl}/#owner` } },
  ],
}

useHead({
  link: siteUrl ? [{ rel: 'canonical', href: `${siteUrl}/` }] : [],
  script: siteUrl ? [{ type: 'application/ld+json', innerHTML: JSON.stringify(structured) }] : [],
})
</script>

<template>
  <div>
    <a class="skip-link" href="#main">Skip to content</a>
    <SiteHeader />
    <main id="main">
      <HeroScene />
      <TermBand />
      <EnergySection />
      <PostsScene />
      <FiveWays />
      <PlacesSection />
      <AudiencePick />
      <FleekersScene />
      <GofleekersScene />
      <LaunchBanner />
      <LaunchSection />
      <EventsSection />
    </main>
    <SiteFooter />
  </div>
</template>
