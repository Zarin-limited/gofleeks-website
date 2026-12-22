<script setup lang="ts">
import { site } from '~/content/site'

const copy = site.banner
</script>

<template>
  <section class="banner" aria-labelledby="banner-title">
    <div class="picture" aria-hidden="true" />
    <p class="tag">{{ copy.tag }}</p>
    <h2 id="banner-title" class="display" data-reveal><span>{{ copy.title[0] }}</span> <span>{{ copy.title[1] }}</span></h2>
    <ul>
      <li v-for="([n, label], i) in copy.stats" :key="label" data-reveal :style="{ '--i': i }"><strong class="display">{{ n }}</strong> {{ label }}</li>
    </ul>
    <div class="foot">
      <p class="display">{{ copy.foot }}</p>
      <a href="#launch">{{ site.waitlist.heading }} <span aria-hidden="true">↗</span></a>
    </div>
  </section>
</template>

<style scoped>
.banner { position: relative; isolation: isolate; overflow: hidden; min-height: max(620px, 90svh); display: flex; flex-direction: column; align-items: center; gap: 24px; padding: 96px var(--gutter) 40px; background: #10180a; color: var(--pale); text-align: center; }
/* The site's own courtyard photo. */
.picture { position: absolute; inset: 0; z-index: -2; background: url('/photos/courtyard-wide.webp') 50% 100% / cover no-repeat; }
.banner::after { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(180deg, rgba(10, 18, 30, .92), rgba(10, 18, 30, .5) 55%, rgba(8, 13, 6, .9)); }
.tag { align-self: flex-start; padding: 8px 16px; border: 1px solid rgba(243, 248, 220, .5); border-radius: 999px; font-weight: 600; font-size: 15px; }
h2 { font-weight: 900; font-stretch: 70%; font-size: clamp(56px, 9vw, 140px); line-height: .9; }
h2 span { display: block; }
h2 span:first-child { color: var(--lemon); }
ul { width: 100%; max-width: var(--max); margin: auto 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
li { padding: 18px 12px; border-radius: 22px; background: rgba(11, 17, 7, .72); font-weight: 600; font-size: 15px; }
strong { display: block; color: var(--lemon); font-weight: 900; font-size: clamp(40px, 5vw, 68px); line-height: 1; }
.foot { width: 100%; max-width: var(--max); display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; }
.foot p { font-weight: 800; font-size: 32px; text-transform: uppercase; }
.foot a { display: inline-flex; align-items: center; gap: 20px; min-height: 48px; border-bottom: 3px solid var(--lemon); color: var(--lemon); font-weight: 700; text-transform: uppercase; text-decoration: none; }
@media (max-width: 719px) { ul { grid-template-columns: 1fr 1fr; }  }
/* Upright and squarish screens would crop the people off the wide shot. */
@media (max-aspect-ratio: 13 / 10) { .picture { background-image: url('/photos/courtyard-tall.webp'); } }
</style>
