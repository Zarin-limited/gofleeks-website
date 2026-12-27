<script setup lang="ts">
import { site } from '~/content/site'

/**
 * A small ticket under the header bar that points to the next event, so a visitor sees it from
 * the first screen. It hides while the events section is on screen, and for the rest of the visit
 * once dismissed.
 */
const copy = site.events
const { events, openId, load } = useSiteEvents()
const ready = ref(false)
const dismissed = ref(false)
const sectionInView = ref(false)
let observer: IntersectionObserver | null = null

const next = computed(() => events.value[0] ?? null)
const more = computed(() => Math.max(0, events.value.length - 1))
const key = computed(() => (next.value ? `gofleeks-event-notice:${next.value.id}` : ''))
const short = computed(() => {
  if (!next.value) return ''
  const d = dateParts(shownDay(next.value, copy.timeZone), copy.timeZone)
  return `${d.weekday} ${d.day} ${d.month}`
})
const show = computed(() => ready.value && !!next.value && !dismissed.value && !sectionInView.value)

function watchSection() {
  observer?.disconnect()
  const el = document.getElementById('events')
  if (!el) return
  observer = new IntersectionObserver(([entry]) => { sectionInView.value = !!entry?.isIntersecting }, { threshold: 0.15 })
  observer.observe(el)
}

onMounted(async () => {
  await load()
  try { dismissed.value = !!key.value && sessionStorage.getItem(key.value) === '1' }
  catch { /* storage blocked: show it */ }
  ready.value = true
  await nextTick()
  watchSection()
})
onBeforeUnmount(() => observer?.disconnect())
watch(() => events.value.length, () => nextTick(watchSection))

// Audition events take their application on the event's own page.
const href = computed(() =>
  next.value?.form === 'audition' && next.value.slug ? `/events/${next.value.slug}#apply` : '#events')
function go() {
  if (next.value && !next.value.full && href.value === '#events') openId.value = next.value.id
}

function hide() {
  dismissed.value = true
  try { if (key.value) sessionStorage.setItem(key.value, '1') }
  catch { /* nothing to keep */ }
}
</script>

<template>
  <Transition name="notice">
    <div v-if="show && next" class="notice" role="region" :aria-label="copy.noticeTag">
      <a :href="href" class="notice-link" @click="go">
        <span class="tag"><span class="pulse" aria-hidden="true" />{{ copy.noticeTag }}</span>
        <span class="what">
          <strong class="title">{{ next.title }}</strong>
          <span class="date">{{ short }}</span>
          <span v-if="more" class="more">{{ copy.noticeMore(more) }}</span>
        </span>
        <span class="cta"><span class="long">{{ copy.noticeCta }}</span><span class="short" aria-hidden="true">{{ copy.noticeCtaShort }}</span><span aria-hidden="true"> →</span></span>
      </a>
      <button class="close" type="button" :aria-label="copy.noticeHide" @click="hide">
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
      </button>
    </div>
  </Transition>
</template>

<style scoped>
.notice {
  --notch: 9px;
  position: relative; margin: 10px auto 0; width: fit-content; max-width: 100%;
  display: flex; align-items: center; gap: 4px; padding: 6px 6px 6px 8px;
  background: var(--bottle); color: var(--pale); border-radius: 18px;
  box-shadow: 0 14px 36px rgba(22, 33, 11, .28);
  /* Ticket notches on both short ends. */
  -webkit-mask: radial-gradient(circle var(--notch) at 0 50%, #0000 98%, #000) left / 51% 100% no-repeat,
    radial-gradient(circle var(--notch) at 100% 50%, #0000 98%, #000) right / 51% 100% no-repeat;
  mask: radial-gradient(circle var(--notch) at 0 50%, #0000 98%, #000) left / 51% 100% no-repeat,
    radial-gradient(circle var(--notch) at 100% 50%, #0000 98%, #000) right / 51% 100% no-repeat;
}
.notice-link {
  display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 0 4px 0 10px;
  text-decoration: none; font-size: 15px; min-width: 0;
}
.tag {
  display: inline-flex; align-items: center; gap: 8px; flex: none;
  padding: 5px 11px; border-radius: 999px; background: var(--lemon); color: var(--bottle);
  font-weight: 800; font-size: 12px; letter-spacing: .06em; text-transform: uppercase;
}
.pulse { position: relative; width: 8px; height: 8px; border-radius: 50%; background: var(--leaf); }
.pulse::after {
  content: ''; position: absolute; inset: 0; border-radius: 50%; background: var(--leaf);
  animation: pulse 1.8s var(--ease-out) infinite;
}
@keyframes pulse { to { transform: scale(3); opacity: 0; } }
.what { display: inline-flex; align-items: baseline; gap: 10px; min-width: 0; }
.title { font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--lemon); }
.date, .more { white-space: nowrap; opacity: .8; }
.cta {
  flex: none; padding: 7px 14px; border-radius: 999px; border: 1px solid rgba(243, 248, 220, .35);
  font-weight: 700; white-space: nowrap; transition: background .2s, color .2s;
}
.notice-link:hover .cta { background: var(--lemon); color: var(--bottle); border-color: var(--lemon); }
.short { display: none; }
.close {
  flex: none; display: grid; place-items: center; width: 44px; height: 44px; margin-right: 6px;
  border: 0; border-radius: 50%; background: transparent; color: inherit; cursor: pointer; opacity: .75;
}
.close:hover { opacity: 1; background: rgba(243, 248, 220, .1); }

.notice-enter-active { transition: opacity .5s var(--ease-out), transform .6s var(--ease-out); transition-delay: .9s; }
.notice-leave-active { transition: opacity .25s, transform .25s; }
.notice-enter-from, .notice-leave-to { opacity: 0; transform: translateY(-12px) scale(.96); }

@media (max-width: 719px) {
  .notice { width: 100%; margin-top: 8px; }
  .notice-link { flex: 1; gap: 8px; font-size: 14px; padding-left: 6px; }
  .what { flex: 1; flex-direction: column; gap: 0; }
  .title { max-width: 100%; }
  .more { display: none; }
  .cta { padding: 7px 12px; }
  .close { width: 40px; margin-right: 4px; }
}
/* Small phones: the tag shrinks to its live dot and the button to two words, so the title fits. */
@media (max-width: 479px) {
  .notice { --notch: 7px; padding: 4px 4px 4px 6px; }
  .notice-link { gap: 10px; padding-left: 4px; }
  .tag { padding: 9px; font-size: 0; gap: 0; }
  .cta { padding: 7px 11px; font-size: 13px; }
  .cta .long { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .cta .short { display: inline; }
  .date { font-size: 13px; }
  .close { width: 36px; height: 44px; margin-right: 2px; }
}
@media (prefers-reduced-motion: reduce) {
  .pulse::after { animation: none; }
  .notice-enter-active, .notice-leave-active { transition: none; }
}
</style>
