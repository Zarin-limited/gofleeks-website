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
  <EventsShell plain>
    <header class="head">
      <h1 class="display title">{{ copy.pageHeading }}</h1>
      <p class="intro">{{ copy.pageIntro }}</p>
    </header>
    <ul v-if="events.length" class="list">
      <EventTicket v-for="e in events" :key="e.id" :event="e" variant="list" />
    </ul>
    <p v-else-if="loaded" class="none">{{ copy.none }}</p>
    <div v-else class="waiting"><span class="sr-only" role="status">{{ copy.loading }}</span></div>
  </EventsShell>
</template>

<style scoped>
.head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 16px 48px; margin-bottom: clamp(24px, 3vw, 40px); }
.title { margin: 0; color: var(--lemon); font-weight: 900; font-stretch: 70%; font-size: clamp(64px, 9vw, 132px); line-height: .82; }
.intro { margin: 0; max-width: 22em; font-size: clamp(18px, 1.6vw, 20px); opacity: .85; text-wrap: balance; }
.list { list-style: none; padding: 0; margin: 0; }
.none { padding-block: clamp(36px, 4vw, 56px); border-top: 1px solid rgba(243, 248, 220, .2); font-size: clamp(20px, 2vw, 24px); }
/* The intro sits over the details column of the rows below (58% poster, then the gap). */
@media (min-width: 900px) {
  .head { display: grid; grid-template-columns: 58% minmax(0, 1fr); gap: 0 clamp(32px, 4vw, 64px); }
}
/* Holds a row's height while the events load, so the footer doesn't jump. */
.waiting { min-height: 420px; border-top: 1px solid rgba(243, 248, 220, .2); }
</style>
