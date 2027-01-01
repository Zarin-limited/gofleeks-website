<script setup lang="ts">
import { site } from '~/content/site'

/** How wide the "GO" is drawn, 50–150 (%). Only GO stretches; the spelling never changes. */
const width = ref(100)
const stretch = computed(() => width.value / 100)
const interactive = ref(false)
onMounted(() => { interactive.value = true })

// Full-screen photos that dissolve into one another, with no arrows or dots. Each has a wide and an
// upright crop. A photo is only downloaded shortly before its turn.
const slides = [
  ['03-hero-desktop-sky', '03-hero-mobile-sky', '50% 30%', '50% 20%'],
  ['02-hero-desktop-friends', '02-hero-mobile-friends'],
  ['03-hero-desktop-laugh', '03-hero-mobile-laugh'],
  ['04-hero-desktop-colour', '04-hero-mobile-colour'],
  ['05-hero-desktop-selfie', '05-hero-mobile-selfie'],
].map(([wide, tall, wideAt = '50% 30%', tallAt = '50% 30%']) => ({ wide: `/images/hero/${wide}.webp`, tall: `/images/hero/${tall}.webp`, wideAt, tallAt }))

const SLIDE_MS = 6000
const current = ref(0)
const previous = ref(-1)
const wanted = ref([0])
const photo = ref<HTMLElement | null>(null)
let timer: number | undefined
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const wide = window.matchMedia('(min-width: 720px)')
  let inView = true
  let busy = false
  const advance = async () => {
    if (busy || document.hidden || !inView) return
    busy = true
    const next = (current.value + 1) % slides.length
    const img = new Image()
    img.src = wide.matches ? slides[next]!.wide : slides[next]!.tall
    try {
      // Wait for the photo, so a slow connection never fades to an empty frame.
      await img.decode()
      if (!wanted.value.includes(next)) wanted.value.push(next)
      await nextTick()
      previous.value = current.value
      current.value = next
    }
    catch { /* the photo didn't arrive: try again on the next turn */ }
    busy = false
  }
  timer = window.setInterval(advance, SLIDE_MS)
  observer = new IntersectionObserver(([entry]) => { inView = !!entry?.isIntersecting })
  if (photo.value) observer.observe(photo.value)
})
onBeforeUnmount(() => {
  window.clearInterval(timer)
  observer?.disconnect()
})

// The statement, one sentence per column.
const words = site.hero.statement.split(/(?<=\.)\s+/)
</script>

<template>
  <section id="top" class="hero" aria-labelledby="wordmark">
    <div class="stage">
      <!-- A CSS background per breakpoint, so each screen downloads only its own file. -->
      <div ref="photo" class="hero-photo" aria-hidden="true">
        <div
          v-for="(slide, i) in slides"
          :key="slide.wide"
          class="slide"
          :class="{ on: i === current, was: i === previous }"
          :style="wanted.includes(i) ? { '--wide': `url(${slide.wide})`, '--tall': `url(${slide.tall})`, '--wide-at': slide.wideAt, '--tall-at': slide.tallAt } : undefined"
        />
      </div>

      <div class="head">
        <h1 id="wordmark" class="lockup" aria-label="Gofleeks">
          <BrandMark class="lock-mark" />
          <BrandWordmark class="lock-word" :stretch="stretch" go-color="var(--pale)" fleeks-color="var(--lemon)" label="" />
        </h1>
        <p class="descriptor">{{ site.hero.descriptor }}</p>
      </div>

      <div class="statement">
        <div v-for="(word, i) in words" :key="word" class="col" :style="{ '--i': i }">
          <p class="word" :class="{ accent: i === 1 }"><span>{{ word }}</span></p>
          <p class="caption">{{ site.hero.captions[i] }}</p>
        </div>
      </div>

      <div class="foot">
        <div class="control glass-dark" :data-interactive="interactive || undefined">
          <label for="go-width">{{ site.hero.sliderLabel }}</label>
          <input id="go-width" v-model.number="width" type="range" min="50" max="150" step="1">
        </div>
        <a class="cta" href="#launch">{{ site.waitlist.heading }} <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The hero is not a pinned scene, so it must be free to grow past the screen. */
.hero .stage { position: relative; height: auto; contain: none; }
.stage {
  position: relative; isolation: isolate; overflow: hidden; min-height: max(540px, 100svh);
  display: flex; flex-direction: column; gap: 16px; justify-content: space-between;
  padding: max(96px, calc(var(--header-h, 0px) + 16px)) var(--gutter);
  /* Clears the slanted stripe, which rises higher toward the right on wider screens. */
  padding-bottom: max(clamp(44px, 7vh, 72px), calc(34px + 2.7vw));
  color: var(--pale); background: #0b1b2c;
}
/* The zoom runs on the inner layer, so the box itself stays exactly the size of the screen. */
.hero-photo { position: absolute; inset: 0; z-index: -2; overflow: hidden; }
.slide {
  position: absolute; inset: 0; opacity: 0;
  background: var(--tall) var(--tall-at) / cover no-repeat;
  transition: opacity 1.8s ease-in-out;
}
/* The outgoing photo stays solid underneath while the next fades in over it, so nothing dips dark. */
.slide.was { opacity: 1; z-index: 1; transition: none; animation: drift 8s linear both; }
.slide.on { opacity: 1; z-index: 2; animation: drift 8s linear both; }
@media (min-width: 720px) { .slide { background-image: var(--wide); background-position: var(--wide-at); } }
@keyframes drift { from { transform: scale(1.1); } to { transform: scale(1); } }
/* Shade at the top and bottom keeps the type readable and leaves the face clear. */
.stage::after {
  content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background: linear-gradient(180deg, rgba(6, 16, 28, .72) 0%, rgba(6, 16, 28, .08) 34%, rgba(6, 16, 28, .34) 58%, rgba(8, 13, 6, .94) 100%);
}
.head { display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
.lockup { --wm-u: min(3vw, 40px); --mark-size: calc(var(--wm-u) * 2.3); display: flex; align-items: center; gap: calc(var(--wm-u) * .45); margin: 0; color: var(--lemon); }
.descriptor { font-weight: 600; }
.statement { margin-top: auto; width: 100%; max-width: var(--max); margin-inline: auto; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 24px; }
.word { overflow: hidden; padding-bottom: .08em; font-family: var(--display); font-weight: 800; font-stretch: 68%; font-size: clamp(48px, 7.6vw, 128px); line-height: .9; letter-spacing: -.02em; white-space: nowrap; }
.word span { display: block; animation: rise .9s var(--ease-out) both; animation-delay: calc(var(--i) * 160ms + 200ms); }
@keyframes rise { from { transform: translateY(105%); } }
.accent { color: var(--lemon); }
@media (min-width: 720px) {
  .statement { flex-wrap: nowrap; }
  .word { font-size: clamp(48px, 6.6vw, 124px); }
}
.caption { max-width: 15em; margin-top: 8px; font-size: 15px; line-height: 1.35; opacity: .85; }
.foot { width: 100%; max-width: var(--max); margin-inline: auto; display: flex; justify-content: space-between; align-items: flex-end; gap: 14px; flex-wrap: wrap; }
.control { width: min(300px, 100%); padding: 10px 20px 4px; border-radius: 20px; font-size: 15px; }
.control label { font-weight: 600; }
input[type='range'] { width: 100%; height: 44px; margin: 0; accent-color: var(--lemon); cursor: pointer; }
.cta { display: inline-flex; align-items: center; gap: 24px; min-height: 48px; border-bottom: 3px solid currentColor; color: var(--lemon); text-decoration: none; text-transform: uppercase; font-weight: 700; }
.cta span { transition: transform .25s var(--ease-out); }
.cta:hover span { transform: translate(5px, -5px); }
@media (max-width: 719px) {
  .lockup { --wm-u: min(7vw, 34px); }
  .statement { flex-direction: column; gap: 0; }
  .word { font-size: min(14vw, 8.4vh); }
  .caption { display: none; }
  .control { width: 100%; }
}
/* Short phones: tighten up so everything still fits on the first screen. */
@media (max-width: 719px) and (max-height: 640px) {
  .stage { gap: 8px; padding-bottom: 44px; }
  .head { gap: 4px; }
  .lockup { --wm-u: 24px; }
  .descriptor { font-size: 14px; }
  .word { font-size: min(11vw, 6.6vh); }
  .foot { gap: 6px; }
  .control { padding-top: 6px; }
}
@media (prefers-reduced-motion: reduce) { .slide, .slide.on, .slide.was, .word span { animation: none; transition: none; } }
</style>
