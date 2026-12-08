<script setup lang="ts">
import { site } from '~/content/site'

/** A decorative crowd of the word Fleeks in different widths and weights: many posts, many voices. */
const crowd = Array.from({ length: 14 }, (_, i) => ({
  stretch: [50, 130, 75, 150, 60, 100][i % 6],
  weight: [900, 500, 700, 300, 800, 600][(i * 5) % 6],
  outline: i % 4 === 1,
}))
</script>

<template>
  <section id="fleeks" class="fleeks" aria-labelledby="fleeks-title">
    <div class="wrap grid pair">
      <div class="card glass reveal">
        <h2 id="fleeks-title" class="display title">{{ site.fleeks.term }}</h2>
        <p>{{ site.fleeks.body }}</p>
      </div>
      <div class="side reveal">
        <h2 class="display title wide">{{ site.fleekin.term }}</h2>
        <p>{{ site.fleekin.body }}</p>
      </div>
    </div>
    <p class="crowd display scrub" aria-hidden="true">
      <span
        v-for="(c, i) in crowd"
        :key="i"
        :class="{ outline: c.outline }"
        :style="{ fontStretch: `${c.stretch}%`, fontWeight: c.weight }"
      >Fleeks </span>
    </p>
  </section>
</template>

<style scoped>
.fleeks { position: relative; overflow: hidden; padding-block: var(--section-y); }
.pair { align-items: center; }
.card { grid-column: 1 / span 5; padding: clamp(28px, 3vw, 44px); border-radius: 36px; }
.side { grid-column: 7 / span 6; max-width: 34em; }
.title { font-weight: 900; font-stretch: 55%; font-size: clamp(64px, 6.7vw, 96px); margin-bottom: 20px; }
.title.wide { font-stretch: 120%; font-size: clamp(54px, 6.7vw, 96px); }
.crowd {
  margin-top: clamp(56px, 7vw, 96px); padding-left: var(--gutter); white-space: nowrap;
  font-size: clamp(56px, 6vw, 88px); line-height: 1; letter-spacing: -0.02em;
}
.outline { color: transparent; -webkit-text-stroke: 2px var(--bottle); }
@media (max-width: 719px) {
  .side { margin-top: 40px; }
  .title.wide { font-stretch: 110%; font-size: 15vw; }
  .outline { -webkit-text-stroke-width: 1.5px; }
}
</style>
