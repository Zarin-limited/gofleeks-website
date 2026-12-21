<script setup lang="ts">
import { site } from '~/content/site'
import type { DriftBlob } from '~/types/drift'

/** How wide the "GO" is drawn, 50–150 (%). Only GO stretches; the spelling never changes. */
const width = ref(100)
const stretch = computed(() => width.value / 100)
const interactive = ref(false)
onMounted(() => { interactive.value = true })

const blobs: DriftBlob[] = [
  { left: '70%', top: '-8%', size: '460px', color: '#4E8A2E', dx: '-120px', dy: '60px', duration: 17, opacity: .55 },
  { left: '40%', top: '40%', size: '340px', color: '#A9D3F2', dx: '90px', dy: '-70px', duration: 14 },
  { left: '84%', top: '50%', size: '360px', color: '#E2A8DC', dx: '-80px', dy: '-90px', duration: 20 },
  { left: '-4%', top: '50%', size: '320px', color: '#FFFFFF', dx: '140px', dy: '-30px', duration: 18 },
]
</script>

<template>
  <section id="top" class="scene hero" data-scene aria-labelledby="wordmark" style="--len: 200vh">
    <div class="stage">
      <DriftField :blobs="blobs" />

      <!-- Decorative photo over the lemon ground: the wide courtyard from 720px, the upright crop on phones.
           A CSS background per breakpoint, so each screen downloads only its own file; lemon and the drift
           field stay as the fallback. -->
      <div class="hero-photo" aria-hidden="true" />

      <div class="mark-wrap moving">
        <!-- The lockup forms the way the app's splash does: the mark arrives in the middle, steps
             aside, and the wordmark joins it. -->
        <h1 id="wordmark" class="lockup" aria-label="Gofleeks">
          <BrandMark class="lock-mark" />
          <BrandWordmark class="lock-word wide" :stretch="stretch" go-color="var(--bottle)" fleeks-color="var(--leaf)" label="" />
          <BrandWordmark class="lock-word narrow" layout="stack" :stretch="stretch" go-color="var(--bottle)" fleeks-color="var(--leaf)" label="" />
        </h1>
        <p class="descriptor settle">{{ site.hero.descriptor }}</p>
        <div class="control glass settle" :data-interactive="interactive || undefined" data-inert-after="0.15">
          <label for="go-width">{{ site.hero.sliderLabel }}</label>
          <input id="go-width" v-model.number="width" type="range" min="50" max="150" step="1" aria-describedby="go-width-help">
          <p id="go-width-help" class="help">Drag to stretch the GO. Then scroll.</p>
        </div>
      </div>

      <div class="reveal-row">
        <p class="statement display moving">{{ site.hero.statement }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  /* h: wordmark recedes; k: statement arrives */
  --h: clamp(0, calc(var(--p) / .45), 1);
  --k: clamp(0, calc((var(--p) - .25) / .45), 1);
}
/* The photo fades back as the statement arrives, so the statement stays readable.
   Phones: the upright crop, full width, anchored to the bottom so both faces stay whole. It covers at
   most 62% of the screen; on short screens the wall above the heads is cropped, never the people. The
   wall fades into the lemon so the wordmark sits on colour. 1x screens get the 800px file (41 KB),
   2x and up the 1122px one (73 KB). */
.hero-photo {
  position: absolute; left: 0; right: 0; bottom: 0; pointer-events: none;
  height: min(calc(100vw * 1402 / 1122), 62%);
  background: url('/images/hero/02-gofleeks-web-hero-mobile-courtyard-1122.webp') 50% 100% / cover no-repeat;
  background-image: image-set(url('/images/hero/02-gofleeks-web-hero-mobile-courtyard-800.webp') 1x, url('/images/hero/02-gofleeks-web-hero-mobile-courtyard-1122.webp') 2x);
  -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 45%);
  mask-image: linear-gradient(to bottom, transparent 0, #000 45%);
}
.scenes-on .hero-photo { opacity: calc(1 - var(--k) * .6); }
/* 720px and up: the wide courtyard, full width, anchored to the bottom, so the faces at both sides stay
   in view; the top fades into the lemon so the wordmark, descriptor and slider sit on the colour ground. */
@media (min-width: 720px) {
  .hero-photo {
    height: min(calc(100vw * 724 / 2172), 52%);
    background: url('/images/hero/01-gofleeks-web-hero-desktop-courtyard.webp') 50% 60% / cover no-repeat;
    -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 40%);
    mask-image: linear-gradient(to bottom, transparent 0, #000 40%);
  }
}
.mark-wrap {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: clamp(20px, 3vh, 36px); padding: max(96px, calc(var(--header-h, 0px) + 24px)) var(--gutter) 40px;
  transition: padding-top .3s var(--ease-out);
  transform: translateY(calc(var(--h) * -30vh)) scale(calc(1 - var(--h) * .5));
  transform-origin: 50% 40%; opacity: calc(1 - var(--h) * 1.15);
}
.lockup {
  /* --wm-u: length of 100 units of the logo drawing; the wordmark is 9.92 units long. */
  --wm-u: min(5.4vw, 80px);
  --mark-size: calc(var(--wm-u) * 2.3);
  --gap: calc(var(--wm-u) * .45);
  display: flex; align-items: center; gap: var(--gap); margin: 0; color: var(--bottle);
}
.lock-word.narrow { display: none; }
/* Like the app's splash: the mark lands centred and large, then steps aside for the wordmark. */
.lock-mark { animation: mark-step 1500ms var(--ease-out) both; }
@keyframes mark-step {
  0% { opacity: 0; transform: translateX(calc((var(--wm-u) * 9.92 + var(--gap)) / 2)) scale(.6); }
  30% { opacity: 1; transform: translateX(calc((var(--wm-u) * 9.92 + var(--gap)) / 2)) scale(1.25); }
  100% { opacity: 1; transform: none; }
}
.lock-word :deep(.word) { animation: word-join 900ms var(--ease-out) both; animation-delay: 620ms; }
.lock-word :deep(.word.fleeks) { animation-delay: 760ms; }
@keyframes word-join { from { opacity: 0; transform: translateX(18px); filter: blur(10px); } }
.descriptor { font-weight: 600; font-size: clamp(17px, 1.4vw, 22px); text-align: center; animation-delay: 900ms; }
.control {
  width: min(460px, 100%); padding: 22px 26px; border-radius: 28px; display: flex; flex-direction: column; gap: 6px;
  opacity: calc(1 - var(--h) * 2.2);
}
.control label { font-weight: 600; }
input[type='range'] { width: 100%; height: 44px; margin: 0; accent-color: var(--bottle); cursor: pointer; }
.help { font-size: 15px; }

.reveal-row {
  position: absolute; inset: 0; display: grid; place-items: center; padding: 96px var(--gutter) 40px; pointer-events: none;
}
.statement {
  max-width: 11em; text-align: center; font-weight: 800; font-stretch: 70%;
  font-size: clamp(44px, 8vw, 132px); line-height: .95;
  opacity: var(--k); transform: translateY(calc((1 - var(--k)) * 18vh)) scale(calc(.7 + var(--k) * .3));
}

/* No JS or reduced motion: everything laid out in reading order, nothing pinned. */
:root:not(.scenes-on) .mark-wrap,
:root:not(.scenes-on) .reveal-row { position: relative; inset: auto; top: auto; transform: none; }
:root:not(.scenes-on) .mark-wrap { padding-top: 120px; }
:root:not(.scenes-on) .reveal-row { padding-block: 40px 96px; }
:root:not(.scenes-on) .mark-wrap { opacity: 1; }
:root:not(.scenes-on) .control { opacity: 1; }

@media (max-width: 719px) {
  /* Copy at the top, people at the bottom: the photo leaves its upper wall for the copy. */
  .mark-wrap { justify-content: flex-start; gap: 18px; padding-top: max(84px, calc(var(--header-h, 0px) + 16px)); transform: translateY(calc(var(--h) * -30vh)) scale(calc(1 - var(--h) * .55)); }
  .lockup { --wm-u: min(13.6vw, 96px); --mark-size: calc(var(--wm-u) * 1.15); flex-direction: column; gap: 10px; }
  .lock-word.wide { display: none; }
  .lock-word.narrow { display: inline-flex; }
  .lock-mark { animation-name: mark-drop; }
  @keyframes mark-drop {
    0% { opacity: 0; transform: translateY(14vh) scale(.6); }
    30% { opacity: 1; transform: translateY(14vh) scale(1.6); }
    100% { opacity: 1; transform: none; }
  }
  .descriptor { font-size: 16px; }
  .statement { font-size: 13vw; }
}
@media (prefers-reduced-motion: reduce) {
  .lock-mark, .lock-word :deep(.word) { animation: none; }
}
</style>
