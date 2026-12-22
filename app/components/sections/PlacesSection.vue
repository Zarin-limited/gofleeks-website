<script setup lang="ts">
import { site } from '~/content/site'

const copy = site.places
const at = ref(0)
</script>

<template>
  <section class="places" aria-labelledby="places-title">
    <div class="photos">
      <img v-for="(s, i) in copy.shots" :key="s.src" :src="s.src" :alt="at === i ? s.alt : ''" :class="{ on: at === i }" width="1440" height="900" loading="lazy">
    </div>
    <p class="tag">{{ copy.tag }}</p>
    <p class="now display" aria-live="polite">{{ copy.shots[at]!.label }}</p>
    <h2 id="places-title" class="display spread" data-reveal>
      <span v-for="(w, i) in copy.words" :key="w" :style="{ '--i': i }">{{ w }}</span>
    </h2>
    <div class="foot">
      <a href="#launch">{{ site.waitlist.heading }} <span aria-hidden="true">↗</span></a>
      <div class="thumbs" role="group" :aria-label="copy.tag">
        <button v-for="(s, i) in copy.shots" :key="s.src" type="button" :aria-pressed="at === i" :aria-label="s.label" @click="at = i">
          <img :src="s.src" alt="" width="1440" height="900" loading="lazy">
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.places { position: relative; isolation: isolate; overflow: hidden; min-height: max(560px, 92svh); display: flex; flex-direction: column; justify-content: space-between; gap: 24px; padding: 110px var(--gutter) 40px; color: var(--pale); background: #0b1107; text-align: center; }
.photos { position: absolute; inset: 0; z-index: -2; }
.photos img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; scale: 1.12; transition: opacity .7s, scale 6s linear; }
.photos img.on { opacity: 1; scale: 1; }
.places::after { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(180deg, rgba(8, 13, 6, .75), rgba(8, 13, 6, .3) 45%, rgba(8, 13, 6, .88)); }
.tag { align-self: flex-start; padding: 8px 16px; border: 1px solid rgba(243, 248, 220, .5); border-radius: 999px; font-weight: 600; font-size: 15px; }
.tag::after { content: ''; display: inline-block; width: 9px; height: 9px; margin-left: 10px; border-radius: 50%; background: var(--lemon); }
.now { position: absolute; top: 112px; left: 0; right: 0; font-weight: 800; font-size: 30px; text-transform: uppercase; pointer-events: none; }
.spread { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 20px; margin: auto 0; color: var(--lemon); font-weight: 900; font-stretch: 68%; font-size: clamp(56px, 10vw, 168px); line-height: .9; }
.foot { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 20px; }
.foot a { display: inline-flex; align-items: center; gap: 20px; min-height: 48px; border-bottom: 3px solid var(--lemon); color: var(--lemon); font-weight: 700; text-transform: uppercase; text-decoration: none; }
.thumbs { display: flex; gap: 10px; }
.thumbs button { width: clamp(64px, 9vw, 130px); aspect-ratio: 8 / 5; padding: 0; overflow: hidden; border: 2px solid transparent; border-radius: 14px; background: none; cursor: pointer; opacity: .65; transition: opacity .2s, translate .25s var(--ease-out); }
.thumbs button:hover { translate: 0 -4px; opacity: 1; }
.thumbs button[aria-pressed='true'] { border-color: var(--lemon); opacity: 1; }
.thumbs img { width: 100%; height: 100%; object-fit: cover; }
@media (max-width: 719px) { .now { top: 172px; } .spread { flex-direction: column; margin-block: auto; } }
@media (prefers-reduced-motion: reduce) { .photos img, .thumbs button { transition: none; scale: 1; } }
</style>
