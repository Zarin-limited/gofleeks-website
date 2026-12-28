<script setup lang="ts">
import { site } from '~/content/site'
import { cleanEmail } from '~/utils/formCheck'
import { eventPath, posterUrl, type SiteEvent } from '~/composables/useSiteEvents'

type Result = { status: 'confirmed' | 'waitlisted', created: boolean, emailed: boolean }

/**
 * One event, with the sign-up form opening in place. On the home page it is a tear-off ticket
 * (`card`, the first one wide as `feature`) that leaves the description to the event page.
 * The Events pages are plain, so the poster and Register carry the colour: `list` is a row with
 * the whole poster beside the details, `page` is the side panel of the event's own page.
 */
const props = withDefaults(defineProps<{ event: SiteEvent, variant?: 'card' | 'page' | 'list', feature?: boolean }>(), {
  variant: 'card', feature: false,
})
const emit = defineEmits<{ registered: [] }>()

const copy = site.events
const { openId } = useSiteEvents()
const e = computed(() => props.event)
const page = computed(() => props.variant === 'page')
const list = computed(() => props.variant === 'list')
const plain = computed(() => page.value || list.value)
const now = ref(new Date())
onMounted(() => { now.value = new Date() })

const form = reactive({ name: '', email: '', whatsapp: '', updatesOptIn: false, website: '' })
const state = ref<'idle' | 'sending' | 'error'>('idle')
const message = ref('')
const result = ref<Result | null>(null)
let startedAt = 0

const ended = computed(() => e.value.ended ?? Date.parse(e.value.endsAt ?? e.value.startsAt) <= now.value.getTime())
const when = computed(() => whenLine(e.value, copy.timeZone, copy.timeZoneLabel))
const parts = computed(() => dateParts(shownDay(e.value, copy.timeZone, now.value), copy.timeZone))
const countdown = computed(() => {
  if (ended.value) return copy.endedChip
  if (isOngoing(e.value, copy.timeZone, now.value)) {
    const d = dateParts(e.value.endsAt!, copy.timeZone)
    return copy.ongoing(`${d.day} ${d.month}`)
  }
  return copy.countdown(daysUntil(e.value.startsAt, copy.timeZone, now.value))
})
const fillingFast = computed(() => !ended.value && !e.value.full && e.value.spotsLeft !== null && e.value.spotsLeft <= 20)
const poster = computed(() => posterUrl(e.value))
const more = computed(() => (page.value ? null : eventPath(e.value)))
const isOpen = computed(() => openId.value === e.value.id)
// Audition events take the long application on their own page; cards link there.
const audition = computed(() => e.value.form === 'audition')
const applyHref = computed(() => (audition.value && !page.value && more.value ? `${more.value}#apply` : null))
function auditionDone(r: Result) {
  result.value = r
  openId.value = null
  emit('registered')
}
// List rows: a poster that can't load gives way to the date, like an event without one.
const posterState = ref<'loading' | 'ready' | 'failed'>('loading')
watch(poster, () => { posterState.value = 'loading' })
const running = computed(() => !ended.value && isOngoing(e.value, copy.timeZone, now.value))

// The header notice can open an event's form; reset the form state whenever this one opens.
watch(isOpen, (open) => {
  if (!open) return
  state.value = 'idle'
  message.value = ''
  startedAt = Date.now()
})

// Add to calendar opens a small choice of calendars in place: Google and Outlook open with the
// event filled in, Apple opens the Calendar app's add sheet. Nothing is downloaded.
const calendarOpen = ref(false)
const calendarLinks = computed(() => [
  { key: 'google', label: copy.calendarGoogle, href: googleCalendarUrl(e.value), external: true },
  { key: 'apple', label: copy.calendarApple, href: `/api/events/${e.value.id}/calendar`, external: false },
  { key: 'outlook', label: copy.calendarOutlook, href: outlookCalendarUrl(e.value), external: true },
])
function onKey(ev: KeyboardEvent) { if (ev.key === 'Escape') calendarOpen.value = false }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

function toggle() {
  openId.value = isOpen.value ? null : e.value.id
}

// Share: the phone's own share sheet where there is one, otherwise the link is copied.
const shared = ref(false)
async function share() {
  const url = location.href.split('#')[0]!.split('?')[0]!
  try {
    if (navigator.share) {
      await navigator.share({ title: e.value.title, text: `${e.value.title} on Gofleeks`, url })
      return
    }
    await navigator.clipboard.writeText(url)
    shared.value = true
    setTimeout(() => { shared.value = false }, 2500)
  }
  catch { /* closed the share sheet, or copying is blocked */ }
}

// A message about the form goes as soon as the person changes what they typed.
watch(() => [form.name, form.email, form.whatsapp], () => { if (state.value === 'error') { state.value = 'idle'; message.value = '' } })

async function register() {
  if (state.value === 'sending') return
  if (!form.name.trim()) { state.value = 'error'; message.value = 'Please enter your name.'; return }
  if (!cleanEmail(form.email)) {
    state.value = 'error'; message.value = site.audition.badEmail; return
  }
  state.value = 'sending'
  message.value = ''
  try {
    result.value = await $fetch<Result>(`/api/events/${e.value.id}/register`, {
      method: 'POST',
      body: { ...form, name: form.name.trim(), email: form.email.trim(), startedAt },
    })
    openId.value = null
    state.value = 'idle'
    emit('registered')
  }
  catch (err) {
    const x = err as { statusCode?: number, data?: { statusMessage?: string } }
    state.value = 'error'
    message.value = x.statusCode && [404, 409, 422, 429, 503].includes(x.statusCode) && x.data?.statusMessage ? x.data.statusMessage : copy.error
  }
}

defineExpose({ open: () => { if (!ended.value && !result.value) openId.value = e.value.id } })
</script>

<template>
  <component
    :is="page ? 'div' : 'li'"
    :class="[plain ? 'plain' : 'ticket', { row: list, feature, open: isOpen, page, ended, 'has-poster': !!poster && !plain }]"
  >
    <component :is="more ? 'a' : 'div'" v-if="list" :href="more ?? undefined" class="art" :tabindex="more ? -1 : undefined" aria-hidden="true">
      <img
        v-if="poster && posterState !== 'failed'" :src="poster" alt="" decoding="async" :class="{ waiting: posterState === 'loading' }"
        @load="posterState = 'ready'" @error="posterState = 'failed'"
      >
      <span v-else class="art-date">
        <span>{{ running ? copy.until : parts.weekday }}</span>
        <span class="art-day display">{{ parts.day }} {{ parts.month }}</span>
      </span>
    </component>
    <div v-else-if="!plain" class="date" aria-hidden="true">
      <span class="wd">{{ parts.weekday }}</span>
      <span class="day display">{{ parts.day }}</span>
      <span class="mo">{{ parts.month }}</span>
    </div>

    <div class="body">
      <p v-if="plain" class="status">
        <span v-if="!ended && !page" class="free">{{ copy.free }}</span>
        <span>{{ countdown }}</span>
        <span v-if="fillingFast" class="hot-text">{{ copy.fillingFast }}</span>
      </p>
      <div v-else class="chips">
        <span v-if="!ended" class="chip lemon">{{ copy.free }}</span>
        <span class="chip" :class="{ over: ended }">{{ countdown }}</span>
        <span v-if="fillingFast" class="chip hot">{{ copy.fillingFast }}</span>
      </div>
      <component :is="page ? 'h1' : list ? 'h2' : 'h3'" class="event-title display">
        <a v-if="more" :href="more" class="title-link">{{ e.title }}</a>
        <template v-else>{{ e.title }}</template>
      </component>
      <dl v-if="page" class="rows">
        <div><dt>{{ copy.whenLabel }}</dt><dd>{{ when }}</dd></div>
        <div><dt>{{ copy.whereLabel }}</dt><dd>{{ e.venue }}</dd></div>
        <div v-if="!ended"><dt>{{ copy.entryLabel }}</dt><dd>{{ copy.entryFree }}</dd></div>
      </dl>
      <p v-else-if="list" class="facts">
        <span class="facts-when">{{ when }}</span>
        <span>{{ e.venue }}</span>
      </p>
      <p v-else class="meta">
        <span class="line">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="1.8" /><path d="M10 6v4.2l2.8 1.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
          {{ when }}
        </span>
        <span class="line">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M10 18s6-5.4 6-10a6 6 0 1 0-12 0c0 4.6 6 10 6 10z" fill="none" stroke="currentColor" stroke-width="1.8" /><circle cx="10" cy="8" r="2.2" fill="currentColor" /></svg>
          {{ e.venue }}
        </span>
      </p>
    </div>

    <a v-if="poster && !plain" :href="more ?? undefined" class="thumb" :tabindex="more ? -1 : undefined" aria-hidden="true">
      <img :src="poster" alt="" loading="lazy" decoding="async">
    </a>

    <div :class="plain ? 'aside' : 'stub'">
      <p v-if="ended" class="spots">{{ copy.ended }}</p>
      <p v-else-if="e.full" class="spots">{{ copy.full }}</p>
      <p v-else-if="e.spotsLeft !== null" class="spots"><strong>{{ copy.spotsLeft(e.spotsLeft) }}</strong></p>

      <div v-if="result" class="pass" role="status">
        <p v-if="audition && !result.created">{{ site.audition.alreadyApplied }}</p>
        <p v-else>{{ audition && result.status === 'confirmed' ? site.audition.done : result.status === 'confirmed' ? copy.confirmed : copy.waitlisted }}</p>
        <p v-if="!result.created && !audition" class="small">{{ copy.again }}</p>
        <p v-if="!audition || result.created" class="small">{{ result.emailed ? copy.emailed : copy.notEmailed }}</p>
      </div>

      <div class="actions">
        <a v-if="!result && !ended && applyHref" :href="applyHref" class="button">{{ copy.apply }}</a>
        <button
          v-else-if="!result && !ended"
          :id="`rsvp-btn-${e.id}`"
          class="button" type="button" :aria-expanded="isOpen" :aria-controls="`rsvp-${e.id}`"
          @click="toggle"
        >
          {{ isOpen ? copy.close : audition ? copy.apply : e.full ? copy.openFull : copy.open }}
        </button>
        <a v-if="more" :href="more" :class="plain ? 'quiet' : 'button ghost'">
          {{ copy.seeMore }}<span class="sr-only">: {{ e.title }}</span>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h9M8.5 4 12.5 8l-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </a>
        <button
          v-if="!ended"
          :class="plain ? 'quiet' : 'button ghost'" type="button" :aria-expanded="calendarOpen" :aria-controls="`cal-${e.id}`"
          @click="calendarOpen = !calendarOpen"
        >
          <svg v-if="!plain" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><rect x="2.5" y="4" width="15" height="13" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8" /><path d="M2.5 8.5h15M6.5 2.5v3M13.5 2.5v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
          {{ copy.addToCalendar }}
          <svg class="chev" :class="{ up: calendarOpen }" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
        <button v-if="page" class="quiet" type="button" @click="share">
          {{ shared ? copy.copied : copy.share }}
        </button>
      </div>
      <p v-if="page" class="sr-only" role="status">{{ shared ? copy.copied : '' }}</p>
      <Transition name="cal">
        <ul v-if="calendarOpen && !ended" :id="`cal-${e.id}`" class="cal" :aria-label="copy.addToCalendar">
          <li v-for="c in calendarLinks" :key="c.key">
            <a
              class="cal-link" :class="c.key" :href="c.href"
              :target="c.external ? '_blank' : undefined" :rel="c.external ? 'noopener noreferrer' : undefined"
              @click="calendarOpen = false"
            >
              <span class="cal-dot" aria-hidden="true" />{{ c.label }}<span v-if="c.external" class="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </Transition>
    </div>

    <AuditionForm v-if="audition && isOpen && !result && !ended" :event="e" :flat="plain" class="audition-slot" @done="auditionDone" />
    <form
      v-else-if="isOpen && !result && !ended" :id="`rsvp-${e.id}`" class="form" method="post" novalidate
      :aria-label="`Register for ${e.title}`" @submit.prevent="register"
    >
      <div class="field-row">
        <div class="f-field">
          <label :for="`n-${e.id}`">{{ copy.name }}</label>
          <input :id="`n-${e.id}`" v-model="form.name" class="input" autocomplete="name" maxlength="100" required>
        </div>
        <div class="f-field">
          <label :for="`e-${e.id}`">{{ copy.email }}</label>
          <input :id="`e-${e.id}`" v-model="form.email" class="input" type="email" inputmode="email" autocomplete="email" maxlength="254" required>
        </div>
        <div class="f-field">
          <label :for="`w-${e.id}`">{{ copy.whatsapp }}</label>
          <input :id="`w-${e.id}`" v-model="form.whatsapp" class="input" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" :aria-describedby="`wh-${e.id}`">
          <p :id="`wh-${e.id}`" class="small">{{ copy.whatsappHint }}</p>
        </div>
      </div>
      <label class="check"><input v-model="form.updatesOptIn" type="checkbox"> {{ copy.updates }}</label>
      <div class="trap" aria-hidden="true">
        <label :for="`site-${e.id}`">Website</label>
        <input :id="`site-${e.id}`" v-model="form.website" type="text" tabindex="-1" autocomplete="off">
      </div>
      <p class="bad" role="alert">{{ state === 'error' ? message : '' }}</p>
      <button class="button" type="submit" :disabled="state === 'sending'">
        {{ state === 'sending' ? copy.sending : e.full ? copy.submitFull : copy.submit }}
      </button>
    </form>
  </component>
</template>

<style scoped>
.ticket {
  --cut: 12px;
  position: relative; display: grid; grid-template-columns: auto 1fr; gap: 18px 20px; align-content: start;
  padding: 24px; border-radius: 28px; color: var(--pale);
  background: linear-gradient(160deg, rgba(243, 248, 220, .1), rgba(243, 248, 220, .03));
  border: 1px solid rgba(243, 248, 220, .18);
  box-shadow: inset 0 1px 0 rgba(243, 248, 220, .18), 0 30px 60px rgba(0, 0, 0, .25);
  transition: transform .4s var(--ease-out), border-color .3s;
}
/* With a poster, the whole poster sits at the end of the first row, never cropped. */
.has-poster { grid-template-columns: auto minmax(0, 1fr) auto; }
.feature { grid-column: 1 / -1; }
.ticket:hover { transform: translateY(-4px); border-color: rgba(214, 242, 58, .45); }
.ended .date { background: rgba(243, 248, 220, .2); color: var(--pale); box-shadow: none; }

.date {
  display: grid; justify-items: center; align-content: center; gap: 2px; align-self: start;
  min-width: 84px; padding: 12px 10px; border-radius: 20px;
  background: var(--lemon); color: var(--bottle); text-transform: uppercase; font-weight: 800;
  box-shadow: 0 10px 24px rgba(214, 242, 58, .18);
}
.wd, .mo { font-size: 13px; letter-spacing: .12em; }
.day { font-size: 52px; font-weight: 900; font-stretch: 75%; line-height: .85; }

.body { display: grid; gap: 12px; align-content: start; min-width: 0; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip { padding: 5px 12px; border-radius: 999px; font-size: 13px; font-weight: 700; border: 1px solid rgba(243, 248, 220, .3); }
.chip.lemon { background: var(--lemon); color: var(--bottle); border-color: var(--lemon); }
.chip.hot { background: var(--orchid); color: var(--bottle); border-color: var(--orchid); }
.chip.over { background: rgba(243, 248, 220, .14); }
.event-title { margin: 0; color: var(--lemon); font-weight: 900; font-stretch: 80%; font-size: clamp(30px, 3vw, 40px); line-height: .95; overflow-wrap: anywhere; }
.title-link { color: inherit; text-decoration: none; }
.title-link:hover { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 6px; }
.meta { display: grid; gap: 6px; margin: 0; }
.line { display: flex; gap: 10px; align-items: flex-start; }
.line svg { flex: none; margin-top: 4px; opacity: .8; }

.thumb {
  display: block; width: 150px; align-self: start; border-radius: 18px; overflow: hidden;
  background: rgba(0, 0, 0, .25); border: 1px solid rgba(243, 248, 220, .2);
  box-shadow: 0 14px 30px rgba(0, 0, 0, .3); transform: rotate(2deg); transition: transform .4s var(--ease-out);
}
.ticket:hover .thumb { transform: rotate(0deg) scale(1.03); }
.thumb img { width: 100%; height: auto; display: block; }

/* The tear-off stub: a dashed perforation with a notch cut from each side. */
.stub {
  grid-column: 1 / -1; position: relative; display: grid; gap: 14px;
  margin-inline: -24px; padding: 20px 24px 0; border-top: 2px dashed rgba(243, 248, 220, .22);
}
.stub::before, .stub::after {
  content: ''; position: absolute; top: calc(var(--cut) * -1 - 1px); width: calc(var(--cut) * 2); height: calc(var(--cut) * 2);
  border-radius: 50%; background: var(--notch-bg, var(--bottle));
}
.stub::before { left: calc(var(--cut) * -1 - 1px); }
.stub::after { right: calc(var(--cut) * -1 - 1px); }
.spots { margin: 0; color: var(--lemon); }
.actions { display: flex; gap: 10px; flex-wrap: wrap; }

/* The first card leads, as a wide boarding-pass style ticket. */
@media (min-width: 900px) {
  .feature {
    grid-template-columns: auto minmax(0, 1fr) minmax(260px, 320px); gap: 0 clamp(24px, 3vw, 44px);
    padding: clamp(28px, 3vw, 44px);
    background:
      radial-gradient(120% 140% at 0% 0%, rgba(214, 242, 58, .16), transparent 55%),
      linear-gradient(160deg, rgba(243, 248, 220, .12), rgba(243, 248, 220, .03));
    border-color: rgba(214, 242, 58, .35);
  }
  .feature.has-poster { grid-template-columns: auto minmax(0, 1fr) auto minmax(260px, 320px); }
  .feature .thumb { width: clamp(240px, 22vw, 340px); margin-left: 8px; transform: none; }
  .feature .date { min-width: 128px; padding: 22px 16px; border-radius: 26px; }
  .feature .day { font-size: 92px; }
  .feature .wd, .feature .mo { font-size: 15px; }
  .feature .event-title { font-size: clamp(44px, 5vw, 76px); }
  .feature .stub {
    grid-column: auto; margin: calc(clamp(28px, 3vw, 44px) * -1) 0; padding: clamp(28px, 3vw, 44px) 0 clamp(28px, 3vw, 44px) clamp(24px, 3vw, 44px);
    border-top: 0; border-left: 2px dashed rgba(243, 248, 220, .22); align-content: center;
  }
  .feature .stub::before, .feature .stub::after { left: calc(var(--cut) * -1 - 1px); right: auto; }
  .feature .stub::before { top: calc(var(--cut) * -1 - 1px); }
  .feature .stub::after { top: auto; bottom: calc(var(--cut) * -1 - 1px); }
  .feature .stub .button { justify-self: stretch; justify-content: center; }
  .feature .actions { flex-direction: column; }
  .feature .spots { font-size: 22px; font-family: var(--display); font-stretch: 80%; }
}

/* ---------- Events page row, and the shared plain look ----------
   The poster is shown whole, whatever its shape, and takes up to 58% of the row. */
.row {
  display: grid; grid-template-columns: fit-content(58%) minmax(0, 1fr); grid-template-rows: auto 1fr;
  column-gap: clamp(32px, 4vw, 64px); row-gap: 28px; padding-block: clamp(36px, 4vw, 56px); border-top: 1px solid rgba(243, 248, 220, .2);
}
.art { grid-row: 1 / 3; align-self: start; display: block; min-width: 0; color: inherit; text-decoration: none; }
.art img { display: block; max-width: 100%; width: auto; height: auto; max-height: min(820px, 90svh); border-radius: 14px; }
.art img.waiting, .art-date { width: 900px; max-width: 100%; aspect-ratio: 1600 / 627; background: rgba(243, 248, 220, .07); }
.art-date { display: grid; align-content: center; gap: 10px; padding: clamp(20px, 3vw, 44px); border-radius: 14px; font-weight: 700; }
.art-day { color: var(--lemon); font-weight: 900; font-stretch: 70%; font-size: clamp(56px, 9vw, 128px); line-height: .82; white-space: nowrap; }
.plain .body { gap: 14px; }
.status { display: flex; flex-wrap: wrap; gap: 4px 18px; margin: 0; font-weight: 700; }
.free { color: var(--lemon); }
.hot-text { color: var(--orchid); }
.plain .event-title { color: var(--pale); font-stretch: 72%; font-size: clamp(40px, 4.6vw, 68px); line-height: .92; text-wrap: balance; }
.facts { display: grid; gap: 2px; margin: 0; }
.facts-when { font-weight: 700; }
.facts span:last-child { opacity: .82; text-wrap: pretty; }
.aside { align-self: start; display: grid; gap: 14px; min-width: 0; }
.plain .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 26px; }
.plain .actions .button { width: auto; padding-inline: 34px; }
.quiet {
  display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0; border: 0; background: none; cursor: pointer;
  color: var(--pale); font: inherit; font-weight: 700; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 6px;
}
.quiet:hover { color: var(--lemon); }
.plain .cal { display: flex; flex-wrap: wrap; }
.plain .cal-link { white-space: nowrap; }
.plain .form { margin-top: 8px; background: none; border: 0; border-top: 1px solid rgba(243, 248, 220, .2); border-radius: 0; padding: 28px 0 0; }
@media (max-width: 899px) {
  .row { grid-template-columns: minmax(0, 1fr); grid-template-rows: none; row-gap: 22px; padding-block: 28px 36px; }
  .art { grid-row: auto; }
  .art img { max-height: 70svh; }
  .art img.waiting, .art-date { width: 100%; }
}
@media (max-width: 599px) {
  .plain .event-title { font-size: clamp(38px, 11.5vw, 54px); }
  .plain .actions { justify-content: space-between; }
  .page { gap: 24px; }
  .page .event-title { font-size: clamp(44px, 16vw, 72px); line-height: .88; }
  .plain .form { margin-inline: 0; padding: 24px 0 0; }
  .plain .actions .button { width: 100%; }
  .plain .cal { display: grid; }
}

/* The event page's side panel: the same plain look, stacked. */
.page { display: grid; gap: 28px; }
.page .status { font-weight: 400; opacity: .82; }
.page .rows { margin-top: 10px; }
.page .spots { color: inherit; font-weight: 700; }
.page .cal-dot { display: none; }

/* ---------- Calendar choice ---------- */
.chev { transition: transform .25s var(--ease-out); }
.chev.up { transform: rotate(180deg); }
.cal { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 130px), 1fr)); }
.cal-link {
  display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 48px; padding: 0 16px;
  border-radius: 16px; text-decoration: none; font-weight: 700; color: var(--pale);
  background: rgba(243, 248, 220, .08); border: 1px solid rgba(243, 248, 220, .2);
  transition: background .2s, border-color .2s, transform .2s var(--ease-out);
}
.cal-link:hover { background: rgba(214, 242, 58, .14); border-color: var(--lemon); transform: translateY(-1px); }
.cal-dot { width: 10px; height: 10px; border-radius: 50%; flex: none; }
.google .cal-dot { background: var(--sky); }
.apple .cal-dot { background: var(--pale); }
.outlook .cal-dot { background: var(--orchid); }
.cal-enter-active { transition: opacity .3s var(--ease-out), transform .35s var(--ease-out); }
.cal-leave-active { transition: opacity .15s; }
.cal-enter-from { opacity: 0; transform: translateY(-8px); }
.cal-leave-to { opacity: 0; }

.audition-slot { grid-column: 1 / -1; }
/* ---------- Pass, form and buttons ---------- */
.pass {
  padding: 16px 18px; border-radius: 18px; background: rgba(214, 242, 58, .12);
  border: 1px solid rgba(214, 242, 58, .35); animation: pass-in .6s var(--ease-out) both;
}
@keyframes pass-in { from { opacity: 0; transform: translateY(10px) scale(.97); } }
.pass p { margin: 0 0 6px; }

.form {
  grid-column: 1 / -1; display: grid; gap: 12px; margin-top: 4px; padding: 22px; border-radius: 20px;
  background: rgba(0, 0, 0, .18); border: 1px solid rgba(243, 248, 220, .14);
  animation: pass-in .45s var(--ease-out) both;
}
.field-row { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); }
.f-field { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; align-content: start; min-width: 0; }
.form label { font-weight: 600; }
.input { width: 100%; min-width: 0; min-height: 48px; padding: 0 16px; border-radius: 14px; border: 1px solid rgba(243, 248, 220, .35); background: rgba(243, 248, 220, .06); color: var(--pale); font: inherit; }
.input:focus { border-color: var(--lemon); outline: none; box-shadow: 0 0 0 3px rgba(214, 242, 58, .3); }
.check { display: flex; gap: 10px; align-items: center; font-weight: 400 !important; min-height: 44px; }
.check input { width: 20px; height: 20px; accent-color: var(--lemon); }
.button {
  display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 24px; border: 0; border-radius: 999px; cursor: pointer;
  background: var(--lemon); color: var(--bottle); font: inherit; font-weight: 700; justify-self: start; text-decoration: none;
  transition: transform .2s var(--ease-out), box-shadow .2s;
}
.button:hover { transform: translateY(-1px); box-shadow: 0 10px 24px rgba(214, 242, 58, .25); }
.button.ghost { background: transparent; color: var(--pale); border: 1px solid rgba(243, 248, 220, .45); }
.button.ghost:hover { border-color: var(--pale); box-shadow: none; }
.button:disabled { opacity: .6; cursor: progress; }
.small { font-size: 15px; opacity: .8; margin: 0; }
.bad { color: var(--orchid); font-weight: 600; margin: 0; }
.bad:empty { display: none; }
.trap { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }

/* Phones: one column. The date becomes a strip above the title, and buttons go full width. */
@media (max-width: 599px) {
  .ticket { grid-template-columns: minmax(0, 1fr); gap: 16px; padding: 20px; border-radius: 24px; }
  .has-poster { grid-template-columns: minmax(0, 1fr) auto; }
  .has-poster .date { grid-column: 1; }
  .has-poster .body { grid-column: 1 / -1; }
  .has-poster .date { grid-row: 2; }
  .has-poster .body { grid-row: 3; }
  .has-poster .thumb { grid-column: 1 / -1; grid-row: 1; width: 100%; border-radius: 16px; transform: none; }
  .ticket:hover, .ticket:hover .thumb { transform: none; }
  .date {
    display: flex; align-items: baseline; justify-content: flex-start; gap: 10px;
    min-width: 0; width: fit-content; padding: 8px 16px; border-radius: 999px;
  }
  .day, .feature .day { font-size: 30px; }
  .wd, .mo { font-size: 13px; }
  .event-title, .feature .event-title { font-size: clamp(30px, 9vw, 42px); }
  .stub { margin-inline: -20px; padding: 18px 20px 0; }
  .actions { display: grid; grid-template-columns: minmax(0, 1fr); }
  .actions .button { justify-content: center; width: 100%; }
  .form { padding: 16px; margin-inline: -4px; }
  .cal { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .pass, .form { animation: none; }
  .chev, .cal-link, .thumb { transition: none; }
  .ticket, .button { transition: none; }
}
</style>
