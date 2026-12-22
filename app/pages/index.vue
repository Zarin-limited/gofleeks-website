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
  ogType: 'website',
  ogSiteName: site.name,
  ogImage,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'The Gofleeks wordmark on lemon green, with the words Coming soon to Android.',
  twitterCard: 'summary_large_image',
  robots: config.public.indexable ? 'index, follow' : 'noindex, nofollow',
})

useHead({
  link: siteUrl ? [{ rel: 'canonical', href: `${siteUrl}/` }] : [],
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
