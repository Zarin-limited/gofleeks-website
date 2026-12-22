<script setup lang="ts">
import { site } from '~/content/site'
import type { DriftBlob } from '~/types/drift'

const [first, second] = site.fleekers.bubbles
const shot = site.screens.fleekers
const blobs: DriftBlob[] = [
  { left: '56%', top: '6%', size: '480px', color: '#A9D3F2', dx: '-100px', dy: '120px', duration: 16, opacity: .45 },
  { left: '76%', top: '50%', size: '420px', color: '#E2A8DC', dx: '-160px', dy: '-40px', duration: 19, opacity: .45 },
]
</script>

<template>
  <section id="fleekers" class="scene fleekers" data-scene data-land="0.32" aria-labelledby="fleekers-title" style="--len: 220vh">
    <div class="stage">
      <div class="panel">
        <div class="night" aria-hidden="true" />
        <DriftField :blobs="blobs" />
        <div class="inner">
          <div class="copy moving">
            <h2 id="fleekers-title" class="display title">{{ site.fleekers.term }}</h2>
            <p class="line">{{ site.fleekers.line }}</p>
          </div>
          <figure class="device moving">
            <ConceptPhone :src="shot.src || undefined" :alt="shot.alt">
              <ConceptChat :first="first" :second="second" />
            </ConceptPhone>
            <figcaption>{{ shot.src ? site.screens.caption : site.hero.concept }}</figcaption>
          </figure>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.fleekers {
  --open: clamp(0, calc(var(--p) / .3), 1);
  --close: clamp(0, calc((var(--p) - .88) / .12), 1);
  --o: calc(var(--open) - var(--close));
  --b1: clamp(0, calc((var(--p) - .3) / .12), 1);
  --ty: clamp(0, calc((var(--p) - .45) / .08), 1);
  --b2: clamp(0, calc((var(--p) - .6) / .12), 1);
}
.stage { background: var(--lemon); }
/* The dark panel opens from a rounded card to the full screen. */
.panel {
  position: absolute; inset: 0; background: var(--bottle); color: var(--pale);
  clip-path: inset(calc((1 - var(--o)) * 16%) calc((1 - var(--o)) * 12%) round calc((1 - var(--o)) * 56px));
}
/* The night photo drifts closer as the panel opens, faded so the words stay readable. */
.night { position: absolute; inset: 0; background: url('/photos/place-night.webp') 50% 30% / cover no-repeat; opacity: .28; scale: calc(1.18 - var(--open) * .12 - var(--b2) * .04); }
.inner {
  position: relative; height: 100%; max-width: var(--max); margin-inline: auto; padding: 96px var(--gutter) 48px;
  display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: 24px; align-items: center;
}
.copy { grid-column: 1 / span 5; opacity: var(--o); transform: translateY(calc((1 - var(--open)) * 60px)); }
.title { color: var(--lemon); font-weight: 900; font-stretch: 80%; font-size: clamp(64px, 8vw, 120px); line-height: .9; }
.line { margin-top: 16px; font-size: clamp(17px, 1.3vw, 21px); max-width: 22em; }
.device {
  grid-column: 8 / span 4; justify-self: center; margin: 0; --status-ink: var(--pale); display: flex; flex-direction: column; align-items: center; gap: 10px;
  opacity: calc(1 - var(--close) * 1.5);
  transform: translateY(calc((1 - var(--open)) * 40vh)) rotate(calc((1 - var(--open)) * 8deg));
}
figcaption { font-size: 13px; font-weight: 600; opacity: .7; }

:root:not(.scenes-on) .fleekers { --close: 0; }
:root:not(.scenes-on) .panel { position: relative; clip-path: none; min-height: 100svh; }

@media (max-width: 719px) {
  .inner { display: flex; flex-direction: column; justify-content: center; gap: 36px; }
  .inner { padding-top: 84px; gap: 20px; }
  .title { font-size: 56px; }
  .device { --phone-w: min(50vw, 210px, calc((100svh - 330px) * .46)); }
}
</style>
