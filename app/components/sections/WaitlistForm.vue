<script setup lang="ts">
import { site } from '~/content/site'

const copy = site.waitlist
const email = ref('')
const website = ref('') // honeypot, hidden from people
const state = ref<'idle' | 'sending' | 'done' | 'error'>('idle')
const message = ref('')
let startedAt = 0
onMounted(() => { startedAt = Date.now() })

async function submit() {
  if (state.value === 'sending') return
  const value = email.value.trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
    state.value = 'error'
    message.value = copy.invalid
    return
  }
  state.value = 'sending'
  message.value = ''
  try {
    await $fetch('/api/waitlist', { method: 'POST', body: { email: value, website: website.value, startedAt } })
    state.value = 'done'
    message.value = copy.success
  }
  catch (err) {
    const e = err as { statusCode?: number, data?: { statusMessage?: string } }
    state.value = 'error'
    // Only show the server's own messages for the cases it words for people.
    message.value = e.statusCode && [422, 429, 503].includes(e.statusCode) && e.data?.statusMessage ? e.data.statusMessage : copy.error
  }
}
</script>

<template>
  <div class="waitlist glass-dark reveal">
    <h3 id="waitlist-title" class="display heading">{{ copy.heading }}</h3>
    <p v-if="state === 'done'" class="status done" role="status">{{ message }}</p>
    <form v-else class="form" method="post" novalidate aria-labelledby="waitlist-title" @submit.prevent="submit">
      <label class="sr-only" for="waitlist-email">{{ copy.label }}</label>
      <div class="row">
        <input
          id="waitlist-email" v-model="email" class="input" type="email" name="email" inputmode="email"
          autocomplete="email" maxlength="254" required :placeholder="copy.placeholder"
          :aria-invalid="state === 'error' || undefined" aria-describedby="waitlist-note waitlist-status"
        >
        <button class="button" type="submit" :disabled="state === 'sending'">
          {{ state === 'sending' ? copy.sending : copy.button }}
        </button>
      </div>
      <div class="trap" aria-hidden="true">
        <label for="waitlist-website">Website</label>
        <input id="waitlist-website" v-model="website" type="text" name="website" tabindex="-1" autocomplete="off">
      </div>
      <p id="waitlist-status" class="status error" role="alert">{{ state === 'error' ? message : '' }}</p>
      <p id="waitlist-note" class="small">{{ copy.note }}</p>
    </form>
  </div>
</template>

<style scoped>
.waitlist { padding: 30px 32px; border-radius: 28px; }
.heading { color: var(--lemon); font-weight: 800; font-stretch: 80%; font-size: clamp(30px, 3vw, 40px); margin: 0 0 18px; }
.row { display: flex; gap: 10px; flex-wrap: wrap; }
.input {
  flex: 1 1 220px; min-width: 0; min-height: 52px; padding: 0 20px; border-radius: 999px;
  border: 1px solid rgba(243, 248, 220, .35); background: rgba(243, 248, 220, .06);
  color: var(--pale); font: inherit;
}
.input::placeholder { color: rgba(243, 248, 220, .55); }
.input[aria-invalid] { border-color: var(--orchid); }
.button {
  min-height: 52px; padding: 0 28px; border: 0; border-radius: 999px; cursor: pointer;
  background: var(--lemon); color: var(--bottle); font: inherit; font-weight: 700;
}
.button:disabled { opacity: .6; cursor: progress; }
.status { margin-top: 12px; font-weight: 600; }
.status.error { color: var(--orchid); }
.status.error:empty { display: none; }
.status.done { color: var(--lemon); }
.small { margin-top: 12px; font-size: 15px; opacity: .8; }
.trap { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
@media (max-width: 719px) {
  .waitlist { padding: 22px; border-radius: 24px; }
  .button { flex: 1 1 100%; }
}
</style>
