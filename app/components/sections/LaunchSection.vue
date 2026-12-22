<script setup lang="ts">
import { site } from '~/content/site'
import type { DriftBlob } from '~/types/drift'

const blobs: DriftBlob[] = [
  { left: '30%', top: '10%', size: '640px', color: '#D6F23A', dx: '200px', dy: '-40px', duration: 18, opacity: .3 },
]
</script>

<template>
  <section id="launch" class="launch dark wipe" aria-labelledby="launch-title">
    <DriftField :blobs="blobs" />
    <span class="chip a" aria-hidden="true"><TileGlyph kind="photo" /></span>
    <span class="chip b" aria-hidden="true"><TileGlyph kind="audio" /></span>
    <div class="wrap grid inner">
      <h2 id="launch-title" class="display title reveal">{{ site.launch.heading }}</h2>
      <div class="side">
        <p class="note glass-dark reveal">{{ site.launch.body }}</p>
        <WaitlistForm />
      </div>
    </div>
  </section>
</template>

<style scoped>
.launch { position: relative; overflow: hidden; }
.chip { position: absolute; display: grid; place-items: center; aspect-ratio: 1; border-radius: 28%; background: linear-gradient(145deg, #E6FA7A, #86A51D); color: var(--bottle); pointer-events: none; animation: hover-by 7s ease-in-out infinite alternate; }
.chip.a { width: 150px; right: -40px; top: 8%; filter: blur(8px); }
.chip.b { width: 90px; left: 46%; bottom: 6%; filter: blur(3px); animation-delay: -3s; }
@keyframes hover-by { from { translate: 0 -18px; rotate: -14deg; } to { translate: 0 22px; rotate: 12deg; } }
@media (prefers-reduced-motion: reduce) { .chip { animation: none; } }
.inner { position: relative; padding-block: clamp(88px, 10vw, 150px); align-items: end; }
.title { grid-column: 1 / span 7; color: var(--lemon); font-weight: 900; font-stretch: 70%; font-size: clamp(64px, 9vw, 128px); line-height: .88; }
.side { grid-column: 8 / span 5; display: grid; gap: 16px; }
.note { padding: 30px 32px; border-radius: 28px; }
@media (max-width: 719px) {
  .side { grid-column: 1 / -1; margin-top: 28px; }
  .note { padding: 22px; border-radius: 24px; }
}
</style>
