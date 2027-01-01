<script setup lang="ts">
import { site } from '~/content/site'

/**
 * The site's song, with one button to pause and play it. Browsers block sound until the visitor
 * touches the page, so when the first attempt is refused it starts on their first tap or key press.
 * A visitor who pauses it stays paused on later visits.
 */
const STORE = 'gofleeks-music'
const route = useRoute()
const audio = ref<HTMLAudioElement | null>(null)
const playing = ref(false)
const ready = ref(false)
const GESTURES = ['pointerup', 'keydown'] as const

function remember(value: 'on' | 'off') {
  try { localStorage.setItem(STORE, value) }
  catch { /* storage blocked: nothing to keep */ }
}
function stopWaiting() {
  for (const name of GESTURES) window.removeEventListener(name, onGesture)
}
async function start() {
  try {
    await audio.value?.play()
    stopWaiting()
  }
  catch { /* blocked until the visitor interacts */ }
}
function onGesture(event: Event) {
  // The button decides for itself.
  if ((event.target as Element | null)?.closest?.('.music')) return
  start()
}
function toggle() {
  const el = audio.value
  if (!el) return
  stopWaiting()
  if (el.paused) {
    remember('on')
    start()
  }
  else {
    remember('off')
    el.pause()
  }
}

onMounted(() => {
  ready.value = true
  let paused = false
  try { paused = localStorage.getItem(STORE) === 'off' }
  catch { /* storage blocked */ }
  // Don't spend a data-saver visitor's data unless they press play.
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  if (paused || saveData || !audio.value) return
  audio.value.volume = 0.6
  for (const name of GESTURES) window.addEventListener(name, onGesture)
  start()
})
onBeforeUnmount(stopWaiting)
</script>

<template>
  <div>
    <audio ref="audio" src="/audio/theme.m4a" preload="none" loop @play="playing = true" @pause="playing = false" />
    <button
      v-if="ready"
      type="button"
      class="music"
      :class="{ playing, raised: route.path.startsWith('/events/') }"
      :aria-label="playing ? site.music.pause : site.music.play"
      :title="playing ? site.music.pause : site.music.play"
      @click="toggle"
    >
      <span v-if="playing" class="bars" aria-hidden="true"><i /><i /><i /><i /></span>
      <svg v-else viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
    </button>
  </div>
</template>

<style scoped>
.music {
  position: fixed; z-index: 15; right: max(14px, env(safe-area-inset-right)); bottom: max(14px, env(safe-area-inset-bottom));
  display: grid; place-items: center; width: 52px; height: 52px; padding: 0; border-radius: 50%;
  border: 1px solid rgba(214, 242, 58, .45); background: var(--bottle); color: var(--lemon);
  box-shadow: 0 10px 28px rgba(22, 33, 11, .35); cursor: pointer; transition: transform .2s var(--ease-out);
}
.music:hover { transform: scale(1.07); }
.music:focus-visible { outline-color: var(--leaf); }
.bars { display: flex; align-items: flex-end; gap: 3px; height: 18px; }
.bars i { width: 3px; height: 100%; border-radius: 2px; background: currentColor; transform-origin: bottom; animation: bounce .9s ease-in-out infinite alternate; }
.bars i:nth-child(2) { animation-delay: -.6s; }
.bars i:nth-child(3) { animation-delay: -.25s; }
.bars i:nth-child(4) { animation-delay: -.75s; }
@keyframes bounce { from { transform: scaleY(.3); } }
/* Event pages pin an apply bar to the bottom of small screens. */
@media (max-width: 899px) { .music.raised { bottom: calc(92px + env(safe-area-inset-bottom)); } }
@media (prefers-reduced-motion: reduce) { .bars i { animation: none; transform: scaleY(.7); } .music { transition: none; } }
</style>
