<script setup lang="ts">
import { site } from '~/content/site'
import type { DriftBlob } from '~/types/drift'

/** Width of the "Go" on Anybody's width axis (50–150). The spelling never changes. */
const width = ref(100)
const interactive = ref(false)
onMounted(() => { interactive.value = true })
const letters = 'fleeks'.split('')
const goStyle = computed(() => ({
  fontStretch: `${width.value}%`,
  '--go-narrow': `${((150 - (width.value - 50) * 0.35) / 390) * 100}vw`,
}))

const blobs: DriftBlob[] = [
  { left: '70%', top: '-8%', size: '460px', color: '#4E8A2E', dx: '-120px', dy: '60px', duration: 17, opacity: .55 },
  { left: '40%', top: '40%', size: '340px', color: '#A9D3F2', dx: '90px', dy: '-70px', duration: 14 },
  { left: '84%', top: '50%', size: '360px', color: '#E2A8DC', dx: '-80px', dy: '-90px', duration: 20 },
  { left: '-4%', top: '50%', size: '320px', color: '#FFFFFF', dx: '140px', dy: '-30px', duration: 18 },
]
</script>

<template>
  <section id="top" class="scene hero" data-scene aria-labelledby="wordmark" style="--len: 230vh">
    <div class="stage">
      <DriftField :blobs="blobs" />

      <div class="mark-wrap moving">
        <h1 id="wordmark" class="wordmark display" aria-label="Gofleeks">
          <span class="rise" aria-hidden="true"><span class="go" :style="goStyle">Go</span></span><span class="rest" aria-hidden="true"><span
            v-for="(ch, i) in letters"
            :key="i"
            class="rise"
            :style="{ animationDelay: `${90 + i * 70}ms` }"
          >{{ ch }}</span></span>
        </h1>
        <div class="control glass settle" :data-interactive="interactive || undefined" data-inert-after="0.15">
          <label for="go-width">{{ site.hero.sliderLabel }}</label>
          <input id="go-width" v-model.number="width" type="range" min="50" max="150" step="1" aria-describedby="go-width-help">
          <p id="go-width-help" class="help">Drag to stretch the Go. Then scroll.</p>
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
.mark-wrap {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: clamp(20px, 3vh, 36px); padding: 96px var(--gutter) 40px;
  transform: translateY(calc(var(--h) * -30vh)) scale(calc(1 - var(--h) * .5));
  transform-origin: 50% 40%; opacity: calc(1 - var(--h) * 1.15);
}
.wordmark {
  font-weight: 900; font-size: min(17vw, 250px); line-height: .86; letter-spacing: -0.04em;
  white-space: nowrap; text-align: center;
  /* The clip hides letters while they rise in. Its padding gives the tall f hook, the s and the
     tight letter-spacing room, and the negative margin keeps the layout where it was. */
  overflow: hidden; padding: .14em .1em .06em; margin: -.14em -.1em 0;
}
.go { display: inline-block; transition: font-stretch 120ms linear; }
.rest { font-stretch: 60%; }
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
  .mark-wrap { justify-content: center; padding-top: 88px; transform: translateY(calc(var(--h) * -30vh)) scale(calc(1 - var(--h) * .55)); }
  .wordmark { display: flex; flex-direction: column; line-height: .82; }
  .go { font-size: var(--go-narrow); }
  .rest { font-size: 30vw; font-stretch: 58%; }
  .statement { font-size: 13vw; }
}
</style>
