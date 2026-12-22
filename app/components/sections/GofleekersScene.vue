<script setup lang="ts">
import { site } from '~/content/site'

// Every other place in the ring is a photo.
const photos = ['words', 'photo', 'video', 'voice', 'song'].map(n => `url('/photos/way-${n}.webp') center / cover`)
const ring = makeTiles(14).map((t, i, all) => ({ ...t, photo: i % 2 ? undefined : photos[(i / 2) % photos.length], a: (i / all.length) * 360 }))
</script>

<template>
  <section id="gofleekers" class="scene gofleekers" data-scene data-land="0.65" aria-labelledby="gofleekers-title" style="--len: 200vh">
    <div class="stage">
      <div class="ring moving" aria-hidden="true">
        <div
          v-for="(t, i) in ring"
          :key="i"
          class="dot moving"
          :class="{ face: t.photo }"
          :style="{ background: t.photo ?? t.bg, color: t.fg, '--ang': `${t.a}deg` }"
        >
          <TileGlyph v-if="!t.photo" :kind="t.kind" />
        </div>
      </div>
      <div class="center">
        <h2 id="gofleekers-title" class="display giant moving">{{ site.gofleekers.term }}</h2>
        <p class="line glass moving">{{ site.gofleekers.line }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.gofleekers {
  --g: clamp(0, calc(.35 + var(--p) / .5), 1);
  --l: clamp(0, calc((var(--p) - .45) / .2), 1);
}
.stage { background: var(--lemon); }
.dot.face { border-radius: 50%; border: 3px solid var(--bottle); }
.center {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 28px; padding: 96px var(--gutter) 40px; text-align: center;
}
.giant {
  font-weight: 900; font-stretch: 62%; font-size: min(16vw, 240px); line-height: .85; letter-spacing: -0.03em;
  white-space: nowrap; transform: scale(calc(.4 + var(--g) * .6)); opacity: calc(.2 + var(--g) * .8);
}
.line {
  max-width: 28em; padding: 18px 26px; border-radius: 26px; font-size: clamp(17px, 1.4vw, 22px);
  opacity: var(--l); transform: translateY(calc((1 - var(--l)) * 40px));
}
.ring { position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform: rotate(calc(var(--p) * 120deg)); }
.dot {
  position: absolute; width: clamp(44px, 6vw, 84px); aspect-ratio: 1; border-radius: 26%; display: grid; place-items: center;
  margin: calc(clamp(44px, 6vw, 84px) / -2);
  /* The last rotate undoes both the tile's own angle and the ring's turn, so glyphs stay upright. */
  transform: rotate(var(--ang)) translateX(calc(min(46vw, 70vh) * (.4 + var(--g) * .6))) rotate(calc(-1 * var(--ang) - var(--p) * 120deg));
  opacity: calc(var(--g) * .95); box-shadow: 0 10px 26px rgba(22, 33, 11, .18);
}

:root:not(.scenes-on) .center { position: relative; min-height: 100svh; }

@media (max-width: 719px) {
  .giant { font-size: 19vw; font-stretch: 55%; }
  .dot { width: 11vw; margin: -5.5vw; transform: rotate(var(--ang)) translateX(calc(44vw * (.5 + var(--g) * .5))) rotate(calc(-1 * var(--ang) - var(--p) * 120deg)); }
}
</style>
