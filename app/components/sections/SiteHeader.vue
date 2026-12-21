<script setup lang="ts">
import { site } from '~/content/site'

// The bar floats over the page and takes no room of its own, so the hero fills the first screen.
// Its height (taller while the event ticket shows) goes into --header-h, so content can keep clear of it.
const header = ref<HTMLElement | null>(null)
let resize: ResizeObserver | null = null
onMounted(() => {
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
    <div class="bar">
      <a href="#top" class="home" :aria-label="`${site.name}, back to the top`">
        <BrandMark />
        <BrandWordmark class="home-word" go-color="var(--bottle)" fleeks-color="var(--leaf)" label="" />
      </a>
      <nav aria-label="Sections" class="nav">
        <a href="#fleeks" class="nav-link">Fleeks</a>
        <a href="#fleekers" class="nav-link">Fleekers</a>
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
  background: rgba(238, 249, 170, .94); border: 1px solid rgba(255, 255, 255, .7);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .8), 0 12px 32px rgba(22, 33, 11, .16);
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 8px 8px 8px 22px; border-radius: 999px; font-weight: 600; position: relative;
}
.home {
  display: inline-flex; align-items: center; gap: 9px; min-height: 44px; color: var(--bottle);
  --mark-size: 28px; --wm-u: 9.6px;
}
.nav { display: flex; gap: 4px; font-size: 16px; }
.nav-link {
  display: inline-flex; align-items: center; min-height: 44px; padding: 0 18px;
  border-radius: 999px; text-decoration: none;
}
.nav-link:hover { background: rgba(255, 255, 255, .35); }
.nav-link.launch { background: var(--bottle); color: var(--lemon); }
.nav-link.launch:hover { background: #24321A; }
.narrow-only { display: none; }
@media (max-width: 899px) {
  .home-word { --wm-u: 8.4px; }
}
@media (max-width: 719px) {
  .site-header { top: 8px; padding-top: 8px; }
  .bar { padding-left: 14px; gap: 8px; }
  /* The hero shows the full wordmark; the bar keeps the mark so the section links fit. */
  .home .home-word { display: none; }
  .wide-only { display: none; }
  .narrow-only { display: inline; }
  .nav { gap: 0; }
  .nav-link { font-size: 15px; padding: 0 9px; }
  .nav-link.launch { padding: 0 14px; }
}
</style>
