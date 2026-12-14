<script setup lang="ts">
import { site } from '~/content/site'
import type { DriftBlob } from '~/types/drift'
import type { SiteEvent } from '~/composables/useSiteEvents'

type Result = { code: string, status: 'confirmed' | 'waitlisted', created: boolean, emailed: boolean }

const copy = site.events
const { events, openId, load } = useSiteEvents()
const now = ref(new Date())
const form = reactive({ name: '', email: '', whatsapp: '', updatesOptIn: false, website: '' })
const state = ref<'idle' | 'sending' | 'error'>('idle')
const message = ref('')
const results = reactive<Record<string, Result>>({})
let startedAt = 0

// The cancel link from a ticket email: ?cancel=… asks before it cancels anything.
const cancelToken = ref('')
const cancelState = ref<'ask' | 'sending' | 'done' | 'error'>('ask')
const cancelMessage = ref('')

const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: copy.timeZone, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
})
const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: copy.timeZone, hour: 'numeric', minute: '2-digit' })
const when = (e: SiteEvent) =>
  `${fmt.format(new Date(e.startsAt))}${e.endsAt ? `–${timeFmt.format(new Date(e.endsAt))}` : ''}, ${copy.timeZoneLabel}`

onMounted(async () => {
  const token = new URLSearchParams(location.search).get('cancel')
  if (token && /^[A-Za-z0-9_-]{20,100}$/.test(token)) cancelToken.value = token
  now.value = new Date()
  await load()
})

// The header notice can open an event's form; reset the form state whenever one opens.
watch(openId, (id) => {
  if (!id) return
  state.value = 'idle'
  message.value = ''
  startedAt = Date.now()
})

const blobs: DriftBlob[] = [
  { left: '-10%', top: '-20%', size: '620px', color: '#4E8A2E', dx: '160px', dy: '80px', duration: 19, opacity: .45 },
  { left: '78%', top: '40%', size: '520px', color: '#D6F23A', dx: '-140px', dy: '-60px', duration: 16, opacity: .16 },
  { left: '40%', top: '75%', size: '420px', color: '#E2A8DC', dx: '80px', dy: '-90px', duration: 21, opacity: .14 },
]
const parts = (e: SiteEvent) => dateParts(e.startsAt, copy.timeZone)
const countdown = (e: SiteEvent) => copy.countdown(daysUntil(e.startsAt, copy.timeZone, now.value))
const fillingFast = (e: SiteEvent) => !e.full && e.spotsLeft !== null && e.spotsLeft <= 20

// Add to calendar opens a small choice of calendars in place: Google and Outlook open with the
// event filled in, Apple opens the Calendar app's add sheet. Nothing is downloaded.
const calendarFor = ref<string | null>(null)
const toggleCalendar = (e: SiteEvent) => { calendarFor.value = calendarFor.value === e.id ? null : e.id }
const calendarLinks = (e: SiteEvent) => [
  { key: 'google', label: copy.calendarGoogle, href: googleCalendarUrl(e), external: true },
  { key: 'apple', label: copy.calendarApple, href: `/api/events/${e.id}/calendar`, external: false },
  { key: 'outlook', label: copy.calendarOutlook, href: outlookCalendarUrl(e), external: true },
]
function onKey(ev: KeyboardEvent) { if (ev.key === 'Escape') calendarFor.value = null }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

function open(e: SiteEvent) {
  openId.value = openId.value === e.id ? null : e.id
}

async function register(e: SiteEvent) {
  if (state.value === 'sending') return
  if (!form.name.trim()) { state.value = 'error'; message.value = 'Please enter your name.'; return }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
    state.value = 'error'; message.value = site.waitlist.invalid; return
  }
  state.value = 'sending'
  message.value = ''
  try {
    const r = await $fetch<Result>(`/api/events/${e.id}/register`, {
      method: 'POST',
      body: { ...form, name: form.name.trim(), email: form.email.trim(), startedAt },
    })
    results[e.id] = r
    openId.value = null
    state.value = 'idle'
  }
  catch (err) {
    const x = err as { statusCode?: number, statusMessage?: string }
    state.value = 'error'
    message.value = x.statusCode && [404, 409, 422, 429, 503].includes(x.statusCode) && x.statusMessage ? x.statusMessage : copy.error
  }
}

async function cancel() {
  cancelState.value = 'sending'
  try {
    const r = await $fetch<{ eventTitle: string }>('/api/events/cancel', { method: 'POST', body: { token: cancelToken.value } })
    cancelState.value = 'done'
    cancelMessage.value = copy.cancelled(r.eventTitle)
  }
  catch (err) {
    const x = err as { statusCode?: number, statusMessage?: string }
    cancelState.value = 'error'
    cancelMessage.value = x.statusCode && [404, 429].includes(x.statusCode) && x.statusMessage ? x.statusMessage : copy.error
  }
  // Drop the token from the address as soon as there is an answer, then refresh the spots left.
  history.replaceState(null, '', location.pathname + location.hash)
  if (cancelState.value === 'done') void load(true)
}

function keep() {
  cancelToken.value = ''
  history.replaceState(null, '', location.pathname + location.hash)
}
</script>

<template>
  <section v-if="events.length || cancelToken" id="events" class="events" aria-labelledby="events-title">
    <DriftField :blobs="blobs" />
    <div class="wrap inner">
      <header class="head">
        <p class="eyebrow"><span class="live" aria-hidden="true" />{{ copy.eyebrow }}</p>
        <h2 id="events-title" class="display title">{{ copy.heading }}</h2>
        <p class="intro">{{ copy.intro }}</p>
      </header>

      <div v-if="cancelToken" class="panel cancel" role="region" aria-label="Cancel your spot">
        <template v-if="cancelState === 'done' || cancelState === 'error'">
          <p :class="cancelState === 'done' ? 'ok' : 'bad'" role="status">{{ cancelMessage }}</p>
        </template>
        <template v-else>
          <p>{{ copy.cancelAsk }}</p>
          <div class="actions">
            <button class="button" type="button" :disabled="cancelState === 'sending'" @click="cancel">{{ copy.cancelYes }}</button>
            <button class="button ghost" type="button" @click="keep">{{ copy.cancelNo }}</button>
          </div>
        </template>
      </div>

      <ul class="list">
        <li v-for="(e, i) in events" :key="e.id" class="ticket" :class="{ feature: i === 0, open: openId === e.id }">
          <div class="date" aria-hidden="true">
            <span class="wd">{{ parts(e).weekday }}</span>
            <span class="day display">{{ parts(e).day }}</span>
            <span class="mo">{{ parts(e).month }}</span>
          </div>

          <div class="body">
            <div class="chips">
              <span class="chip lemon">{{ copy.free }}</span>
              <span class="chip">{{ countdown(e) }}</span>
              <span v-if="fillingFast(e)" class="chip hot">{{ copy.fillingFast }}</span>
            </div>
            <h3 class="event-title display">{{ e.title }}</h3>
            <p class="meta">
              <span class="line">
                <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="1.8" /><path d="M10 6v4.2l2.8 1.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
                {{ when(e) }}
              </span>
              <span class="line">
                <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M10 18s6-5.4 6-10a6 6 0 1 0-12 0c0 4.6 6 10 6 10z" fill="none" stroke="currentColor" stroke-width="1.8" /><circle cx="10" cy="8" r="2.2" fill="currentColor" /></svg>
                {{ e.venue }}
              </span>
            </p>
            <p v-if="e.description" class="desc">{{ e.description }}</p>
          </div>

          <div class="stub">
            <p v-if="e.full" class="spots">{{ copy.full }}</p>
            <p v-else-if="e.spotsLeft !== null" class="spots"><strong>{{ copy.spotsLeft(e.spotsLeft) }}</strong></p>

            <div v-if="results[e.id]" class="pass" role="status">
              <template v-if="results[e.id]!.status === 'confirmed'">
                <p>{{ copy.confirmed }}</p>
                <p class="code-line"><span class="code-label">{{ copy.codeLabel }}</span> <strong class="code">{{ results[e.id]!.code }}</strong></p>
              </template>
              <p v-else>{{ copy.waitlisted }}</p>
              <p v-if="!results[e.id]!.created" class="small">{{ copy.again }}</p>
              <p class="small">{{ results[e.id]!.emailed ? copy.emailed : copy.notEmailed }}</p>
            </div>

            <div class="actions">
              <button
                v-if="!results[e.id]"
                class="button" type="button" :aria-expanded="openId === e.id" :aria-controls="`rsvp-${e.id}`"
                @click="open(e)"
              >
                {{ openId === e.id ? copy.close : e.full ? copy.openFull : copy.open }}
              </button>
              <button
                class="button ghost" type="button" :aria-expanded="calendarFor === e.id" :aria-controls="`cal-${e.id}`"
                @click="toggleCalendar(e)"
              >
                <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><rect x="2.5" y="4" width="15" height="13" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8" /><path d="M2.5 8.5h15M6.5 2.5v3M13.5 2.5v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
                {{ copy.addToCalendar }}
                <svg class="chev" :class="{ up: calendarFor === e.id }" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </button>
            </div>
            <Transition name="cal">
              <ul v-if="calendarFor === e.id" :id="`cal-${e.id}`" class="cal" :aria-label="copy.addToCalendar">
                <li v-for="c in calendarLinks(e)" :key="c.key">
                  <a
                    class="cal-link" :class="c.key" :href="c.href"
                    :target="c.external ? '_blank' : undefined" :rel="c.external ? 'noopener noreferrer' : undefined"
                    @click="calendarFor = null"
                  >
                    <span class="cal-dot" aria-hidden="true" />{{ c.label }}<span v-if="c.external" class="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              </ul>
            </Transition>
          </div>

          <form
            v-if="openId === e.id && !results[e.id]" :id="`rsvp-${e.id}`" class="form" method="post" novalidate
            :aria-label="`Register for ${e.title}`" @submit.prevent="register(e)"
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
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.events { position: relative; overflow: hidden; background: var(--bottle); color: var(--pale); isolation: isolate; }
.inner { position: relative; padding-block: clamp(80px, 9vw, 140px); }

/* ---------- Heading ---------- */
.head { display: grid; gap: 14px; margin-bottom: clamp(32px, 4vw, 52px); }
.eyebrow {
  display: inline-flex; align-items: center; gap: 10px; width: fit-content;
  padding: 7px 14px; border-radius: 999px; border: 1px solid rgba(243, 248, 220, .25);
  font-weight: 700; font-size: 14px; letter-spacing: .08em; text-transform: uppercase;
}
.live { width: 9px; height: 9px; border-radius: 50%; background: var(--lemon); box-shadow: 0 0 0 0 rgba(214, 242, 58, .6); animation: live 2s infinite; }
@keyframes live { 70% { box-shadow: 0 0 0 10px rgba(214, 242, 58, 0); } 100% { box-shadow: 0 0 0 0 rgba(214, 242, 58, 0); } }
.title { color: var(--lemon); font-weight: 900; font-stretch: 70%; font-size: clamp(52px, 8.5vw, 128px); line-height: .86; margin: 0; }
.intro { max-width: 34em; opacity: .85; }

/* ---------- Tickets ---------- */
.list { list-style: none; padding: 0; margin: 0; display: grid; gap: 20px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr)); }
.ticket {
  --cut: 12px;
  position: relative; display: grid; grid-template-columns: auto 1fr; gap: 18px 20px; align-content: start;
  padding: 24px; border-radius: 28px;
  background: linear-gradient(160deg, rgba(243, 248, 220, .1), rgba(243, 248, 220, .03));
  border: 1px solid rgba(243, 248, 220, .18);
  box-shadow: inset 0 1px 0 rgba(243, 248, 220, .18), 0 30px 60px rgba(0, 0, 0, .25);
  transition: transform .4s var(--ease-out), border-color .3s;
}
/* The lead ticket spans the row at every width. */
.feature { grid-column: 1 / -1; }
.ticket:hover { transform: translateY(-4px); border-color: rgba(214, 242, 58, .45); }

.date {
  display: grid; justify-items: center; align-content: center; gap: 2px;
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
.event-title { margin: 0; color: var(--lemon); font-weight: 900; font-stretch: 80%; font-size: clamp(30px, 3vw, 40px); line-height: .95; overflow-wrap: anywhere; }
.meta { display: grid; gap: 6px; margin: 0; }
.line { display: flex; gap: 10px; align-items: flex-start; }
.line svg { flex: none; margin-top: 4px; opacity: .8; }
.desc { margin: 0; opacity: .85; }

/* The tear-off stub: a dashed perforation with a notch cut from each side. */
.stub {
  grid-column: 1 / -1; position: relative; display: grid; gap: 14px;
  margin-inline: -24px; padding: 20px 24px 0; border-top: 2px dashed rgba(243, 248, 220, .22);
}
.stub::before, .stub::after {
  content: ''; position: absolute; top: calc(var(--cut) * -1 - 1px); width: calc(var(--cut) * 2); height: calc(var(--cut) * 2);
  border-radius: 50%; background: var(--bottle);
}
.stub::before { left: calc(var(--cut) * -1 - 1px); }
.stub::after { right: calc(var(--cut) * -1 - 1px); }
.spots { margin: 0; color: var(--lemon); }
.actions { display: flex; gap: 10px; flex-wrap: wrap; }

/* The first event leads, as a wide boarding-pass style ticket. */
@media (min-width: 900px) {
  .feature {
    grid-column: 1 / -1;
    grid-template-columns: auto minmax(0, 1fr) minmax(260px, 320px); gap: 0 clamp(24px, 3vw, 44px);
    padding: clamp(28px, 3vw, 44px);
    background:
      radial-gradient(120% 140% at 0% 0%, rgba(214, 242, 58, .16), transparent 55%),
      linear-gradient(160deg, rgba(243, 248, 220, .12), rgba(243, 248, 220, .03));
    border-color: rgba(214, 242, 58, .35);
  }
  .feature .date { min-width: 128px; padding: 22px 16px; border-radius: 26px; align-self: start; }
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

/* ---------- Pass, form and buttons ---------- */
.panel { padding: 26px 28px; border-radius: 24px; background: rgba(243, 248, 220, .06); border: 1px solid rgba(243, 248, 220, .18); display: grid; gap: 12px; }
.cancel { margin-bottom: 20px; }
.pass {
  padding: 16px 18px; border-radius: 18px; background: rgba(214, 242, 58, .12);
  border: 1px solid rgba(214, 242, 58, .35); animation: pass-in .6s var(--ease-out) both;
}
@keyframes pass-in { from { opacity: 0; transform: translateY(10px) scale(.97); } }
.pass p { margin: 0 0 6px; }
.code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 30px; letter-spacing: .14em; color: var(--lemon); }
.code-label { opacity: .8; }

.form {
  grid-column: 1 / -1; display: grid; gap: 12px; margin-top: 4px; padding: 22px; border-radius: 20px;
  background: rgba(0, 0, 0, .18); border: 1px solid rgba(243, 248, 220, .14);
  animation: pass-in .45s var(--ease-out) both;
}
.field-row { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); }
.f-field { display: grid; gap: 6px; align-content: start; }
.form label { font-weight: 600; }
.input { min-height: 48px; padding: 0 16px; border-radius: 14px; border: 1px solid rgba(243, 248, 220, .35); background: rgba(243, 248, 220, .06); color: var(--pale); font: inherit; }
.input:focus { border-color: var(--lemon); outline: none; box-shadow: 0 0 0 3px rgba(214, 242, 58, .3); }
.check { display: flex; gap: 10px; align-items: center; font-weight: 400 !important; min-height: 44px; }
.check input { width: 20px; height: 20px; accent-color: var(--lemon); }
.button {
  display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 24px; border: 0; border-radius: 999px; cursor: pointer;
  background: var(--lemon); color: var(--bottle); font: inherit; font-weight: 700; justify-self: start;
  transition: transform .2s var(--ease-out), box-shadow .2s;
}
.button:hover { transform: translateY(-1px); box-shadow: 0 10px 24px rgba(214, 242, 58, .25); }
.button.ghost { background: transparent; color: var(--pale); border: 1px solid rgba(243, 248, 220, .45); }
.button.ghost:hover { border-color: var(--pale); box-shadow: none; }
.button:disabled { opacity: .6; cursor: progress; }
.small { font-size: 15px; opacity: .8; margin: 0; }
.ok { color: var(--lemon); font-weight: 600; margin: 0; }
.bad { color: var(--orchid); font-weight: 600; margin: 0; }
.bad:empty { display: none; }
.trap { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }

/* Phones: one column. The date becomes a strip above the title, and buttons go full width. */
@media (max-width: 599px) {
  .list { gap: 16px; }
  .ticket { grid-template-columns: minmax(0, 1fr); gap: 16px; padding: 20px; border-radius: 24px; }
  .ticket:hover { transform: none; }
  .date {
    display: flex; align-items: baseline; justify-content: flex-start; gap: 10px;
    min-width: 0; width: fit-content; padding: 8px 16px; border-radius: 999px;
  }
  .day, .feature .day { font-size: 30px; }
  .wd, .mo { font-size: 13px; }
  .event-title, .feature .event-title { font-size: clamp(30px, 9vw, 40px); }
  .stub { margin-inline: -20px; padding: 18px 20px 0; }
  .actions { display: grid; grid-template-columns: minmax(0, 1fr); }
  .actions .button { justify-content: center; width: 100%; }
  .form { padding: 16px; margin-inline: -4px; }
  .cal { grid-template-columns: minmax(0, 1fr); }
  .title { font-size: clamp(48px, 15vw, 72px); }
}
@media (prefers-reduced-motion: reduce) {
  .live, .pass, .form { animation: none; }
  .chev, .cal-link { transition: none; }
  .ticket, .button { transition: none; }
}
</style>
