<script setup lang="ts">
import { site } from '~/content/site'

/** The frame of the Events pages: a dark page with the wordmark, a way back, and the footer.
    `calm` takes the lemon out of the footer, so the event's own Register button is the only one. */
defineProps<{ back?: { href: string, label: string }, calm?: boolean }>()
</script>

<template>
  <div id="top" class="events-page" :class="{ calm }">
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="wrap top">
      <a href="/" class="home" :aria-label="`${site.name} home`">
        <BrandWordmark go-color="var(--pale)" fleeks-color="var(--lemon)" label="" />
      </a>
      <a :href="back?.href ?? '/'" class="back">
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
.back { display: inline-flex; align-items: center; gap: 8px; min-height: 48px; color: var(--pale); font-weight: 700; text-decoration: none; font-size: 16px; }
.back:hover { color: var(--lemon); }
.main { position: relative; padding-block: clamp(24px, 4vw, 56px) clamp(64px, 8vw, 120px); }
.calm :deep(.footer) { border-top: 1px solid rgba(243, 248, 220, .2); }
.calm :deep(.footer .slogan), .calm :deep(.footer .head) { color: var(--pale); }
.calm :deep(.footer .cta) { background: none; color: var(--pale); border: 1px solid rgba(243, 248, 220, .45); }
</style>
