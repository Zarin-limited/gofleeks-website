<script setup lang="ts">
import { site } from '~/content/site'

type SiteEvent = {
  id: string, title: string, description: string | null, venue: string,
  startsAt: string, endsAt: string | null, spotsLeft: number | null, full: boolean,
}
type Result = { code: string, status: 'confirmed' | 'waitlisted', created: boolean, emailed: boolean }

const copy = site.events
const events = ref<SiteEvent[]>([])
const openId = ref<string | null>(null)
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
  try {
    events.value = (await $fetch<{ items: SiteEvent[] }>('/api/events')).items ?? []
  }
  catch { /* no events section */ }
})

function open(e: SiteEvent) {
  openId.value = openId.value === e.id ? null : e.id
  state.value = 'idle'
  message.value = ''
  startedAt = Date.now()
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
    events.value = (await $fetch<{ items: SiteEvent[] }>('/api/events').catch(() => ({ items: events.value }))).items
  }
  catch (err) {
    const x = err as { statusCode?: number, statusMessage?: string }
    cancelState.value = 'error'
    cancelMessage.value = x.statusCode && [404, 429].includes(x.statusCode) && x.statusMessage ? x.statusMessage : copy.error
  }
  history.replaceState(null, '', location.pathname + location.hash)
}

function keep() {
  cancelToken.value = ''
  history.replaceState(null, '', location.pathname + location.hash)
}
</script>

<template>
  <section v-if="events.length || cancelToken" id="events" class="events" aria-labelledby="events-title">
    <div class="wrap inner">
      <h2 id="events-title" class="display title">{{ copy.heading }}</h2>
      <p class="intro">{{ copy.intro }}</p>

      <div v-if="cancelToken" class="card cancel" role="region" aria-label="Cancel your spot">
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
        <li v-for="e in events" :key="e.id" class="card">
          <h3 class="event-title">{{ e.title }}</h3>
          <p class="meta">{{ when(e) }}<br>{{ e.venue }}</p>
          <p v-if="e.description" class="desc">{{ e.description }}</p>
          <p v-if="e.full" class="spots">{{ copy.full }}</p>
          <p v-else-if="e.spotsLeft !== null" class="spots">{{ copy.spotsLeft(e.spotsLeft) }}</p>

          <div v-if="results[e.id]" class="ticket" role="status">
            <template v-if="results[e.id]!.status === 'confirmed'">
              <p>{{ copy.confirmed }}</p>
              <p class="code-line"><span class="code-label">{{ copy.codeLabel }}</span> <strong class="code">{{ results[e.id]!.code }}</strong></p>
            </template>
            <p v-else>{{ copy.waitlisted }}</p>
            <p v-if="!results[e.id]!.created" class="small">{{ copy.again }}</p>
            <p class="small">{{ results[e.id]!.emailed ? copy.emailed : copy.notEmailed }}</p>
          </div>

          <template v-else>
            <button
              class="button" type="button" :aria-expanded="openId === e.id" :aria-controls="`rsvp-${e.id}`"
              @click="open(e)"
            >
              {{ openId === e.id ? copy.close : e.full ? copy.openFull : copy.open }}
            </button>
            <form
              v-if="openId === e.id" :id="`rsvp-${e.id}`" class="form" method="post" novalidate
              :aria-label="`Register for ${e.title}`" @submit.prevent="register(e)"
            >
              <label :for="`n-${e.id}`">{{ copy.name }}</label>
              <input :id="`n-${e.id}`" v-model="form.name" class="input" autocomplete="name" maxlength="100" required>
              <label :for="`e-${e.id}`">{{ copy.email }}</label>
              <input :id="`e-${e.id}`" v-model="form.email" class="input" type="email" inputmode="email" autocomplete="email" maxlength="254" required>
              <label :for="`w-${e.id}`">{{ copy.whatsapp }}</label>
              <input :id="`w-${e.id}`" v-model="form.whatsapp" class="input" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" :aria-describedby="`wh-${e.id}`">
              <p :id="`wh-${e.id}`" class="small">{{ copy.whatsappHint }}</p>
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
          </template>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.events { background: var(--bottle); color: var(--pale); }
.inner { padding-block: clamp(72px, 8vw, 120px); }
.title { color: var(--lemon); font-weight: 900; font-stretch: 75%; font-size: clamp(44px, 6vw, 80px); line-height: .9; margin: 0; }
.intro { margin: 14px 0 28px; opacity: .85; }
.list { list-style: none; padding: 0; margin: 0; display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); }
.card { padding: 26px 28px; border-radius: 24px; background: rgba(243, 248, 220, .06); border: 1px solid rgba(243, 248, 220, .18); display: grid; gap: 12px; align-content: start; }
.cancel { margin-bottom: 16px; }
.event-title { margin: 0; font-size: 24px; font-weight: 800; color: var(--lemon); }
.meta, .desc, .spots { margin: 0; }
.spots { font-weight: 600; }
.form { display: grid; gap: 8px; }
.form label { font-weight: 600; }
.input { min-height: 48px; padding: 0 16px; border-radius: 14px; border: 1px solid rgba(243, 248, 220, .35); background: rgba(243, 248, 220, .06); color: var(--pale); font: inherit; }
.check { display: flex; gap: 10px; align-items: center; font-weight: 400 !important; min-height: 44px; }
.check input { width: 20px; height: 20px; }
.actions { display: flex; gap: 10px; flex-wrap: wrap; }
.button { min-height: 48px; padding: 0 24px; border: 0; border-radius: 999px; cursor: pointer; background: var(--lemon); color: var(--bottle); font: inherit; font-weight: 700; justify-self: start; }
.button.ghost { background: transparent; color: var(--pale); border: 1px solid rgba(243, 248, 220, .45); }
.button:disabled { opacity: .6; cursor: progress; }
.ticket { padding: 16px 18px; border-radius: 16px; background: rgba(214, 242, 58, .12); }
.ticket p { margin: 0 0 6px; }
.code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 30px; letter-spacing: .14em; color: var(--lemon); }
.code-label { opacity: .8; }
.small { font-size: 15px; opacity: .8; margin: 0; }
.ok { color: var(--lemon); font-weight: 600; margin: 0; }
.bad { color: var(--orchid); font-weight: 600; margin: 0; }
.bad:empty { display: none; }
.trap { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
</style>
