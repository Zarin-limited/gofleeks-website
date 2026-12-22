<script setup lang="ts">
import { site } from '~/content/site'

const copy = site.audience
const at = ref(0)
const COUNT = 36
/** How many of the dots can see the post, for each choice. */
const reach = computed(() => copy.options[at.value]!.reach)
// Spread the dots on a sunflower spiral around the post.
const dots = Array.from({ length: COUNT }, (_, i) => {
  const r = 20 + 29 * Math.sqrt((i + .5) / COUNT)
  const a = i * 2.39996
  return { left: `${(50 + r * Math.cos(a)).toFixed(2)}%`, top: `${(50 + r * Math.sin(a)).toFixed(2)}%`, delay: `${i * 12}ms` }
})
</script>

<template>
  <section id="audience" class="audience dark" aria-labelledby="audience-title">
    <div class="wrap">
      <div class="head" data-reveal>
        <h2 id="audience-title" class="display title">{{ copy.heading }}</h2>
        <div class="orbit" aria-hidden="true">
          <span v-for="(d, i) in dots" :key="i" class="dot" :class="{ on: i < reach }" :style="{ left: d.left, top: d.top, transitionDelay: d.delay }" />
          <span class="me"><BrandMark /></span>
        </div>
      </div>
      <div class="options" role="group" :aria-label="copy.heading">
        <button v-for="(o, i) in copy.options" :key="o.label" type="button" :aria-pressed="at === i" data-reveal :style="{ '--i': i }" @click="at = i">
          <strong class="display">{{ o.label }}</strong>
          <span>{{ o.line }}</span>
          <em aria-hidden="true">↗</em>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.audience { padding-block: var(--section-y); }
.head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 32px; }
.title { max-width: 6.5em; color: var(--lemon); font-weight: 900; font-stretch: 70%; font-size: clamp(56px, 8vw, 128px); line-height: .9; }
.options { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 48px; }
.options button {
  display: flex; flex-direction: column; gap: 10px; min-height: 250px; padding: 24px; text-align: left; border-radius: 26px; cursor: pointer; font: inherit;
  border: 1px solid rgba(243, 248, 220, .2); background: rgba(243, 248, 220, .05); color: var(--pale);
}
.options button:hover { border-color: var(--lemon); }
.options button[aria-pressed='true'] { background: var(--lemon); color: var(--bottle); }
.options strong { font-weight: 800; font-stretch: 75%; font-size: 38px; line-height: 1; }
.options em { margin-top: auto; align-self: flex-end; font-style: normal; font-size: 28px; }
.orbit { position: relative; width: min(340px, 80vw); aspect-ratio: 1; margin-inline: auto; }
.dot {
  position: absolute; width: 6.5%; aspect-ratio: 1; margin: -3.25%; border-radius: 50%;
  background: rgba(243, 248, 220, .14); transform: scale(.6); transition: background .3s, transform .45s var(--ease-out);
}
.dot.on { background: var(--lemon); transform: scale(1); }
.dot.on:nth-child(3n) { background: var(--sky); }
.dot.on:nth-child(5n) { background: var(--orchid); }
.me { position: absolute; inset: 37%; border-radius: 30%; display: grid; place-items: center; background: var(--pale); color: var(--bottle); --mark-size: 56%; }
@media (max-width: 899px) { .options { grid-template-columns: 1fr 1fr; } }
@media (max-width: 539px) { .options { grid-template-columns: 1fr; } .options button { min-height: 130px; } }
@media (prefers-reduced-motion: reduce) { .dot { transition: none; } }
</style>
