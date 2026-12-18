<script setup lang="ts">
import { site } from '~/content/site'

const slides = site.photoHero.slides
const current = ref(0)
/* Until the app code runs, CSS alone rotates the photos, so they move even if a script is blocked. */
const live = ref(false)

let timer: ReturnType<typeof setInterval> | undefined
const stop = () => { if (timer) clearInterval(timer); timer = undefined }
const start = () => {
  stop()
  timer = setInterval(() => { current.value = (current.value + 1) % slides.length }, 6000)
}
const pick = (i: number) => { current.value = (i + slides.length) % slides.length; start() }

/* Swipe with a finger, or drag with a mouse, to move between photos. */
let x0: number | null = null
const down = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest('a, button, video')) x0 = e.clientX }
const up = (e: PointerEvent) => {
  if (x0 === null) return
  const dx = e.clientX - x0
  x0 = null
  if (Math.abs(dx) > 40) pick(current.value + (dx < 0 ? 1 : -1))
}

/* The photo runs up behind the sticky header, so pull the hero up by the header's height. */
const root = ref<HTMLElement>()
let ro: ResizeObserver | undefined
onMounted(() => {
  const header = document.querySelector<HTMLElement>('.site-header')
  const set = () => root.value?.style.setProperty('--hdr', `${(header?.offsetHeight ?? 72) + 12}px`)
  set()
  if (header) { ro = new ResizeObserver(set); ro.observe(header) }
  live.value = true
  start()
})
onBeforeUnmount(() => { stop(); ro?.disconnect() })

const playing = ref(false)
const video = ref<HTMLVideoElement>()
const play = async () => { playing.value = true; await nextTick(); video.value?.play() }
</script>

<template>
  <section
    id="top" ref="root" class="photo-hero" :class="{ 'css-auto': !live }" aria-labelledby="hero-title"
    @pointerdown="down" @pointerup="up" @pointercancel="x0 = null"
  >
    <div class="slides" aria-hidden="true">
      <img
        v-for="(s, i) in slides" :key="s.src" :src="s.src" alt=""
        class="slide" :class="{ on: i === current }" :fetchpriority="i === 0 ? 'high' : undefined"
        :style="{ '--i': i }" loading="eager" decoding="async"
      >
    </div>
    <div class="shade" aria-hidden="true" />

    <div class="inner">
      <div class="top">
        <div class="aside">
          <p class="line">{{ site.photoHero.line }}</p>
          <div class="clip">
            <video v-if="playing && site.photoHero.clip.video" ref="video" :src="site.photoHero.clip.video" controls playsinline muted />
            <template v-else>
              <img :src="site.photoHero.clip.still" :alt="site.photoHero.clip.alt" width="240" height="150" loading="lazy">
              <button v-if="site.photoHero.clip.video" type="button" class="play" aria-label="Play the video" @click="play">
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M5 3l8 5-8 5z" fill="currentColor" /></svg>
              </button>
            </template>
          </div>
        </div>
      </div>

      <div class="bottom">
        <h1 id="hero-title" class="headline">{{ site.photoHero.headline }}</h1>
        <div class="cta">
          <a href="#launch" class="join">{{ site.waitlist.heading }}</a>
          <a href="#launch" class="arrow" aria-label="Go to the waitlist">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 12L12 4M6 4h6v6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" /></svg>
          </a>
        </div>
      </div>
    </div>

    <div class="dots">
      <button
        v-for="(s, i) in slides" :key="s.src" type="button" class="dot" :class="{ on: i === current }" :style="{ '--i': i }"
        :aria-label="`Show photo ${i + 1} of ${slides.length}`" :aria-current="i === current || undefined" @click="pick(i)"
      />
    </div>
  </section>
</template>

<style scoped>
.photo-hero {
  touch-action: pan-y; user-select: none;
  position: relative; isolation: isolate; color: #fff; overflow: hidden;
  margin-top: calc(-1 * var(--hdr, 84px));
  min-height: 100svh; display: flex;
  background: var(--bottle);
}
.slides, .slide, .shade { position: absolute; inset: 0; }
.slides { z-index: -2; }
.slide { width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 1200ms ease; }
.slide.on { opacity: 1; }
/* No colour wash: only a soft dark fade where the text sits, so white text stays readable. */
.shade {
  z-index: -1;
  background:
    linear-gradient(to top, rgba(0, 0, 0, .55) 0%, rgba(0, 0, 0, .18) 38%, rgba(0, 0, 0, 0) 60%),
    linear-gradient(to bottom, rgba(0, 0, 0, .28) 0%, rgba(0, 0, 0, 0) 26%);
}
.inner {
  width: 100%; max-width: var(--max); margin: 0 auto; display: flex; flex-direction: column; justify-content: space-between;
  padding: calc(var(--hdr, 84px) + 24px) var(--gutter) clamp(28px, 5vh, 56px);
}
.top { display: flex; justify-content: flex-end; align-items: flex-start; gap: 24px; }
.aside { width: min(260px, 40vw); display: flex; flex-direction: column; gap: 12px; }
.line { margin: 0; font-size: 16px; line-height: 1.35; text-shadow: 0 1px 8px rgba(0, 0, 0, .35); }
.clip { position: relative; aspect-ratio: 16 / 10; border-radius: 10px; overflow: hidden; background: #000; }
.clip img, .clip video { width: 100%; height: 100%; object-fit: cover; display: block; }
.play {
  position: absolute; inset: 0; margin: auto; width: 48px; height: 48px; border-radius: 50%; cursor: pointer;
  display: grid; place-items: center; color: #fff; background: rgba(0, 0, 0, .25); border: 1.5px solid #fff;
}
.headline {
  margin: 0 0 22px; font-family: var(--display); font-weight: 900; text-transform: uppercase;
  font-size: clamp(48px, 9.4vw, 168px); line-height: .88; letter-spacing: -.01em; max-width: 13ch;
  text-shadow: 0 2px 24px rgba(0, 0, 0, .25);
}
.cta { display: flex; align-items: center; gap: 10px; }
.join {
  display: inline-flex; align-items: center; min-height: 48px; padding: 0 26px; border-radius: 999px;
  background: #fff; color: var(--bottle); font-weight: 700; text-decoration: none;
}
.join:hover { background: var(--lemon); }
.arrow {
  display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%;
  border: 1.5px solid #fff; color: #fff;
}
.arrow:hover { background: rgba(255, 255, 255, .15); }
.dot:focus-visible, .play:focus-visible, .join:focus-visible, .arrow:focus-visible { outline: 3px solid var(--lemon); outline-offset: 3px; }

/* Small, faint dots at the bottom centre. */
.dots {
  position: absolute; left: 50%; bottom: clamp(10px, 2vh, 18px); transform: translateX(-50%);
  display: flex; gap: 2px; opacity: .75;
}
.dot { width: 20px; height: 20px; padding: 0; border: 0; background: none; cursor: pointer; display: grid; place-items: center; }
.dot::before {
  content: ''; width: 6px; height: 6px; border-radius: 999px; background: rgba(255, 255, 255, .45);
  transition: width 300ms ease, background 300ms ease;
}
.dot.on::before { width: 16px; background: rgba(255, 255, 255, .9); }

/* No-script rotation: 4 photos, 6 s each, on a 24 s loop. JS takes over once the page is live. */
.css-auto .slide { animation: hero-slide 24s linear infinite; animation-delay: calc(var(--i) * 6s - 24s); }
.css-auto .slide.on { opacity: 0; }
@keyframes hero-slide { 0% { opacity: 1; } 22% { opacity: 1; } 25% { opacity: 0; } 97% { opacity: 0; } 100% { opacity: 1; } }
.css-auto .dot::before { animation: hero-dot 24s linear infinite; animation-delay: calc(var(--i) * 6s - 24s); }
.css-auto .dot.on::before { width: 6px; background: rgba(255, 255, 255, .45); }
@keyframes hero-dot {
  0%, 24% { width: 16px; background: rgba(255, 255, 255, .9); }
  25%, 100% { width: 6px; background: rgba(255, 255, 255, .45); }
}

@media (max-width: 719px) {
  .aside { display: none; }
  .headline { font-size: clamp(44px, 14vw, 72px); }
}
@media (prefers-reduced-motion: reduce) {
  .slide, .dot::before { transition: none; }
  .css-auto .slide { animation-timing-function: steps(1, end); }
}
</style>
