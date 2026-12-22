<script setup lang="ts">
import { site } from '~/content/site'

const shot = site.screens.fleekin
const COLS = 8
const ROWS = 5
// Every third tile carries a photo, so the wall reads as real posts.
const photos = ['words', 'photo', 'video', 'voice', 'song'].map(n => `url('/photos/way-${n}.webp') center / cover`)
const tiles = makeTiles(COLS * ROWS).map((t, i) => {
  const c = i % COLS
  const r = Math.floor(i / COLS)
  // Final position relative to the stage centre, as a fraction of the stage.
  const x = (c - (COLS - 1) / 2) / COLS
  const y = (r - (ROWS - 1) / 2) / ROWS
  // Tiles nearest the centre arrive first.
  const dist = Math.hypot(x * 1.4, y)
  const photo = i % 3 === 0 ? photos[(i / 3) % photos.length] : undefined
  return { ...t, photo, x, y, delay: Math.min(.5, dist * .7), edge: c === 0 || c === COLS - 1 }
})
</script>

<template>
  <section id="fleeks" class="scene posts" data-scene data-land="0.26" aria-label="Fleeks and Fleekin" style="--len: 280vh">
    <div class="stage">
      <div class="wall" aria-hidden="true">
        <div
          v-for="(t, i) in tiles"
          :key="i"
          class="tile moving"
          :class="{ edge: t.edge }"
          :style="{ background: t.photo ?? t.bg, color: t.fg, '--x': t.x, '--y': t.y, '--d': t.delay }"
        >
          <TileGlyph v-if="!t.photo" :kind="t.kind" />
        </div>
      </div>

      <figure class="device moving">
        <ConceptPhone :src="shot.src || undefined" :alt="shot.alt">
          <ConceptFeed />
        </ConceptPhone>
        <figcaption>{{ shot.src ? site.screens.caption : site.hero.concept }}</figcaption>
      </figure>

      <div class="copy one moving">
        <h2 class="display term">{{ site.fleeks.term }}</h2>
        <p class="line display">{{ site.fleeks.line }}</p>
        <p class="detail">{{ site.fleeks.detail }}</p>
      </div>
      <div class="copy many moving">
        <h2 class="display term wide">{{ site.fleekin.term }}</h2>
        <p class="line display">{{ site.fleekin.line }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.posts {
  --a: clamp(0, calc(.3 + var(--p) / .25), 1);           /* phone and first copy in; already on the way at the top, so no empty frame */
  --b: clamp(0, calc((var(--p) - .3) / .45), 1);          /* phone out, wall out */
  --c: clamp(0, calc((var(--p) - .62) / .2), 1);          /* second copy in */
}
.stage { background: radial-gradient(circle at 50% 45%, #2b3d1a, #0b1107 70%); color: var(--pale); }
.wall { position: absolute; inset: 0; }
.tile {
  --t: clamp(0, calc((var(--b) - var(--d) * .6) / (1 - var(--d) * .6)), 1);
  position: absolute; left: 50%; top: 50%;
  width: clamp(54px, 9vw, 132px); aspect-ratio: 1; margin: calc(clamp(54px, 9vw, 132px) / -2) 0 0 calc(clamp(54px, 9vw, 132px) / -2);
  border-radius: 22%; border: 1px solid rgba(243, 248, 220, .18); display: grid; place-items: center;
  box-shadow: 0 12px 30px rgba(22, 33, 11, .16);
  transform:
    translate(calc(var(--x) * 112vw * var(--t)), calc(var(--y) * 112vh * var(--t)))
    scale(calc(.25 + var(--t) * .75)) rotate(calc((1 - var(--t)) * 30deg));
  opacity: var(--t);
}
.device {
  position: absolute; left: 50%; top: 50%; margin: 0;
  display: flex; flex-direction: column; align-items: center; gap: 10px;
  /* Centring lives inside transform (not the translate property) so the static-mode reset can clear it. */
  transform: translate(-50%, -50%) translateY(calc((1 - var(--a)) * 70vh)) rotate(calc((1 - var(--a)) * -10deg)) scale(calc(1 - var(--b) * .7));
  opacity: calc(1 - var(--b) * 1.6);
}
figcaption { font-size: 13px; font-weight: 600; opacity: .8; }

.copy { position: absolute; z-index: 2; max-width: 26rem; }
.one {
  left: max(var(--gutter), calc((100vw - var(--max)) / 2 + var(--gutter))); top: 50%;
  opacity: calc(var(--a) - var(--b) * 2.4); transform: translateY(-50%) translateY(calc((1 - var(--a)) * 60px));
}
.many {
  left: 50%; top: 50%; text-align: center; max-width: none;
  padding: 28px 40px; border-radius: 36px;
  /* Frosted look without a live backdrop blur: 40 tiles move underneath, and re-blurring them every frame is costly. */
  background: rgba(246, 251, 214, .92); color: var(--bottle);
  border: 1px solid rgba(255, 255, 255, .7); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .8), 0 24px 60px rgba(22, 33, 11, .18);
  opacity: var(--c); transform: translate(-50%, -50%) scale(calc(.9 + var(--c) * .1));
}
.one .term { color: var(--lemon); }
.term { font-weight: 900; font-stretch: 55%; font-size: clamp(64px, 8vw, 120px); line-height: .9; }
.term.wide { font-stretch: 125%; }
.line { margin-top: 10px; font-weight: 800; font-stretch: 70%; font-size: clamp(26px, 2.6vw, 40px); line-height: 1.05; }
.detail { margin-top: 14px; font-size: 17px; max-width: 22em; }

:root:not(.scenes-on) .stage { display: flex; flex-direction: column; align-items: center; gap: 48px; padding: 96px var(--gutter); }
:root:not(.scenes-on) .copy, :root:not(.scenes-on) .device { position: static; transform: none; opacity: 1; }
:root:not(.scenes-on) .wall { position: relative; height: 70vh; width: 100%; }
:root:not(.scenes-on) .tile { --t: .55; }

/* Tablets: the centred phone would sit on the words, so it moves to the right half. */
@media (min-width: 720px) and (max-width: 1099px) {
  .device { left: 72%; }
  .one { max-width: 42vw; }
}
@media (max-width: 719px) {
  .device { --phone-w: min(44vw, 190px, calc((100svh - 380px) * .46)); top: 36%; transform: translate(-50%, -50%) translateY(calc((1 - var(--a)) * 5vh)) scale(calc(1 - var(--b) * .7)); }
  .one { left: var(--gutter); right: var(--gutter); top: auto; bottom: 7vh; transform: translateY(calc((1 - var(--a)) * 60px)); text-align: center; max-width: none; }
  .detail { margin-inline: auto; font-size: 15px; }
  .tile { width: 15vw; margin: -7.5vw 0 0 -7.5vw; }
  /* Mostly off-screen on phones: skip them so each frame does less work. */
  .tile.edge { display: none; }
  .many { padding: 22px 26px; width: calc(100vw - 2 * var(--gutter)); }
  .term.wide { font-size: 15vw; }
}
</style>
