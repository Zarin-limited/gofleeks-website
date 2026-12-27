<script setup lang="ts">
import { site } from '~/content/site'

// Every upcoming event. The menu only links here while there are some; with none the page says so.
const copy = site.events
const config = useRuntimeConfig()
const siteUrl = config.public.siteUrl.replace(/\/$/, '')
const { events, load } = useSiteEvents()
const loaded = ref(false)
onMounted(async () => {
  await load()
  loaded.value = true
})

useSeoMeta({
  title: `${copy.pageHeading} · ${site.name}`,
  description: copy.pageIntro,
  ogTitle: `${copy.pageHeading} · ${site.name}`,
  ogDescription: copy.pageIntro,
  ogSiteName: site.name,
  robots: config.public.indexable ? 'index, follow' : 'noindex, nofollow',
})
useHead({ link: siteUrl ? [{ rel: 'canonical', href: `${siteUrl}/events` }] : [] })
</script>

<template>
  <EventsShell>
    <header class="head">
      <h1 class="display title">{{ copy.pageHeading }}</h1>
      <p class="intro">{{ copy.pageIntro }}</p>
    </header>
    <ul v-if="events.length" class="list">
      <EventTicket v-for="(e, i) in events" :key="e.id" :event="e" :feature="i === 0" />
    </ul>
    <p v-else-if="loaded" class="none">{{ copy.none }}</p>
  </EventsShell>
</template>

<style scoped>
.head { display: grid; gap: 14px; margin-bottom: clamp(28px, 4vw, 48px); }
.title { margin: 0; color: var(--lemon); font-weight: 900; font-stretch: 70%; font-size: clamp(56px, 9vw, 132px); line-height: .86; }
.intro { margin: 0; max-width: 34em; opacity: .85; font-size: clamp(18px, 1.8vw, 21px); }
.list { list-style: none; padding: 0; margin: 0; display: grid; gap: 20px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr)); --notch-bg: #0b1107; }
.none { padding: 28px; border-radius: 24px; background: rgba(243, 248, 220, .06); border: 1px solid rgba(243, 248, 220, .18); max-width: 40em; }
@media (max-width: 599px) { .list { gap: 16px; } }
</style>
