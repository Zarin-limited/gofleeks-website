<script setup lang="ts">
import { site } from '~/content/site'
import { clockOf, uploadVideo, VIDEO_ACCEPT, VIDEO_MAX_BYTES, VIDEO_MAX_SECONDS, videoSeconds, videoTypeOf } from '~/utils/videoUpload'

/**
 * One audition video: pick it, and it uploads at once with a progress bar while the rest of the
 * form is filled in. Shows what went wrong in plain words, with Try again.
 */
const props = defineProps<{ eventId: string, kind: 'audition' | 'intro', label: string, hint?: string, invalid?: string }>()
const videoId = defineModel<string | null>({ default: null })
const emit = defineEmits<{ busy: [boolean], failed: [boolean] }>()

const t = site.audition
const file = ref<File | null>(null)
const seconds = ref(0)
const state = ref<'idle' | 'checking' | 'uploading' | 'done' | 'failed'>('idle')
const progress = ref(0)
const problem = ref('')
const input = ref<HTMLInputElement | null>(null)
let abort: AbortController | null = null
const uid = useId()

const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`
watch(state, (s) => {
  emit('busy', s === 'checking' || s === 'uploading')
  emit('failed', s === 'failed')
})

/** The server refused this video (for example, it never finished uploading): ask for it again. */
function refuse(why: string) {
  abort?.abort()
  videoId.value = null
  state.value = 'failed'
  problem.value = why
}
defineExpose({ refuse })

async function upload() {
  if (!file.value) return
  const type = videoTypeOf(file.value)!
  abort?.abort()
  abort = new AbortController()
  state.value = 'uploading'
  progress.value = 0
  problem.value = ''
  try {
    videoId.value = await uploadVideo({
      eventId: props.eventId, kind: props.kind, file: file.value, type, seconds: seconds.value,
      onProgress: (p) => { progress.value = p },
      signal: abort.signal,
    })
    state.value = 'done'
  }
  catch (err) {
    if ((err as Error).name === 'AbortError') return
    const x = err as { statusCode?: number, data?: { statusMessage?: string } }
    problem.value = x.statusCode && [404, 409, 422, 429, 503].includes(x.statusCode) && x.data?.statusMessage
      ? x.data.statusMessage
      : t.videoFailed
    state.value = 'failed'
  }
}

async function pick(e: Event) {
  const el = e.target as HTMLInputElement
  const f = el.files?.[0]
  el.value = ''
  if (!f) return
  abort?.abort()
  videoId.value = null
  file.value = null
  problem.value = ''
  if (!videoTypeOf(f)) { state.value = 'failed'; problem.value = t.videoBadType; return }
  if (f.size > VIDEO_MAX_BYTES) { state.value = 'failed'; problem.value = t.videoTooBig(mb(f.size)); return }
  state.value = 'checking'
  const s = await videoSeconds(f)
  if (s === null) { state.value = 'failed'; problem.value = t.videoUnreadable; return }
  if (s > VIDEO_MAX_SECONDS + 0.9) { state.value = 'failed'; problem.value = t.videoTooLong(clockOf(s)); return }
  file.value = f
  seconds.value = s
  await upload()
}

function remove() {
  abort?.abort()
  videoId.value = null
  file.value = null
  state.value = 'idle'
  problem.value = ''
}

// Leaving the page mid-upload loses it, so the browser asks first.
const guard = (e: BeforeUnloadEvent) => { if (state.value === 'uploading') e.preventDefault() }
onMounted(() => window.addEventListener('beforeunload', guard))
onBeforeUnmount(() => { window.removeEventListener('beforeunload', guard); abort?.abort() })
</script>

<template>
  <div class="vid" :class="[state, { invalid: !!invalid }]">
    <div class="top">
      <span :id="`${uid}-l`" class="lbl">{{ label }}</span>
      <span v-if="state === 'done'" class="ok">{{ t.videoDone }}</span>
    </div>
    <p v-if="hint && state === 'idle'" class="small">{{ hint }}</p>
    <div v-if="file && state !== 'idle'" class="meta">
      <span class="name">{{ file.name }}</span>
      <span class="small">{{ clockOf(seconds) }} · {{ mb(file.size) }}</span>
    </div>
    <p v-if="state === 'checking'" class="small">{{ t.videoChecking }}</p>
    <div v-if="state === 'uploading'" class="up" role="status" aria-live="polite">
      <div class="track"><span :style="{ width: `${Math.round(progress * 100)}%` }" /></div>
      <p class="small">{{ t.videoUploading(Math.round(progress * 100)) }}</p>
    </div>
    <p v-if="state === 'failed'" :id="`${uid}-e`" class="bad" role="alert">{{ problem }}</p>
    <div class="acts">
      <button v-if="state === 'failed' && file" type="button" class="button" @click="upload">{{ t.videoRetry }}</button>
      <label class="button ghost" :class="{ quiet: state !== 'idle' && state !== 'failed' }">
        {{ state === 'idle' ? t.videoChoose : t.videoChange }}
        <input ref="input" class="sr-only" type="file" :accept="VIDEO_ACCEPT" :aria-labelledby="`${uid}-l`" :aria-invalid="!!invalid || state === 'failed'" :aria-describedby="`${uid}-e`" @change="pick">
      </label>
      <button v-if="state !== 'idle'" type="button" class="link" @click="remove">{{ t.videoRemove }}</button>
    </div>
    <p v-if="invalid && state !== 'failed'" :id="`${uid}-e`" class="bad">{{ invalid }}</p>
  </div>
</template>

<style scoped>
.vid { display: grid; gap: 10px; padding: 14px; border-radius: 14px; border: 1px solid rgba(243, 248, 220, .2); }
.vid.invalid, .vid.failed { border-color: rgba(232, 160, 160, .7); }
.vid.done { border-color: rgba(214, 242, 58, .5); }
.top { display: flex; justify-content: space-between; gap: 10px; align-items: baseline; }
.lbl { font-weight: 500; opacity: .9; }
.ok { color: var(--lemon); font-weight: 600; font-size: 15px; }
.meta { display: grid; gap: 2px; min-width: 0; }
.name { overflow-wrap: anywhere; }
.up { display: grid; gap: 6px; }
.track { height: 4px; border-radius: 99px; background: rgba(243, 248, 220, .12); overflow: hidden; }
.track span { display: block; height: 100%; background: var(--lemon); transition: width .3s; }
.acts { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.button {
  display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 20px; border: 0; border-radius: 999px; cursor: pointer;
  background: var(--lemon); color: var(--bottle); font: inherit; font-weight: 600;
}
.button.ghost { background: transparent; color: var(--pale); border: 1px solid rgba(243, 248, 220, .2); }
.button.ghost:has(input:focus-visible) { outline: 2px solid rgba(214, 242, 58, .5); }
.link { background: none; border: 0; color: var(--pale); opacity: .7; text-decoration: underline; text-underline-offset: 3px; font: inherit; cursor: pointer; min-height: 44px; }
.small { font-size: 15px; opacity: .65; margin: 0; }
.bad { color: rgb(232, 170, 170); margin: 0; font-size: 14px; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); border: 0; }
@media (prefers-reduced-motion: reduce) { .track span { transition: none; } }
</style>
