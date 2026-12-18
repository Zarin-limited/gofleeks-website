<script setup lang="ts">
import { site } from '~/content/site'

const slides = site.photoHero.slides
const current = ref(0)
const paused = ref(false)

let timer: ReturnType<typeof setInterval> | undefined
const stop = () => { if (timer) clearInterval(timer); timer = undefined }
const start = () => {
  stop()
  if (paused.value) return
  timer = setInterval(() => { current.value = (current.value + 1) % slides.length }, 6000)
}
const toggle = () => { paused.value = !paused.value; start() }
const pick = (i: number) => { current.value = i; start() }

/* The photo runs up behind the sticky header, so pull the hero up by the header's height. */
const root = ref<HTMLElement>()
let ro: ResizeObserver | undefined
onMounted(() => {
  const header = document.querySelector<HTMLElement>('.site-header')
  const set = () => root.value?.style.setProperty('--hdr', `${(header?.offsetHeight ?? 72) + 12}px`)
  set()
  if (header) { ro = new ResizeObserver(set); ro.observe(header) }
  start()
})
onBeforeUnmount(() => { stop(); ro?.disconnect() })

const playing = ref(false)
const video = ref<HTMLVideoElement>()
const play = async () => { playing.value = true; await nextTick(); video.value?.play() }
</script>

<template>
  <section id="top" ref="root" class="photo-hero" aria-labelledby="hero-title">
    <div class="slides" aria-hidden="true">
      <img
        v-for="(s, i) in slides" :key="s.src" :src="s.src" alt=""
        class="slide" :class="{ on: i === current }" :fetchpriority="i === 0 ? 'high' : undefined"
        :loading="i === 0 ? 'eager' : 'lazy'" decoding="async"
      >
    </div>
    <div class="shade" aria-hidden="true" />

    <div class="inner">
      <div class="top">
        <div class="dots">
          <button
            v-for="(s, i) in slides" :key="s.src" type="button" class="dot" :class="{ on: i === current }"
            :aria-label="`Show photo ${i + 1} of ${slides.length}`" :aria-current="i === current || undefined" @click="pick(i)"
          />
          <button type="button" class="pause" :aria-label="paused ? 'Play the photos' : 'Pause the photos'" @click="toggle">
            <svg v-if="paused" viewBox="0 0 16 16" width="10" height="10" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="currentColor" /></svg>
            <svg v-else viewBox="0 0 16 16" width="10" height="10" aria-hidden="true"><path d="M3 2h4v12H3zM9 2h4v12H9z" fill="currentColor" /></svg>
          </button>
        </div>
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
  </section>
</template>

<style scoped>
.photo-hero {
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
.top { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; }
.dots { display: flex; align-items: center; gap: 4px; }
.dot {
  width: 24px; height: 24px; padding: 0; border: 0; background: none; cursor: pointer; display: grid; place-items: center;
}
.dot::before {
  content: ''; width: 8px; height: 8px; border-radius: 999px; background: rgba(255, 255, 255, .55);
  transition: width 300ms ease, background 300ms ease;
}
.dot.on::before { width: 22px; background: #fff; }
.pause {
  display: grid; place-items: center; width: 24px; height: 24px; margin-left: 6px; border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, .7); background: transparent; color: #fff; cursor: pointer;
}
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
.dot:focus-visible, .pause:focus-visible, .play:focus-visible, .join:focus-visible, .arrow:focus-visible { outline: 3px solid var(--lemon); outline-offset: 3px; }

@media (max-width: 719px) {
  .aside { display: none; }
  .headline { font-size: clamp(44px, 14vw, 72px); }
}
@media (prefers-reduced-motion: reduce) {
  .slide, .dot::before { transition: none; }
}
</style>
