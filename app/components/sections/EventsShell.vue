<script setup lang="ts">
import { site } from '~/content/site'
import type { DriftBlob } from '~/types/drift'

/** The frame of the Events pages: a dark page with the wordmark, a way back, and the footer.
    `plain` leaves out the drifting light and quiets the way back, so the page has one lemon button. */
defineProps<{ back?: { href: string, label: string }, plain?: boolean }>()

const blobs: DriftBlob[] = [
  { left: '-12%', top: '-10%', size: '620px', color: '#4E8A2E', dx: '160px', dy: '80px', duration: 19, opacity: .4 },
  { left: '72%', top: '30%', size: '520px', color: '#D6F23A', dx: '-140px', dy: '-60px', duration: 16, opacity: .12 },
]
</script>

<template>
  <div id="top" class="events-page">
    <a class="skip-link" href="#main">Skip to content</a>
    <DriftField v-if="!plain" :blobs="blobs" />
    <header class="wrap top">
      <a href="/" class="home" :aria-label="`${site.name} home`">
        <BrandWordmark go-color="var(--pale)" fleeks-color="var(--lemon)" label="" />
      </a>
      <a :href="back?.href ?? '/'" class="back" :class="{ quiet: plain }">
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M13 8H4M7.5 4 3.5 8l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
        {{ back?.label ?? site.events.backHome }}
      </a>
    </header>
    <main id="main" class="wrap main">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.events-page { position: relative; min-height: 100svh; background: #0b1107; color: var(--pale); isolation: isolate; overflow-x: clip; }
.top { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-block: 20px; }
.home { display: inline-flex; align-items: center; min-height: 44px; --wm-u: 11px; }
.back {
  display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 20px; border-radius: 999px;
  background: var(--lemon); color: var(--bottle); font-weight: 700; text-decoration: none; font-size: 16px;
}
.back.quiet { padding: 0; background: none; color: var(--pale); }
.back.quiet:hover { color: var(--lemon); }
.main { position: relative; padding-block: clamp(24px, 4vw, 56px) clamp(64px, 8vw, 120px); }
</style>
