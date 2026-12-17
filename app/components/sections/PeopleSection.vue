<script setup lang="ts">
import { site } from '~/content/site'

const [first, second] = site.people.photos
</script>

<template>
  <section class="people" aria-labelledby="people-title">
    <div class="wrap collage">
      <figure class="shot main reveal">
        <img :src="first.src" :alt="first.alt" width="1464" height="823" loading="lazy" decoding="async">
        <figcaption class="sr-only">Photo: {{ first.credit }}</figcaption>
        <h2 id="people-title" class="display statement">{{ site.hero.statement }}</h2>
        <p class="card glass one pop" aria-hidden="true">{{ site.fleekers.bubbles[0] }}</p>
        <p class="card glass two pop pop-late" aria-hidden="true">{{ site.fleekers.bubbles[1] }}</p>
      </figure>
      <figure class="shot side reveal">
        <img :src="second.src" :alt="second.alt" width="1464" height="823" loading="lazy" decoding="async">
        <figcaption class="sr-only">Photo: {{ second.credit }}</figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped>
.people { padding-block: clamp(64px, 8vw, 120px); }
.collage { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: 24px; align-items: end; }
.shot { position: relative; margin: 0; border-radius: 32px; overflow: hidden; isolation: isolate; }
.shot img { display: block; width: 100%; height: 100%; object-fit: cover; }
/* Light lemon tint so the photos sit in the brand, then a dark fade for the white headline. */
.shot::before {
  content: ''; position: absolute; inset: 0; z-index: 1; pointer-events: none;
  background: var(--lemon); mix-blend-mode: soft-light; opacity: .55;
}
.main::after {
  content: ''; position: absolute; inset: 0; z-index: 1; pointer-events: none;
  background: linear-gradient(to top, rgba(22, 33, 11, .78) 0%, rgba(22, 33, 11, .25) 45%, rgba(22, 33, 11, 0) 70%);
}
.main { grid-column: 1 / span 8; aspect-ratio: 16 / 10; }
.side { grid-column: 9 / span 4; aspect-ratio: 4 / 5; }
.side img { object-position: 45% 50%; }
.statement {
  position: absolute; z-index: 2; left: clamp(20px, 3vw, 40px); right: clamp(20px, 3vw, 40px); bottom: clamp(20px, 3vw, 36px);
  color: var(--pale, #F3F8DC); font-weight: 900; font-stretch: 70%; font-size: clamp(34px, 5vw, 76px); line-height: .9;
  max-width: 9em;
}
.card {
  position: absolute; z-index: 2; margin: 0; padding: 12px 18px; border-radius: 20px;
  font-weight: 600; font-size: clamp(15px, 1.1vw, 18px); color: var(--bottle);
}
.one { top: 8%; right: 6%; }
.two { top: 26%; right: 16%; }
@media (max-width: 719px) {
  .main, .side { grid-column: 1 / -1; }
  .main { aspect-ratio: 4 / 5; }
  .main img { object-position: 55% 50%; }
  .side { margin-top: 16px; aspect-ratio: 16 / 11; }
  .one { top: 5%; right: 5%; }
  .two { top: 16%; right: 12%; }
}
</style>
