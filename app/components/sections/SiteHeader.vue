<script setup lang="ts">
import { site } from '~/content/site'

// The bar floats over the page and takes no room of its own, so the hero fills the first screen.
// Its height (taller while the event ticket shows) goes into --header-h, so content can keep clear of it.
const header = ref<HTMLElement | null>(null)
let resize: ResizeObserver | null = null
// Clear over the hero photo, solid once the page moves. Solid until the script runs, so the
// links stay readable without it.
const clear = ref(false)
const route = useRoute()
// The Events link shows only while there are upcoming events (the notice below loads them).
const { events } = useSiteEvents()
// The hero shows the big logo, so the bar's own appears only once that one has scrolled away.
const pastLogo = ref(false)
const onScroll = () => {
  clear.value = window.scrollY <= 40
  pastLogo.value = window.scrollY > window.innerHeight * .6
}
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  const el = header.value
  if (!el) return
  const set = () => document.documentElement.style.setProperty('--header-h', `${Math.ceil(el.getBoundingClientRect().bottom)}px`)
  set()
  resize = new ResizeObserver(set)
  resize.observe(el)
})
onBeforeUnmount(() => resize?.disconnect())
</script>

<template>
  <header ref="header" class="site-header">
    <div class="bar" :class="{ clear }">
      <a href="#top" class="home" :class="{ away: route.path === '/' && !pastLogo }" :aria-label="`${site.name}, back to the top`">
        <BrandWordmark class="home-word" go-color="var(--pale)" fleeks-color="var(--lemon)" label="" />
      </a>
      <nav aria-label="Sections" class="nav">
        <a href="#fleeks" class="nav-link">Fleeks</a>
        <a href="#fleekers" class="nav-link">Fleekers</a>
        <a v-if="events.length" href="/events" class="nav-link">{{ site.events.navLink }}</a>
        <a href="#launch" class="nav-link launch">
          <span class="wide-only">{{ site.launchStatus }}</span>
          <span class="narrow-only">Soon<span class="sr-only"> on Android</span></span>
        </a>
      </nav>
      <span class="page-progress" aria-hidden="true" />
    </div>
    <EventNotice />
  </header>
</template>

<style scoped>
.site-header {
  position: fixed; top: 12px; left: 0; right: 0; z-index: 10;
  max-width: var(--max); margin: 0 auto; padding: 12px var(--gutter) 0; pointer-events: none;
}
.site-header > * { pointer-events: auto; }
.bar {
  /* Frosted look without a live backdrop blur: the header floats over moving content the whole
     way down, and re-blurring it every frame was the biggest cause of dropped frames. */
  background: rgba(11, 17, 7, .86); color: var(--pale); border: 1px solid rgba(243, 248, 220, .18);
  box-shadow: 0 12px 32px rgba(0, 0, 0, .28);
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 8px 8px 8px 22px; border-radius: 999px; font-weight: 600; position: relative;
}
.home {
  display: inline-flex; align-items: center; gap: 9px; min-height: 44px; color: var(--lemon);
  --wm-u: 11px;
}
.home { transition: opacity .3s; }
.home.away { opacity: 0; pointer-events: none; }
.home.away:focus-visible { opacity: 1; }
.nav { display: flex; flex: 1; gap: 4px; font-size: 16px; }
.nav-link.launch { margin-left: auto; }
.bar.clear { background: transparent; border-color: transparent; box-shadow: none; }
.bar { transition: background .3s, border-color .3s; }
@media (prefers-reduced-motion: reduce) { .bar, .home { transition: none; } }
/* Desktop: links left, wordmark centred, launch button right. */
@media (min-width: 720px) {
  .bar { padding-left: 8px; }
  .home { position: absolute; left: 50%; translate: -50% 0; }
}
.nav-link {
  display: inline-flex; align-items: center; min-height: 44px; padding: 0 18px;
  border-radius: 999px; text-decoration: none;
}
.nav-link:hover { background: rgba(243, 248, 220, .14); }
.nav-link.launch { background: var(--lemon); color: var(--bottle); }
.nav-link.launch:hover { background: #E4FA6A; }
.narrow-only { display: none; }
@media (max-width: 899px) {
  .home-word { --wm-u: 9.4px; }
}
@media (max-width: 719px) {
  .site-header { top: 8px; padding-top: 8px; }
  .bar { padding-left: 14px; gap: 8px; }
  .home .home-word { --wm-u: 7.6px; }
  .wide-only { display: none; }
  .narrow-only { display: inline; }
  .nav { gap: 0; }
  .nav-link { font-size: 15px; padding: 0 9px; }
  .nav-link.launch { padding: 0 14px; }
}
</style>
