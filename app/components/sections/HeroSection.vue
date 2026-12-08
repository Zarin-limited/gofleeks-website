<script setup lang="ts">
import { site } from '~/content/site'
import type { DriftBlob } from '~/types/drift'

/** Width of the "Go" in the wordmark, on Anybody's width axis (50–150). The spelling never changes. */
const width = ref(100)
/** Marks the slider as wired up once the page is interactive (used by tests). */
const interactive = ref(false)
onMounted(() => { interactive.value = true })
const letters = 'fleeks'.split('')

/** On narrow screens the wordmark stacks; a wider Go is set a little smaller so it still fits. */
const goStyle = computed(() => ({
  fontStretch: `${width.value}%`,
  '--go-narrow': `${((150 - (width.value - 50) * 0.35) / 390) * 100}vw`,
}))

const blobs: DriftBlob[] = [
  { left: '68%', top: '-6%', size: '420px', color: '#4E8A2E', dx: '-120px', dy: '60px', duration: 17, opacity: .6 },
  { left: '44%', top: '36%', size: '300px', color: '#A9D3F2', dx: '90px', dy: '-70px', duration: 14 },
  { left: '84%', top: '44%', size: '340px', color: '#E2A8DC', dx: '-80px', dy: '-90px', duration: 20 },
  { left: '-2%', top: '56%', size: '280px', color: '#FFFFFF', dx: '140px', dy: '-30px', duration: 18 },
  { left: '28%', top: '-10%', size: '240px', color: '#F3F8DC', dx: '60px', dy: '90px', duration: 23 },
]
</script>

<template>
  <section class="hero" aria-labelledby="wordmark">
    <DriftField :blobs="blobs" />
    <div class="wrap inner">
      <h1 id="wordmark" class="wordmark display" aria-label="Gofleeks">
        <span class="rise go-wrap" aria-hidden="true"><span class="go" :style="goStyle">Go</span></span><span class="rest" aria-hidden="true"><span
          v-for="(ch, i) in letters"
          :key="i"
          class="rise"
          :style="{ animationDelay: `${90 + i * 70}ms` }"
        >{{ ch }}</span></span>
      </h1>
      <div class="grid below">
        <p class="statement display settle">{{ site.hero.statement }}</p>
        <div class="control glass settle" :data-interactive="interactive || undefined">
          <label for="go-width">{{ site.hero.sliderLabel }}</label>
          <input id="go-width" v-model.number="width" type="range" min="50" max="150" step="1" aria-describedby="go-width-help">
          <p id="go-width-help" class="help">Drag to stretch the Go. {{ site.hero.summary }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero { position: relative; padding: clamp(24px, 3vw, 40px) 0 clamp(72px, 9vw, 120px); }
.inner { position: relative; }
.wordmark {
  font-weight: 900; font-size: min(16vw, 232px); line-height: .86; letter-spacing: -0.04em;
  white-space: nowrap; overflow: hidden; padding-bottom: .06em;
}
.go { display: inline-block; transition: font-stretch 120ms linear; }
.rest { font-stretch: 60%; }
.below { margin-top: clamp(24px, 3vw, 40px); align-items: end; }
.statement { grid-column: 1 / span 6; font-weight: 800; font-stretch: 70%; font-size: clamp(40px, 4vw, 56px); line-height: 1; }
.control { grid-column: 8 / span 5; padding: 28px 32px; border-radius: 32px; display: flex; flex-direction: column; gap: 10px; }
.control label { font-weight: 600; }
input[type='range'] { width: 100%; height: 44px; margin: 0; accent-color: var(--bottle); cursor: pointer; }
.help { font-size: 16px; }

@media (max-width: 719px) {
  .wordmark { display: flex; flex-direction: column; line-height: .82; }
  .go { font-size: var(--go-narrow); }
  .rest { font-size: 30vw; font-stretch: 58%; }
  .statement { margin-top: 8px; }
  .control { margin-top: 24px; padding: 22px; border-radius: 26px; }
  .help { font-size: 15px; }
}
</style>
