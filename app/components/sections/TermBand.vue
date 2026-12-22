<script setup lang="ts">
import { site } from '~/content/site'

const terms = [site.name, site.fleeks.term, site.fleekin.term, site.fleekers.term, site.gofleekers.term]
</script>

<template>
  <div class="slant" aria-hidden="true">
    <div class="band">
    <div class="track">
      <span v-for="(term, i) in [...terms, ...terms, ...terms, ...terms]" :key="i">{{ term }} <b>●</b></span>
    </div>
    </div>
  </div>
</template>

<style scoped>
/* Slanted across the join between the hero and the next section, overlapping both. */
.slant { position: relative; z-index: 3; margin-block: -30px; overflow-x: clip; pointer-events: none; }
.band {
  overflow: hidden; background: var(--lemon); color: var(--bottle); padding-block: 14px;
  width: 110%; margin-left: -5%; transform: rotate(-3deg); box-shadow: 0 14px 34px rgba(0, 0, 0, .3);
}
.track { display: flex; width: max-content; animation: run 30s linear infinite; }
span { padding-right: 28px; font: 800 26px / 1 var(--display); font-stretch: 75%; text-transform: uppercase; white-space: nowrap; }
b { margin-left: 24px; font-size: 12px; vertical-align: middle; }
/* Four copies, so moving by half lines up exactly. */
@keyframes run { to { transform: translateX(-50%); } }
@media (prefers-reduced-motion: reduce) { .track { animation: none; } }
</style>
