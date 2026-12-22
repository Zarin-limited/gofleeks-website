<script setup lang="ts">
import { site } from '~/content/site'

const kinds = ['photo', 'audio', 'video', 'photo', 'audio', 'video', 'photo', 'audio'] as const
// left %, top %, size px, blur px, delay s
const tiles = [[4, 12, 130, 6, 0], [17, 58, 210, 2, -3], [2, 76, 90, 10, -5], [31, 16, 70, 3, -2], [64, 8, 96, 5, -6], [85, 60, 210, 1, -1], [90, 14, 120, 9, -4], [69, 78, 110, 4, -7]]
</script>

<template>
  <section class="energy" aria-labelledby="energy-title">
    <span
      v-for="([x, y, size, blur, delay], i) in tiles" :key="i" class="ball" aria-hidden="true"
      :style="{ left: `${x}%`, top: `${y}%`, width: `${size}px`, filter: `blur(${blur}px)`, animationDelay: `${delay}s` }"
    ><TileGlyph :kind="kinds[i]!" /></span>
    <div class="middle" data-reveal>
      <span class="mark" aria-hidden="true"><BrandMark /></span>
      <h2 id="energy-title" class="display">{{ site.energy.heading }}</h2>
      <p>{{ site.energy.body }}</p>
      <a href="#launch">{{ site.waitlist.heading }} <span aria-hidden="true">↗</span></a>
    </div>
  </section>
</template>

<style scoped>
.energy { position: relative; overflow: hidden; display: grid; place-items: center; min-height: 92svh; padding: 120px var(--gutter); background: radial-gradient(circle at 50% 40%, #33501a, #0b1107 72%); color: var(--pale); text-align: center; }
.middle { position: relative; z-index: 1; text-shadow: 0 2px 18px rgba(11, 17, 7, .95); display: grid; justify-items: center; gap: 20px; max-width: 900px; }
.mark { color: var(--lemon); --mark-size: 64px; }
h2 { font-weight: 900; font-stretch: 68%; font-size: clamp(56px, 9vw, 132px); line-height: .88; text-transform: uppercase; text-wrap: balance; }
p { max-width: 30em; }
a { padding-inline: 14px; background: rgba(11, 17, 7, .82); display: inline-flex; align-items: center; gap: 20px; min-height: 48px; border-bottom: 3px solid var(--lemon); color: var(--lemon); font-weight: 700; text-transform: uppercase; text-decoration: none; }
.ball { position: absolute; aspect-ratio: 1; display: grid; place-items: center; border-radius: 30%; background: linear-gradient(145deg, #E6FA7A, #86A51D); color: var(--bottle); box-shadow: 0 30px 60px rgba(0, 0, 0, .35); animation: drift 8s ease-in-out infinite alternate; }
@keyframes drift { from { translate: 0 -22px; rotate: -12deg; } to { translate: 0 26px; rotate: 14deg; } }
@media (min-width: 720px) and (max-width: 1099px) { .ball { opacity: .4; scale: .7; } }
@media (max-width: 719px) { .ball { opacity: .45; scale: .6; } }
@media (prefers-reduced-motion: reduce) { .ball { animation: none; } }
</style>
