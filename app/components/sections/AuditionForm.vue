<script setup lang="ts">
import { site } from '~/content/site'
import { cleanEmail, cleanPhone, withoutHidden } from '~/utils/formCheck'
import type { SiteEvent } from '~/composables/useSiteEvents'

type Result = { status: 'confirmed' | 'waitlisted', created: boolean, emailed: boolean }

/**
 * The audition application (Voice Alive and other audition events), in five short steps with a
 * progress bar. Each step is checked before the next; the server checks everything again. 16 and
 * 17 year olds add a parent or guardian. The photo is made small in the browser before it's sent.
 */
const props = defineProps<{ event: SiteEvent, flat?: boolean }>()
const emit = defineEmits<{ done: [Result] }>()

const t = site.audition
const id = computed(() => props.event.id)
const GENRES = ['Gospel', 'R&B', 'Afrobeat', 'Afropop', 'Hip-Hop', 'Soul', 'Reggae', 'Jazz', 'Classical', 'Others'] as const
const STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi',
  'Edo', 'Ekiti', 'Enugu', 'FCT Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara',
  'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
]
const SOCIALS = [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['x', 'X']] as const
type YesNo = boolean | null

const f = reactive({
  fullName: '', dateOfBirth: '', gender: '' as '' | 'female' | 'male', nationality: 'Nigerian',
  stateOfOrigin: '', stateOfResidence: 'Lagos', lga: '', address: '', phone: '', email: '',
  emName: '', emRelationship: '', emPhone: '', emAlt: '',
  gName: '', gRelationship: '', gPhone: '', gConsent: false,
  stageName: '', genres: [] as string[], otherGenre: '', singingFor: '', level: '' as '' | 'professional' | 'upcoming',
  competedBefore: null as YesNo, competitionDetails: '', releasedSongs: null as YesNo, instruments: '', inspiration: '', journey: '',
  instagram: '', facebook: '', tiktok: '', youtube: '', x: '',
  physicalAuditionsLagos: null as YesNo, weeklyCompetitions: null as YesNo, rehearsalsAndPromotion: null as YesNo,
  travelInNigeria: null as YesNo, wholeCompetition: null as YesNo,
  confirmsAge: false, agreesToRules: false, signature: '', acceptsTerms: false, updatesOptIn: false, website: '',
})
const photo = ref<{ data: string, url: string } | null>(null)
const auditionVideoId = ref<string | null>(null)
const introVideoId = ref<string | null>(null)
const auditionBusy = ref(false)
const introBusy = ref(false)
const auditionFailed = ref(false)
const introFailed = ref(false)
const auditionPick = ref<{ refuse: (why: string) => void } | null>(null)
const introPick = ref<{ refuse: (why: string) => void } | null>(null)
/** True once Next or Submit was tapped on this step: only then do missing answers show. */
const attempted = ref(false)
const photoBusy = ref(false)
const step = ref(0)
const errors = ref<Record<string, string>>({})
const sending = ref(false)
const message = ref('')
const top = ref<HTMLElement | null>(null)
const startedAt = Date.now()

/** Whole years on today's date, or null without a valid date. */
const age = computed(() => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f.dateOfBirth)
  if (!m) return null
  const now = new Date()
  let a = now.getFullYear() - Number(m[1])
  if (now.getMonth() + 1 < Number(m[2]) || (now.getMonth() + 1 === Number(m[2]) && now.getDate() < Number(m[3]))) a--
  return a
})
const minor = computed(() => age.value !== null && age.value >= 16 && age.value < 18)
const today = new Date().toISOString().slice(0, 10)

const isPhone = (v: string) => cleanPhone(v) !== null
const isEmail = (v: string) => cleanEmail(v) !== null
const filled = (v: unknown) => typeof v === 'string' ? withoutHidden(v).trim() !== '' : v !== null && v !== false

function check(n: number): Record<string, string> {
  const e: Record<string, string> = {}
  const need = (k: keyof typeof f) => { if (!String(f[k] ?? '').trim()) e[k] = t.needed }
  const pick = (k: keyof typeof f) => { if (f[k] === null || f[k] === '') e[k] = t.pickOne }
  if (n === 0) {
    ;(['fullName', 'nationality', 'address'] as const).forEach(need)
    ;(['gender', 'stateOfOrigin', 'stateOfResidence'] as const).forEach(pick)
    if (!f.dateOfBirth) e.dateOfBirth = t.dobNeeded
    else if (age.value === null || age.value < 0 || age.value > 100 || f.dateOfBirth > today) e.dateOfBirth = t.dobCheck
    else if (age.value < 16) e.dateOfBirth = t.tooYoung
    if (!filled(f.phone)) e.phone = t.needed
    else if (!isPhone(f.phone)) e.phone = t.badPhone
    if (!filled(f.email)) e.email = t.needed
    else if (!isEmail(f.email)) e.email = t.badEmail
  }
  if (n === 1) {
    ;(['emName', 'emRelationship'] as const).forEach(need)
    if (!filled(f.emPhone)) e.emPhone = t.needed
    else if (!isPhone(f.emPhone)) e.emPhone = t.badPhone
    if (filled(f.emAlt) && !isPhone(f.emAlt)) e.emAlt = t.badPhone
    if (minor.value) {
      ;(['gName', 'gRelationship'] as const).forEach(need)
      if (!filled(f.gPhone)) e.gPhone = t.needed
      else if (!isPhone(f.gPhone)) e.gPhone = t.badPhone
      if (!f.gConsent) e.gConsent = t.tick
    }
  }
  if (n === 2) {
    if (!f.genres.length) e.genres = t.pickOne
    need('singingFor')
    ;(['level', 'competedBefore', 'releasedSongs'] as const).forEach(pick)
  }
  if (n === 3) {
    if (!photo.value) e.photo = t.photoNeeded
    if (auditionBusy.value) e.auditionVideo = t.videoWait
    else if (auditionFailed.value) e.auditionVideo = t.videoStopped
    else if (!auditionVideoId.value) e.auditionVideo = t.videoNeeded
    if (introBusy.value) e.introVideo = t.videoWait
    else if (introFailed.value) e.introVideo = t.videoStopped
  }
  if (n === 4) {
    t.availability.forEach(([k]) => pick(k))
    if (!f.confirmsAge) e.confirmsAge = t.tick
    if (!f.agreesToRules) e.agreesToRules = t.tick
    if (!f.acceptsTerms) e.acceptsTerms = t.tick
    if (!f.signature.trim()) e.signature = t.signatureMismatch
  }
  return e
}

/** Moves to the first problem on the step: into a choice group or tick box too, not only text boxes. */
async function focusFirstError() {
  await nextTick()
  const bad = top.value?.querySelector<HTMLElement>('fieldset:not([style*="display: none"]) [aria-invalid="true"]')
  if (!bad) return top.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const target = bad.matches('input, select, textarea, button') ? bad : bad.querySelector<HTMLElement>('input, select, textarea, button') ?? bad
  ;(bad.closest('.f, .check, .vid, .yn') ?? bad).scrollIntoView({ behavior: 'smooth', block: 'center' })
  target.focus({ preventScroll: true })
}
async function goTo(n: number, keep: Record<string, string> = {}) {
  step.value = n
  errors.value = keep
  attempted.value = Object.keys(keep).length > 0
  message.value = ''
  await nextTick()
  if (attempted.value) return focusFirstError()
  top.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  top.value?.querySelector<HTMLElement>('input, select, textarea')?.focus({ preventScroll: true })
}
async function next() {
  attempted.value = true
  message.value = ''
  errors.value = check(step.value)
  if (Object.keys(errors.value).length) return focusFirstError()
  await goTo(step.value + 1)
}

/** Fields whose format is checked as soon as someone leaves them (only when something was typed). */
const FORMAT: Record<string, () => string> = {
  dateOfBirth: () => f.dateOfBirth, phone: () => f.phone, email: () => f.email,
  emPhone: () => f.emPhone, emAlt: () => f.emAlt, gPhone: () => f.gPhone,
}
function leave(e: FocusEvent) {
  const k = (e.target as HTMLElement | null)?.dataset?.k
  if (!k || !FORMAT[k] || !filled(FORMAT[k]())) return
  const problem = check(step.value)[k]
  if (problem) errors.value = { ...errors.value, [k]: problem }
}
// An error goes the moment its answer is right (and its words change if the problem changes).
watch(
  () => [{ ...f }, photo.value, auditionVideoId.value, introVideoId.value, auditionBusy.value, introBusy.value, auditionFailed.value, introFailed.value],
  () => {
    const shown = Object.keys(errors.value)
    if (!shown.length) return
    const now = check(step.value)
    const kept: Record<string, string> = {}
    for (const k of shown) if (now[k]) kept[k] = now[k]
    errors.value = kept
  },
)
const left = computed(() => Object.keys(errors.value).length)
const summary = computed(() => {
  if (message.value) return message.value
  if (!attempted.value || !left.value) return ''
  return left.value === 1 ? t.oneLeft : t.manyLeft(left.value)
})

/** Shrinks the chosen photo to a JPEG of at most 600 px on its longest side, under 150 KB. */
async function pickPhoto(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  photoBusy.value = true
  delete errors.value.photo
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 600 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    let url = ''
    for (const q of [0.85, 0.75, 0.6, 0.45]) {
      url = canvas.toDataURL('image/jpeg', q)
      if (url.length * 0.75 < 150 * 1024) break
    }
    if (!url.startsWith('data:image/jpeg;base64,')) throw new Error('no jpeg')
    photo.value = { url, data: url.slice('data:image/jpeg;base64,'.length) }
  }
  catch {
    errors.value = { ...errors.value, photo: t.photoBad }
  }
  finally {
    photoBusy.value = false
  }
}

const strOrNull = (v: string) => v.trim() || null
async function submit() {
  if (sending.value) return
  for (let n = 0; n <= 4; n++) {
    const e = check(n)
    if (Object.keys(e).length) return goTo(n, e)
  }
  sending.value = true
  message.value = ''
  try {
    const result = await $fetch<Result>(`/api/events/${id.value}/register`, {
      method: 'POST',
      body: {
        name: withoutHidden(f.fullName).trim(),
        email: cleanEmail(f.email),
        // One number: the phone number is the WhatsApp number.
        whatsapp: cleanPhone(f.phone),
        updatesOptIn: f.updatesOptIn,
        website: f.website,
        startedAt,
        photo: photo.value!.data,
        audition: {
          personal: {
            fullName: f.fullName.trim(), dateOfBirth: f.dateOfBirth, gender: f.gender, nationality: f.nationality.trim(),
            stateOfOrigin: f.stateOfOrigin, stateOfResidence: f.stateOfResidence, lga: strOrNull(f.lga),
            address: f.address.trim(), phone: cleanPhone(f.phone),
          },
          emergency: { name: f.emName.trim(), relationship: f.emRelationship.trim(), phone: cleanPhone(f.emPhone), altPhone: f.emAlt.trim() ? cleanPhone(f.emAlt) : null },
          music: {
            stageName: strOrNull(f.stageName), genres: f.genres, otherGenre: f.genres.includes('Others') ? strOrNull(f.otherGenre) : null,
            singingFor: f.singingFor.trim(), level: f.level, competedBefore: f.competedBefore,
            competitionDetails: f.competedBefore ? strOrNull(f.competitionDetails) : null, releasedSongs: f.releasedSongs,
            instruments: strOrNull(f.instruments), inspiration: strOrNull(f.inspiration), journey: strOrNull(f.journey),
          },
          submission: {
            auditionVideoId: auditionVideoId.value, introVideoId: introVideoId.value,
            instagram: strOrNull(f.instagram), facebook: strOrNull(f.facebook), tiktok: strOrNull(f.tiktok),
            youtube: strOrNull(f.youtube), x: strOrNull(f.x),
          },
          availability: {
            physicalAuditionsLagos: f.physicalAuditionsLagos, weeklyCompetitions: f.weeklyCompetitions,
            rehearsalsAndPromotion: f.rehearsalsAndPromotion, travelInNigeria: f.travelInNigeria, wholeCompetition: f.wholeCompetition,
          },
          guardian: minor.value
            ? { name: f.gName.trim(), relationship: f.gRelationship.trim(), phone: cleanPhone(f.gPhone), consent: f.gConsent }
            : null,
          declaration: { confirmsAge: f.confirmsAge, agreesToRules: f.agreesToRules, acceptsTerms: f.acceptsTerms, signature: f.signature.trim() },
        },
      },
    })
    emit('done', result)
  }
  catch (err) {
    await refused(err as { statusCode?: number, data?: { statusMessage?: string, data?: { path?: string } } })
  }
  finally {
    sending.value = false
  }
}

/** Where a problem the server found belongs: its step and field. */
function placeOf(path: string | undefined): [number, string] | null {
  if (!path) return null
  const p = path.replace(/^audition\./, '')
  const direct: Record<string, [number, string]> = {
    'name': [0, 'fullName'], 'personal.fullName': [0, 'fullName'], 'email': [0, 'email'], 'whatsapp': [0, 'phone'],
    'personal.phone': [0, 'phone'], 'personal.dateOfBirth': [0, 'dateOfBirth'], 'photo': [3, 'photo'],
    'submission.auditionVideoId': [3, 'auditionVideo'], 'submission.introVideoId': [3, 'introVideo'],
    'declaration.signature': [4, 'signature'],
  }
  if (direct[p]) return direct[p]
  const [part, field] = p.split('.')
  const steps: Record<string, number> = { personal: 0, emergency: 1, guardian: 1, music: 2, submission: 3, availability: 4, declaration: 4 }
  if (part === 'guardian') return [1, 'gName']
  return part && steps[part] !== undefined ? [steps[part], field ?? ''] : null
}

/** Shows why the application didn't go in, on the step and field it concerns, in plain words. */
async function refused(x: { statusCode?: number, data?: { statusMessage?: string, data?: { path?: string } } }) {
  const said = x.data?.statusMessage
  const status = x.statusCode ?? 0
  if (status === 422 && said) {
    const place = placeOf(x.data?.data?.path)
    if (place) {
      const [n, k] = place
      if (k === 'auditionVideo') auditionPick.value?.refuse(said)
      if (k === 'introVideo') introPick.value?.refuse(said)
      await goTo(n, k ? { [k]: said } : {})
      if (!k) message.value = said
      return
    }
  }
  if (said && [404, 409, 422, 429, 503].includes(status)) message.value = said
  else if (!status || !navigator.onLine) message.value = t.offline
  else message.value = t.serverDown
  await nextTick()
  top.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const fid = (k: string) => `au-${k}-${id.value}`
const eid = (k: string) => `au-${k}-e-${id.value}`
const err = (k: string) => errors.value[k]
</script>

<template>
  <form :id="`rsvp-${event.id}`" ref="top" class="audition" :class="{ flat }" method="post" novalidate :aria-label="`Apply for ${event.title}`" @submit.prevent="step < 4 ? next() : submit()" @focusout="leave">
    <div class="progress">
      <p class="step-label"><strong>{{ t.steps[step] }}</strong> <span>{{ t.stepOf(step + 1, t.steps.length) }}</span></p>
      <div class="bar" role="progressbar" :aria-valuenow="step + 1" aria-valuemin="1" :aria-valuemax="t.steps.length" :aria-label="t.stepOf(step + 1, t.steps.length)">
        <span v-for="(s, i) in t.steps" :key="s" :class="{ on: i <= step }" />
      </div>
      <p class="small">{{ t.required }}</p>
      <p class="bad summary" role="alert">{{ summary }}</p>
    </div>

    <!-- 1. About you -->
    <fieldset v-show="step === 0">
      <legend class="sr-only">{{ t.steps[0] }}</legend>
      <div class="f">
        <label :for="`n-${event.id}`">{{ t.fullName }}</label>
        <input :id="`n-${event.id}`" v-model="f.fullName" class="input" autocomplete="name" maxlength="100" :aria-invalid="!!err('fullName')" :aria-describedby="eid('fullName')">
        <p :id="eid('fullName')" class="bad">{{ err('fullName') }}</p>
      </div>
      <div class="two">
        <div class="f">
          <label :for="fid('dob')">{{ t.dateOfBirth }}</label>
          <input :id="fid('dob')" v-model="f.dateOfBirth" data-k="dateOfBirth" class="input" type="date" :max="today" autocomplete="bday" :aria-invalid="!!err('dateOfBirth')" :aria-describedby="eid('dateOfBirth')">
          <p :id="eid('dateOfBirth')" class="bad">{{ err('dateOfBirth') }}</p>
        </div>
        <div class="f">
          <span :id="fid('gender-l')" class="lbl">{{ t.gender }}</span>
          <div class="seg" role="radiogroup" :aria-labelledby="fid('gender-l')" :aria-invalid="!!err('gender')" :aria-describedby="eid('gender')">
            <label><input v-model="f.gender" type="radio" value="female" :name="fid('gender')"> {{ t.female }}</label>
            <label><input v-model="f.gender" type="radio" value="male" :name="fid('gender')"> {{ t.male }}</label>
          </div>
          <p :id="eid('gender')" class="bad">{{ err('gender') }}</p>
        </div>
      </div>
      <div class="f">
        <label :for="fid('nat')">{{ t.nationality }}</label>
        <input :id="fid('nat')" v-model="f.nationality" class="input" maxlength="60" autocomplete="country-name" :aria-invalid="!!err('nationality')" :aria-describedby="eid('nationality')">
        <p :id="eid('nationality')" class="bad">{{ err('nationality') }}</p>
      </div>
      <div class="two">
        <div class="f">
          <label :for="fid('soo')">{{ t.stateOfOrigin }}</label>
          <select :id="fid('soo')" v-model="f.stateOfOrigin" class="input" :aria-invalid="!!err('stateOfOrigin')" :aria-describedby="eid('stateOfOrigin')">
            <option value="" disabled>{{ t.pickState }}</option>
            <option v-for="s in STATES" :key="s" :value="s">{{ s }}</option>
            <option value="Outside Nigeria">Outside Nigeria</option>
          </select>
          <p :id="eid('stateOfOrigin')" class="bad">{{ err('stateOfOrigin') }}</p>
        </div>
        <div class="f">
          <label :for="fid('sor')">{{ t.stateOfResidence }}</label>
          <select :id="fid('sor')" v-model="f.stateOfResidence" class="input" :aria-invalid="!!err('stateOfResidence')" :aria-describedby="eid('stateOfResidence')">
            <option value="" disabled>{{ t.pickState }}</option>
            <option v-for="s in STATES" :key="s" :value="s">{{ s }}</option>
            <option value="Outside Nigeria">Outside Nigeria</option>
          </select>
          <p :id="eid('stateOfResidence')" class="bad">{{ err('stateOfResidence') }}</p>
        </div>
      </div>
      <div class="f">
        <label :for="fid('lga')">{{ t.lga }}</label>
        <input :id="fid('lga')" v-model="f.lga" class="input" maxlength="80">
      </div>
      <div class="f">
        <label :for="fid('addr')">{{ t.address }}</label>
        <input :id="fid('addr')" v-model="f.address" class="input" maxlength="300" autocomplete="street-address" :aria-invalid="!!err('address')" :aria-describedby="eid('address')">
        <p :id="eid('address')" class="bad">{{ err('address') }}</p>
      </div>
      <div class="f">
        <label :for="fid('ph')">{{ t.phone }}</label>
        <input :id="fid('ph')" v-model="f.phone" data-k="phone" class="input" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="+234…" :aria-invalid="!!err('phone')" :aria-describedby="eid('phone')">
        <p class="small">{{ t.phoneHint }}</p>
        <p :id="eid('phone')" class="bad">{{ err('phone') }}</p>
      </div>
      <div class="f">
        <label :for="fid('em')">{{ t.email }}</label>
        <input :id="fid('em')" v-model="f.email" data-k="email" class="input" type="email" inputmode="email" autocomplete="email" maxlength="254" :aria-invalid="!!err('email')" :aria-describedby="eid('email')">
        <p :id="eid('email')" class="bad">{{ err('email') }}</p>
      </div>
    </fieldset>

    <!-- 2. Emergency contact, and a parent or guardian under 18 -->
    <fieldset v-show="step === 1">
      <legend class="sr-only">{{ t.steps[1] }}</legend>
      <div class="f">
        <label :for="fid('emn')">{{ t.emergencyName }}</label>
        <input :id="fid('emn')" v-model="f.emName" class="input" maxlength="100" :aria-invalid="!!err('emName')" :aria-describedby="eid('emName')">
        <p :id="eid('emName')" class="bad">{{ err('emName') }}</p>
      </div>
      <div class="f">
        <label :for="fid('emr')">{{ t.relationship }}</label>
        <input :id="fid('emr')" v-model="f.emRelationship" class="input" maxlength="60" :aria-invalid="!!err('emRelationship')" :aria-describedby="eid('emRelationship')">
        <p :id="eid('emRelationship')" class="bad">{{ err('emRelationship') }}</p>
      </div>
      <div class="two">
        <div class="f">
          <label :for="fid('emp')">{{ t.emergencyPhone }}</label>
          <input :id="fid('emp')" v-model="f.emPhone" data-k="emPhone" class="input" type="tel" inputmode="tel" maxlength="20" placeholder="+234…" :aria-invalid="!!err('emPhone')" :aria-describedby="eid('emPhone')">
          <p :id="eid('emPhone')" class="bad">{{ err('emPhone') }}</p>
        </div>
        <div class="f">
          <label :for="fid('ema')">{{ t.emergencyAlt }}</label>
          <input :id="fid('ema')" v-model="f.emAlt" data-k="emAlt" class="input" type="tel" inputmode="tel" maxlength="20" :aria-invalid="!!err('emAlt')" :aria-describedby="eid('emAlt')">
          <p :id="eid('emAlt')" class="bad">{{ err('emAlt') }}</p>
        </div>
      </div>
      <div v-if="minor" class="guardian">
        <p class="g-title"><strong>{{ t.guardianTitle }}</strong></p>
        <p class="small">{{ t.guardianWhy }}</p>
        <div class="f">
          <label :for="fid('gn')">{{ t.guardianName }}</label>
          <input :id="fid('gn')" v-model="f.gName" class="input" maxlength="100" :aria-invalid="!!err('gName')" :aria-describedby="eid('gName')">
          <p :id="eid('gName')" class="bad">{{ err('gName') }}</p>
        </div>
        <div class="two">
          <div class="f">
            <label :for="fid('gr')">{{ t.guardianRelationship }}</label>
            <input :id="fid('gr')" v-model="f.gRelationship" class="input" maxlength="60" :aria-invalid="!!err('gRelationship')" :aria-describedby="eid('gRelationship')">
            <p :id="eid('gRelationship')" class="bad">{{ err('gRelationship') }}</p>
          </div>
          <div class="f">
            <label :for="fid('gp')">{{ t.guardianPhone }}</label>
            <input :id="fid('gp')" v-model="f.gPhone" data-k="gPhone" class="input" type="tel" inputmode="tel" maxlength="20" placeholder="+234…" :aria-invalid="!!err('gPhone')" :aria-describedby="eid('gPhone')">
            <p :id="eid('gPhone')" class="bad">{{ err('gPhone') }}</p>
          </div>
        </div>
        <label class="check"><input v-model="f.gConsent" type="checkbox" :aria-invalid="!!err('gConsent')" :aria-describedby="eid('gConsent')"> <span>{{ t.guardianConsent }}</span></label>
        <p :id="eid('gConsent')" class="bad">{{ err('gConsent') }}</p>
      </div>
    </fieldset>

    <!-- 3. Music -->
    <fieldset v-show="step === 2">
      <legend class="sr-only">{{ t.steps[2] }}</legend>
      <div class="f">
        <label :for="fid('stage')">{{ t.stageName }}</label>
        <input :id="fid('stage')" v-model="f.stageName" class="input" maxlength="80">
      </div>
      <div class="f">
        <span :id="fid('genres-l')" class="lbl">{{ t.genres }}</span>
        <div class="chips" role="group" :aria-labelledby="fid('genres-l')" :aria-invalid="!!err('genres')" :aria-describedby="eid('genres')">
          <label v-for="g in GENRES" :key="g" class="chip" :class="{ on: f.genres.includes(g) }">
            <input v-model="f.genres" type="checkbox" :value="g"> {{ g }}
          </label>
        </div>
        <p :id="eid('genres')" class="bad">{{ err('genres') }}</p>
      </div>
      <div v-if="f.genres.includes('Others')" class="f">
        <label :for="fid('og')">{{ t.otherGenre }}</label>
        <input :id="fid('og')" v-model="f.otherGenre" class="input" maxlength="60">
      </div>
      <div class="f">
        <label :for="fid('sf')">{{ t.singingFor }}</label>
        <input :id="fid('sf')" v-model="f.singingFor" class="input" maxlength="60" :placeholder="t.singingForHint" :aria-invalid="!!err('singingFor')" :aria-describedby="eid('singingFor')">
        <p :id="eid('singingFor')" class="bad">{{ err('singingFor') }}</p>
      </div>
      <div class="f">
        <span :id="fid('lvl-l')" class="lbl">{{ t.level }}</span>
        <div class="seg" role="radiogroup" :aria-labelledby="fid('lvl-l')" :aria-invalid="!!err('level')" :aria-describedby="eid('level')">
          <label><input v-model="f.level" type="radio" value="professional" :name="fid('lvl')"> {{ t.professional }}</label>
          <label><input v-model="f.level" type="radio" value="upcoming" :name="fid('lvl')"> {{ t.upcoming }}</label>
        </div>
        <p :id="eid('level')" class="bad">{{ err('level') }}</p>
      </div>
      <div class="f">
        <span :id="fid('comp-l')" class="lbl">{{ t.competedBefore }}</span>
        <div class="seg" role="radiogroup" :aria-labelledby="fid('comp-l')" :aria-invalid="!!err('competedBefore')" :aria-describedby="eid('competedBefore')">
          <label><input v-model="f.competedBefore" type="radio" :value="true" :name="fid('comp')"> {{ t.yes }}</label>
          <label><input v-model="f.competedBefore" type="radio" :value="false" :name="fid('comp')"> {{ t.no }}</label>
        </div>
        <p :id="eid('competedBefore')" class="bad">{{ err('competedBefore') }}</p>
      </div>
      <div v-if="f.competedBefore" class="f">
        <label :for="fid('cd')">{{ t.competitionDetails }}</label>
        <textarea :id="fid('cd')" v-model="f.competitionDetails" class="input area" maxlength="1000" rows="3" />
      </div>
      <div class="f">
        <span :id="fid('rel-l')" class="lbl">{{ t.releasedSongs }}</span>
        <div class="seg" role="radiogroup" :aria-labelledby="fid('rel-l')" :aria-invalid="!!err('releasedSongs')" :aria-describedby="eid('releasedSongs')">
          <label><input v-model="f.releasedSongs" type="radio" :value="true" :name="fid('rel')"> {{ t.yes }}</label>
          <label><input v-model="f.releasedSongs" type="radio" :value="false" :name="fid('rel')"> {{ t.no }}</label>
        </div>
        <p :id="eid('releasedSongs')" class="bad">{{ err('releasedSongs') }}</p>
      </div>
      <div class="f">
        <label :for="fid('ins')">{{ t.instruments }}</label>
        <input :id="fid('ins')" v-model="f.instruments" class="input" maxlength="200">
      </div>
      <div class="f">
        <label :for="fid('insp')">{{ t.inspiration }}</label>
        <input :id="fid('insp')" v-model="f.inspiration" class="input" maxlength="200">
      </div>
      <div class="f">
        <label :for="fid('jr')">{{ t.journey }}</label>
        <textarea :id="fid('jr')" v-model="f.journey" class="input area" maxlength="2000" rows="4" />
      </div>
    </fieldset>

    <!-- 4. Audition: photo, video links, socials -->
    <fieldset v-show="step === 3">
      <legend class="sr-only">{{ t.steps[3] }}</legend>
      <div class="f">
        <span :id="fid('ph-l')" class="lbl">{{ t.photo }}</span>
        <div class="photo-row">
          <div class="photo" :class="{ empty: !photo }">
            <img v-if="photo" :src="photo.url" alt="Your photo">
            <svg v-else viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><circle cx="12" cy="9" r="4" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="M4 21c1.6-4 4.6-6 8-6s6.4 2 8 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
          </div>
          <div class="photo-side">
            <label class="button ghost" :aria-invalid="!!err('photo')">
              {{ photoBusy ? '…' : photo ? t.photoChange : t.photoAdd }}
              <input class="sr-only" type="file" accept="image/jpeg,image/png,image/webp" :aria-labelledby="fid('ph-l')" :aria-invalid="!!err('photo')" :aria-describedby="`${fid('ph-h')} ${eid('photo')}`" @change="pickPhoto">
            </label>
            <p :id="fid('ph-h')" class="small">{{ t.photoHint }}</p>
          </div>
        </div>
        <p :id="eid('photo')" class="bad">{{ err('photo') }}</p>
      </div>
      <div class="rules">
        <p>{{ t.videoRules }}</p>
        <p class="small">{{ t.videoHow }}</p>
      </div>
      <VideoPick ref="auditionPick" v-model="auditionVideoId" :event-id="event.id" kind="audition" :label="t.auditionVideo" :invalid="err('auditionVideo')" @busy="auditionBusy = $event" @failed="auditionFailed = $event" />
      <VideoPick ref="introPick" v-model="introVideoId" :event-id="event.id" kind="intro" :label="t.introVideo" :hint="t.introHint" :invalid="err('introVideo')" @busy="introBusy = $event" @failed="introFailed = $event" />
      <p class="lbl">{{ t.socials }}</p>
      <div class="two">
        <div v-for="[k, label] in SOCIALS" :key="k" class="f">
          <label :for="fid(k)">{{ label }}</label>
          <input :id="fid(k)" v-model="f[k]" class="input" maxlength="200" placeholder="@">
        </div>
      </div>
    </fieldset>

    <!-- 5. Commitment, eligibility and declaration -->
    <fieldset v-show="step === 4">
      <legend class="sr-only">{{ t.steps[4] }}</legend>
      <div v-for="[k, label] in t.availability" :key="k" class="f yn">
        <span :id="fid(`${k}-l`)" class="lbl">{{ label }}</span>
        <div class="seg" role="radiogroup" :aria-labelledby="fid(`${k}-l`)" :aria-invalid="!!err(k)" :aria-describedby="eid(k)">
          <label><input v-model="f[k]" type="radio" :value="true" :name="fid(k)"> {{ t.yes }}</label>
          <label><input v-model="f[k]" type="radio" :value="false" :name="fid(k)"> {{ t.no }}</label>
        </div>
        <p :id="eid(k)" class="bad">{{ err(k) }}</p>
      </div>
      <label class="check"><input v-model="f.confirmsAge" type="checkbox" :aria-invalid="!!err('confirmsAge')" :aria-describedby="eid('confirmsAge')"> <span>{{ t.confirmsAge }}</span></label>
      <p :id="eid('confirmsAge')" class="bad">{{ err('confirmsAge') }}</p>
      <div class="declaration">
        <p><strong>{{ t.declarationTitle }}</strong></p>
        <p class="small">{{ t.declaration }}</p>
        <label class="check"><input v-model="f.agreesToRules" type="checkbox" :aria-invalid="!!err('agreesToRules')" :aria-describedby="eid('agreesToRules')"> <span>{{ t.agreesToRules }}</span></label>
        <p :id="eid('agreesToRules')" class="bad">{{ err('agreesToRules') }}</p>
        <div class="f">
          <label :for="fid('sig')">{{ t.signature }}</label>
          <input :id="fid('sig')" v-model="f.signature" class="input sig" maxlength="150" autocomplete="off" :aria-invalid="!!err('signature')" :aria-describedby="eid('signature')">
          <p :id="eid('signature')" class="bad">{{ err('signature') }}</p>
        </div>
      </div>
      <label class="check">
        <input v-model="f.acceptsTerms" type="checkbox" :aria-invalid="!!err('acceptsTerms')" :aria-describedby="eid('acceptsTerms')">
        <span>I accept the <a href="/terms" target="_blank" rel="noopener">{{ t.termsLink }}</a> and <a href="/privacy" target="_blank" rel="noopener">{{ t.privacyLink }}</a>. *</span>
      </label>
      <p :id="eid('acceptsTerms')" class="bad">{{ err('acceptsTerms') }}</p>
      <label class="check"><input v-model="f.updatesOptIn" type="checkbox"> <span>{{ t.updates }}</span></label>
    </fieldset>

    <div class="trap" aria-hidden="true">
      <label :for="fid('site')">Website</label>
      <input :id="fid('site')" v-model="f.website" type="text" tabindex="-1" autocomplete="off">
    </div>
    <div class="nav">
      <button v-if="step > 0" class="button ghost" type="button" @click="goTo(step - 1)">{{ t.back }}</button>
      <button class="button" type="submit" :disabled="sending">
        {{ step < 4 ? t.next : sending ? t.sending : t.submit }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.audition { display: grid; gap: 16px; padding: 20px; border-radius: 20px; background: #0b0f08; border: 1px solid rgba(243, 248, 220, .1); scroll-margin-top: 16px; }
.flat { background: none; border: 0; border-top: 1px solid rgba(243, 248, 220, .2); border-radius: 0; padding: 28px 0 0; }
.progress { display: grid; gap: 8px; }
.step-label { margin: 0; display: flex; justify-content: space-between; gap: 12px; align-items: baseline; }
.step-label strong { color: var(--lemon); font-size: 18px; font-weight: 600; }
.step-label span { opacity: .55; font-size: 14px; }
.bar { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
.bar span { height: 3px; border-radius: 99px; background: rgba(243, 248, 220, .12); transition: background .3s; }
.bar span.on { background: var(--lemon); }
fieldset { border: 0; margin: 0; padding: 0; display: grid; gap: 14px; min-width: 0; }
.f { display: grid; gap: 6px; align-content: start; min-width: 0; }
.two { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); }
label, .lbl { font-weight: 500; margin: 0; opacity: .9; }
.input { min-height: 48px; width: 100%; padding: 0 14px; border-radius: 14px; border: 1px solid rgba(243, 248, 220, .2); background: transparent; color: var(--pale); font: inherit; }
.input:focus { border-color: var(--lemon); outline: none; box-shadow: 0 0 0 3px rgba(214, 242, 58, .12); }
.input[aria-invalid="true"] { border-color: rgba(232, 160, 160, .7); }
select.input option { color: #16210B; }
.area { min-height: 96px; padding: 12px 14px; resize: vertical; }
.sig { font-style: italic; font-size: 18px; }
.seg { display: flex; flex-wrap: wrap; gap: 8px; }
.seg label, .chip {
  display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 16px; border-radius: 999px;
  border: 1px solid rgba(243, 248, 220, .16); font-weight: 500; cursor: pointer;
}
.seg label:has(input:checked), .chip.on { background: rgba(214, 242, 58, .08); color: var(--lemon); border-color: var(--lemon); }
.seg input, .chip input { accent-color: var(--lemon); }
.seg[aria-invalid="true"] label, .chips[aria-invalid="true"] .chip { border-color: rgba(232, 160, 160, .7); }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.chip:has(input:focus-visible) { outline: 2px solid rgba(214, 242, 58, .5); }
.check { display: flex; gap: 10px; align-items: flex-start; font-weight: 400; min-height: 44px; }
.check input { flex: none; width: 20px; height: 20px; margin-top: 3px; accent-color: var(--lemon); }
.check a { color: var(--lemon); text-decoration: underline; text-underline-offset: 3px; }
.guardian, .declaration, .rules { display: grid; gap: 12px; padding: 16px; border-radius: 16px; background: transparent; border: 1px solid rgba(243, 248, 220, .1); border-left: 2px solid var(--lemon); }
.g-title, .declaration p, .rules p { margin: 0; }
.photo-row { display: flex; gap: 16px; align-items: center; }
.photo { flex: none; width: 96px; aspect-ratio: 4 / 5; border-radius: 14px; overflow: hidden; display: grid; place-items: center; background: transparent; border: 1px dashed rgba(243, 248, 220, .25); }
.photo img { width: 100%; height: 100%; object-fit: cover; }
.photo-side { display: grid; gap: 8px; }
.nav { display: flex; gap: 10px; justify-content: space-between; flex-wrap: wrap; }
.nav .button:last-child { margin-left: auto; }
.button {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; padding: 0 24px; border: 0; border-radius: 999px; cursor: pointer;
  background: var(--lemon); color: var(--bottle); font: inherit; font-weight: 600; text-decoration: none;
}
.button.ghost { background: transparent; color: var(--pale); border: 1px solid rgba(243, 248, 220, .2); width: fit-content; }
.button:disabled { opacity: .6; cursor: progress; }
.small { font-size: 15px; opacity: .65; margin: 0; }
.bad { color: rgb(232, 170, 170); font-weight: 400; margin: 0; font-size: 14px; }
.bad:empty { display: none; }
.summary { font-weight: 500; }
.trap { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
@media (max-width: 599px) {
  .audition:not(.flat) { padding: 16px; margin-inline: -4px; }
  .nav .button { flex: 1; }
}
@media (prefers-reduced-motion: reduce) { .bar span { transition: none; } }
</style>
