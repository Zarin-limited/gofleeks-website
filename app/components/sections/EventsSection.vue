<script setup lang="ts">
import { site } from '~/content/site'
import type { DriftBlob } from '~/types/drift'

const copy = site.events
const { events, load } = useSiteEvents()

// The cancel link from a ticket email: ?cancel=… asks before it cancels anything.
const cancelToken = ref('')
const cancelState = ref<'ask' | 'sending' | 'done' | 'error'>('ask')
const cancelMessage = ref('')

// During hydration the prerendered route temporarily omits the original query.
onNuxtReady(() => {
  const token = new URLSearchParams(location.search).get('cancel')
  if (token && /^[A-Za-z0-9_-]{20,100}$/.test(token)) cancelToken.value = token
})

onMounted(() => load())

const blobs: DriftBlob[] = [
  { left: '-10%', top: '-20%', size: '620px', color: '#4E8A2E', dx: '160px', dy: '80px', duration: 19, opacity: .45 },
  { left: '78%', top: '40%', size: '520px', color: '#D6F23A', dx: '-140px', dy: '-60px', duration: 16, opacity: .16 },
  { left: '40%', top: '75%', size: '420px', color: '#E2A8DC', dx: '80px', dy: '-90px', duration: 21, opacity: .14 },
]

async function cancel() {
  cancelState.value = 'sending'
  try {
    const r = await $fetch<{ eventTitle: string }>('/api/events/cancel', { method: 'POST', body: { token: cancelToken.value } })
    cancelState.value = 'done'
    cancelMessage.value = copy.cancelled(r.eventTitle)
  }
  catch (err) {
    const x = err as { statusCode?: number, data?: { statusMessage?: string } }
    cancelState.value = 'error'
    cancelMessage.value = x.statusCode && [404, 429].includes(x.statusCode) && x.data?.statusMessage ? x.data.statusMessage : copy.error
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
        <EventTicket v-for="(e, i) in events" :key="e.id" :event="e" :feature="i === 0" />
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

.list { list-style: none; padding: 0; margin: 0; display: grid; gap: 20px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr)); }

/* ---------- Cancel ---------- */
.panel { padding: 26px 28px; border-radius: 24px; background: rgba(243, 248, 220, .06); border: 1px solid rgba(243, 248, 220, .18); display: grid; gap: 12px; }
.cancel { margin-bottom: 20px; }
.actions { display: flex; gap: 10px; flex-wrap: wrap; }
.button {
  display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 24px; border: 0; border-radius: 999px; cursor: pointer;
  background: var(--lemon); color: var(--bottle); font: inherit; font-weight: 700;
}
.button.ghost { background: transparent; color: var(--pale); border: 1px solid rgba(243, 248, 220, .45); }
.button:disabled { opacity: .6; cursor: progress; }
.ok { color: var(--lemon); font-weight: 600; margin: 0; }
.bad { color: var(--orchid); font-weight: 600; margin: 0; }

@media (max-width: 599px) {
  .list { gap: 16px; }
  .title { font-size: clamp(48px, 15vw, 72px); }
}
@media (prefers-reduced-motion: reduce) {
  .live { animation: none; }
}
</style>
