<script setup lang="ts">
import { site } from '~/content/site'
</script>

<template>
  <section id="gofleekers" class="gofleekers" aria-labelledby="gofleekers-title">
    <h2 id="gofleekers-title" class="display giant slide-in">{{ site.gofleekers.term }}</h2>
    <div class="wrap">
      <p class="note glass reveal">{{ site.gofleekers.body }}</p>
    </div>
  </section>
</template>

<style scoped>
.gofleekers { position: relative; overflow: hidden; padding: var(--section-y) 0 clamp(64px, 8vw, 120px); }
.giant {
  padding-left: var(--gutter); white-space: nowrap;
  font-weight: 900; font-stretch: 62%; font-size: min(18vw, 260px); line-height: .82; letter-spacing: -0.03em;
}
.note {
  margin: clamp(32px, 3.5vw, 48px) 0 0 auto; max-width: 30em;
  padding: clamp(24px, 2.4vw, 32px) clamp(24px, 2.6vw, 36px); border-radius: 32px;
  font-size: clamp(17px, 1.2vw + 5px, 22px);
}
@media (max-width: 719px) {
  .giant { font-size: 19vw; font-stretch: 55%; }
  .note { border-radius: 26px; }
}
</style>
