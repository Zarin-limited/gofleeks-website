<script setup lang="ts">
import { site } from '~/content/site'
import { posterUrl, type SiteEvent } from '~/composables/useSiteEvents'

// One event's own page, rendered on the server so shared links show the poster in previews.
// Ended events still open without the form; drafts, cancelled events and old links are 404.
const copy = site.events
const route = useRoute()
const slug = String(route.params.slug ?? '')
const config = useRuntimeConfig()
const siteUrl = config.public.siteUrl.replace(/\/$/, '')
const origin = siteUrl || useRequestURL().origin

const { data, error, refresh } = await useFetch<SiteEvent>(`/api/events/by-slug/${encodeURIComponent(slug)}`, {
  key: `event-${slug}`,
})
const e = computed(() => data.value ?? null)
const missing = computed(() => !e.value)
if (import.meta.server && missing.value) {
  setResponseStatus(useRequestEvent()!, error.value?.statusCode === 404 || !error.value ? 404 : 502)
}

const poster = computed(() => (e.value ? posterUrl(e.value) : null))
const ended = computed(() => !!e.value?.ended)
const about = computed(() => descriptionBlocks(e.value?.description ?? ''))
const when = computed(() => (e.value ? whenLine(e.value, copy.timeZone, copy.timeZoneLabel) : ''))
const summary = computed(() => {
  if (!e.value) return copy.notFoundBody
  const d = e.value.description?.replace(/\s+/g, ' ').trim()
  return d ? (d.length > 160 ? `${d.slice(0, 157)}…` : d) : `${when.value}. ${e.value.venue}. ${copy.free}.`
})
const title = computed(() => `${e.value?.title ?? copy.notFoundTitle} · ${site.name}`)

useSeoMeta({
  title,
  description: summary,
  ogTitle: title,
  ogDescription: summary,
  ogType: 'website',
  ogSiteName: site.name,
  ogUrl: () => (e.value ? `${origin}/events/${slug}` : undefined),
  ogImage: () => (poster.value ? `${origin}${poster.value}` : `${origin}/og-image.png`),
  ogImageAlt: () => (e.value && poster.value ? copy.posterAlt(e.value.title) : undefined),
  twitterCard: 'summary_large_image',
  robots: () => (config.public.indexable && e.value ? 'index, follow' : 'noindex, nofollow'),
})
useHead({
  link: () => (siteUrl && e.value ? [{ rel: 'canonical', href: `${siteUrl}/events/${slug}` }] : []),
  // Lets search engines show the date and place. "<" is escaped so event text can't close the tag.
  script: () => (e.value
    ? [{ type: 'application/ld+json', innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: e.value.title,
        description: summary.value,
        startDate: e.value.startsAt,
        endDate: e.value.endsAt ?? undefined,
        location: { '@type': 'Place', name: e.value.venue },
        image: poster.value ? `${origin}${poster.value}` : `${origin}/og-image.png`,
        organizer: { '@type': 'Organization', name: site.owner, url: `${origin}/` },
        isAccessibleForFree: true,
      }).replace(/</g, '\\u003c') }]
    : []),
})

// Spots left change all the time: fetch again once the page is open in the browser.
onMounted(() => { if (e.value) void refresh() })

// Phones: a Register bar stays at the bottom until the panel's own button is on screen.
const ticket = ref<{ open: () => void } | null>(null)
const panel = ref<HTMLElement | null>(null)
const panelInView = ref(true)
const registered = ref(false)
const { openId } = useSiteEvents()
let observer: IntersectionObserver | null = null
// A link from a card's "Apply now" (…#apply) opens the application straight away.
onMounted(async () => {
  if (location.hash !== '#apply' || !e.value || ended.value) return
  await nextTick()
  await registerFromBar()
})
onMounted(() => {
  if (!panel.value) return
  observer = new IntersectionObserver(([entry]) => { panelInView.value = !!entry?.isIntersecting }, { threshold: 0.2 })
  observer.observe(panel.value)
})
onBeforeUnmount(() => observer?.disconnect())
const showBar = computed(() => !!e.value && !ended.value && !registered.value && !panelInView.value && openId.value !== e.value.id)
async function registerFromBar() {
  ticket.value?.open()
  await nextTick()
  panel.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  document.getElementById(`n-${e.value!.id}`)?.focus({ preventScroll: true })
}
</script>

<template>
  <EventsShell calm :back="{ href: '/events', label: copy.allEvents }">
    <article v-if="e" class="event" :class="{ 'no-poster': !poster }">
      <div class="poster-col">
        <figure v-if="poster" class="poster">
          <img :src="poster" :alt="copy.posterAlt(e.title)" fetchpriority="high">
        </figure>
        <section v-if="e.description" class="about" aria-labelledby="about-title">
          <h2 id="about-title" class="display">{{ copy.about }}</h2>
          <template v-for="(b, i) in about" :key="i">
            <dl v-if="'rows' in b" class="rows">
              <div v-for="(row, j) in b.rows" :key="j"><dt>{{ row.label }}</dt><dd>{{ row.value }}</dd></div>
            </dl>
            <p v-else class="desc">{{ b.text }}</p>
          </template>
        </section>
      </div>
      <div ref="panel" class="panel-col">
        <EventTicket ref="ticket" :event="e" variant="page" @registered="registered = true" />
      </div>
    </article>

    <section v-else class="missing" aria-labelledby="nf-title">
      <h1 id="nf-title" class="display">{{ copy.notFoundTitle }}</h1>
      <p>{{ copy.notFoundBody }}</p>
      <a href="/events" class="link">{{ copy.allEvents }}</a>
    </section>

    <Transition name="bar">
      <div v-if="showBar && e" class="bar" role="region" :aria-label="`Register for ${e.title}`">
        <span class="bar-title">{{ e.title }}</span>
        <button class="bar-button" type="button" @click="registerFromBar">{{ e.form === 'audition' ? copy.apply : e.full ? copy.openFull : copy.open }}</button>
      </div>
    </Transition>
  </EventsShell>
</template>

<style scoped>
/* The same columns as the rows of the Events page. */
.event { display: grid; grid-template-columns: 58% minmax(0, 1fr); gap: clamp(32px, 4vw, 64px); align-items: start; }
.event.no-poster { grid-template-columns: minmax(0, 1fr) minmax(340px, 520px); }
.event.no-poster .poster-col { order: 2; }
.poster-col { display: grid; gap: clamp(24px, 3vw, 40px); min-width: 0; }
.panel-col { position: sticky; top: 20px; min-width: 0; scroll-margin-top: 20px; }
.poster { margin: 0; }
.poster img { display: block; max-width: 100%; width: auto; height: auto; max-height: 90svh; border-radius: 14px; }
.about { display: grid; gap: 24px; }
.about h2 { margin: 0; font-weight: 900; font-stretch: 75%; font-size: clamp(28px, 2.6vw, 38px); }
/* Keeps the line breaks typed in admin, so a list of stages and dates reads as a list. */
.desc { margin: 0; white-space: pre-line; overflow-wrap: anywhere; font-size: clamp(17px, 1.5vw, 19px); line-height: 1.6; max-width: 38em; opacity: .88; }

.missing { display: grid; gap: 16px; max-width: 36em; padding-block: clamp(32px, 6vw, 80px); }
.missing h1 { margin: 0; color: var(--lemon); font-weight: 900; font-stretch: 70%; font-size: clamp(48px, 8vw, 104px); line-height: .9; }
.missing p { margin: 0; font-size: 19px; opacity: .85; }
.link { color: var(--lemon); font-weight: 700; }

.bar { display: none; }

@media (max-width: 899px) {
  .event, .event.no-poster { grid-template-columns: minmax(0, 1fr); }
  .event.no-poster .poster-col { order: 0; }
  .poster-col { display: contents; }
  .event, .event.no-poster { gap: 40px; }
  /* Edge to edge, straight under the header. */
  .poster { order: 0; margin: calc(clamp(24px, 4vw, 56px) * -1) calc(var(--gutter) * -1) -12px; }
  .poster img { width: 100%; max-width: none; border-radius: 0; }
  .panel-col { order: 1; position: static; }
  .about { order: 2; }
  .bar {
    position: fixed; left: 12px; right: 12px; bottom: max(12px, env(safe-area-inset-bottom)); z-index: 20;
    display: flex; align-items: center; gap: 12px; padding: 8px 8px 8px 18px; border-radius: 999px;
    background: var(--bottle); border: 1px solid rgba(243, 248, 220, .25);
  }
  .bar-title { flex: 1; min-width: 0; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bar-button {
    flex: none; min-height: 48px; padding: 0 22px; border: 0; border-radius: 999px; cursor: pointer;
    background: var(--lemon); color: var(--bottle); font: inherit; font-weight: 700;
  }
  .bar-enter-active, .bar-leave-active { transition: opacity .25s, transform .3s var(--ease-out); }
  .bar-enter-from, .bar-leave-to { opacity: 0; transform: translateY(16px); }
}
@media (prefers-reduced-motion: reduce) {
  .bar-enter-active, .bar-leave-active { transition: none; }
}
</style>
