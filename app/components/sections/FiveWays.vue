<script setup lang="ts">
import { site } from '~/content/site'

const copy = site.ways
const liked = ref(false)
const rail = ref<HTMLElement | null>(null)
const bars = Array.from({ length: 24 }, (_, i) => 24 + ((i * 37) % 70))
// One card along, and back to the start after the last one.
function next() {
  const el = rail.value
  if (!el) return
  const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
  const step = el.querySelector('li')!.offsetWidth + 16
  el.scrollTo({ left: end ? 0 : el.scrollLeft + step, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}
</script>

<template>
  <section id="ways" class="ways" aria-labelledby="ways-title">
    <div class="wrap top" data-reveal>
      <h2 id="ways-title" class="display">{{ copy.heading }}</h2>
      <span class="rule" aria-hidden="true" />
      <button type="button" @click="next">{{ copy.swipe }} <span aria-hidden="true">→</span></button>
    </div>
    <ul ref="rail" class="rail" tabindex="0" :aria-label="copy.heading" data-reveal>
      <li v-for="(k, i) in copy.kinds" :key="k.id" :class="k.id">
        <img :src="k.img" alt="" width="640" height="860" loading="lazy">
        <div class="extra">
          <p v-if="k.id === 'words'" class="quote display">{{ copy.words }}</p>
          <button v-else-if="k.id === 'photo'" type="button" class="like" :aria-pressed="liked" :aria-label="copy.likeLabel" @click="liked = !liked">♥</button>
          <span v-else-if="k.id === 'video'" class="play" aria-hidden="true">▶</span>
          <span v-else-if="k.id === 'voice'" class="wave" aria-hidden="true"><i v-for="(h, n) in bars" :key="n" :style="{ height: `${h}%`, animationDelay: `${n * 45}ms` }" /></span>
          <span v-else class="disc" aria-hidden="true"><b /></span>
        </div>
        <div class="name">
          <h3 class="display">{{ k.label }}</h3>
          <p>{{ k.line }}</p>
        </div>
      </li>
    </ul>
    <p class="wrap concept">{{ copy.concept }}</p>
  </section>
</template>

<style scoped>
.ways { background: #0b1107; color: var(--pale); padding-block: var(--section-y); }
.top { display: flex; align-items: center; flex-wrap: wrap; gap: 16px 24px; }
h2 { font-weight: 900; font-stretch: 70%; font-size: clamp(44px, 6vw, 88px); line-height: .95; text-transform: uppercase; }
.rule { flex: 1; min-width: 40px; height: 1px; background: rgba(243, 248, 220, .25); }
.top button { min-height: 48px; padding: 0 22px; border-radius: 999px; border: 1px solid var(--lemon); background: none; color: var(--lemon); font: 700 16px var(--text); cursor: pointer; }
.rail { display: flex; gap: 16px; overflow-x: auto; scroll-snap-type: x mandatory; margin: 36px 0 12px; padding: 4px var(--gutter) 20px; list-style: none; scroll-padding-inline: var(--gutter); scrollbar-width: thin; }
li { position: relative; flex: 0 0 min(380px, 82%); aspect-ratio: 3 / 4; border-radius: 28px; overflow: hidden; scroll-snap-align: start; isolation: isolate; }
li > img { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; transition: scale .7s var(--ease-out); }
li:hover > img { scale: 1.07; }
li::after { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(180deg, rgba(0, 0, 0, .1) 35%, rgba(8, 13, 6, .92)); }
.extra { position: absolute; left: 20px; right: 20px; top: 20px; display: flex; justify-content: flex-end; }
.name { position: absolute; left: 24px; right: 24px; bottom: 22px; }
h3 { font-weight: 900; font-stretch: 72%; font-size: 52px; line-height: 1; color: var(--lemon); }
.quote { margin-right: auto; padding: 14px 18px; border-radius: 20px 20px 20px 4px; background: var(--lemon); color: var(--bottle); font-weight: 800; font-size: 28px; line-height: 1.05; }
.like, .play { width: 56px; height: 56px; border: 0; border-radius: 50%; display: grid; place-items: center; background: var(--pale); color: var(--bottle); font-size: 22px; }
.like { cursor: pointer; }
.like[aria-pressed='true'] { background: #ff4d5e; color: #fff; animation: pop .45s var(--ease-out); }
@keyframes pop { 50% { scale: 1.35; } }
.play { animation: ring 1.8s ease-out infinite; }
@keyframes ring { from { box-shadow: 0 0 0 0 rgba(243, 248, 220, .7); } to { box-shadow: 0 0 0 22px rgba(243, 248, 220, 0); } }
.wave { width: 100%; height: 64px; display: flex; align-items: center; gap: 3px; padding: 0 16px; border-radius: 999px; background: rgba(11, 17, 7, .7); }
.wave i { flex: 1; border-radius: 4px; background: var(--lemon); animation: pulse .9s ease-in-out infinite alternate; }
@keyframes pulse { to { scale: 1 .3; } }
.disc { width: 92px; aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; background: repeating-radial-gradient(circle, #0b0d09 0 5px, #2b3322 6px 7px); animation: spin 4s linear infinite; }
.disc b { width: 38%; aspect-ratio: 1; border-radius: 50%; background: conic-gradient(var(--lemon), var(--sky), var(--orchid), var(--lemon)); }
@keyframes spin { to { rotate: 360deg; } }
.concept { font-size: 13px; opacity: .7; }
@media (prefers-reduced-motion: reduce) { .like, .play, .wave i, .disc { animation: none; } li > img { transition: none; } }
</style>
