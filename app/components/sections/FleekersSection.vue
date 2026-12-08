<script setup lang="ts">
import { site } from '~/content/site'
import type { DriftBlob } from '~/types/drift'

const blobs: DriftBlob[] = [
  { left: '56%', top: '6%', size: '460px', color: '#A9D3F2', dx: '-100px', dy: '120px', duration: 16, opacity: .5 },
  { left: '78%', top: '48%', size: '400px', color: '#E2A8DC', dx: '-160px', dy: '-40px', duration: 19, opacity: .5 },
]
const [first, second] = site.fleekersLines
</script>

<template>
  <section id="fleekers" class="fleekers dark wipe" aria-labelledby="fleekers-title">
    <DriftField :blobs="blobs" />
    <div class="wrap grid inner">
      <div class="copy reveal">
        <h2 id="fleekers-title" class="display title">{{ site.fleekers.term }}</h2>
        <p>{{ site.fleekers.body }}</p>
      </div>
      <div class="bubbles display" aria-hidden="true">
        <p class="bubble left glass-dark pop">{{ first }}</p>
        <p class="bubble right pop pop-late">{{ second }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.fleekers { position: relative; overflow: hidden; }
.inner { position: relative; padding-block: var(--section-y); align-items: center; }
.copy { grid-column: 1 / span 5; }
.title { color: var(--lemon); font-weight: 900; font-stretch: 80%; font-size: clamp(64px, 6.7vw, 96px); margin-bottom: 20px; }
.bubbles {
  grid-column: 7 / span 6; display: flex; flex-direction: column; gap: 20px;
  font-weight: 800; font-stretch: 75%; font-size: clamp(28px, 2.8vw, 40px); line-height: 1.05;
}
.bubble { padding: .6em .8em; }
.left { align-self: flex-start; border-radius: 36px 36px 36px 8px; }
.right { align-self: flex-end; background: var(--lemon); color: var(--bottle); border-radius: 36px 36px 8px 36px; }
@media (max-width: 719px) {
  .bubbles { margin-top: 36px; gap: 14px; }
  .left { border-radius: 28px 28px 28px 6px; }
  .right { border-radius: 28px 28px 6px 28px; }
}
</style>
