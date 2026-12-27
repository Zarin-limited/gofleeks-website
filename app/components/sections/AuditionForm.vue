<script setup lang="ts">
import { site } from '~/content/site'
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
const ev = site.events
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
  stateOfOrigin: '', stateOfResidence: 'Lagos', lga: '', address: '', phone: '', whatsapp: '', email: '',
  emName: '', emRelationship: '', emPhone: '', emAlt: '',
  gName: '', gRelationship: '', gPhone: '', gConsent: false,
  stageName: '', genres: [] as string[], otherGenre: '', singingFor: '', level: '' as '' | 'professional' | 'upcoming',
  competedBefore: null as YesNo, competitionDetails: '', releasedSongs: null as YesNo, instruments: '', inspiration: '', journey: '',
  auditionVideo: '', introVideo: '', instagram: '', facebook: '', tiktok: '', youtube: '', x: '',
  physicalAuditionsLagos: null as YesNo, weeklyCompetitions: null as YesNo, rehearsalsAndPromotion: null as YesNo,
  travelInNigeria: null as YesNo, wholeCompetition: null as YesNo,
  confirmsAge: false, agreesToRules: false, signature: '', acceptsTerms: false, updatesOptIn: false, website: '',
})
const photo = ref<{ data: string, url: string } | null>(null)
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

const isPhone = (v: string) => /^\+?\d{7,15}$/.test(v.replace(/[\s().-]/g, ''))
const isLink = (v: string) => {
  try {
    const u = new URL(v.trim())
    return u.protocol === 'https:' && u.hostname.includes('.') && !u.username && !u.password
  }
  catch { return false }
}
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

function check(n: number): Record<string, string> {
  const e: Record<string, string> = {}
  const need = (k: keyof typeof f) => { if (!String(f[k] ?? '').trim()) e[k] = t.needed }
  const pick = (k: keyof typeof f) => { if (f[k] === null || f[k] === '') e[k] = t.pickOne }
  if (n === 0) {
    ;(['fullName', 'nationality', 'address'] as const).forEach(need)
    ;(['gender', 'stateOfOrigin', 'stateOfResidence'] as const).forEach(pick)
    if (age.value === null) e.dateOfBirth = t.needed
    else if (age.value < 16 || age.value > 120) e.dateOfBirth = t.tooYoung
    if (!isPhone(f.phone)) e.phone = t.badPhone
    if (f.whatsapp.trim() && !isPhone(f.whatsapp)) e.whatsapp = t.badPhone
    if (!isEmail(f.email)) e.email = site.waitlist.invalid
  }
  if (n === 1) {
    ;(['emName', 'emRelationship'] as const).forEach(need)
    if (!isPhone(f.emPhone)) e.emPhone = t.badPhone
    if (f.emAlt.trim() && !isPhone(f.emAlt)) e.emAlt = t.badPhone
    if (minor.value) {
      ;(['gName', 'gRelationship'] as const).forEach(need)
      if (!isPhone(f.gPhone)) e.gPhone = t.badPhone
      if (!f.gConsent) e.gConsent = t.needed
    }
  }
  if (n === 2) {
    if (!f.genres.length) e.genres = t.pickOne
    need('singingFor')
    ;(['level', 'competedBefore', 'releasedSongs'] as const).forEach(pick)
  }
  if (n === 3) {
    if (!photo.value) e.photo = t.photoNeeded
    if (!isLink(f.auditionVideo)) e.auditionVideo = t.badLink
    if (f.introVideo.trim() && !isLink(f.introVideo)) e.introVideo = t.badLink
  }
  if (n === 4) {
    t.availability.forEach(([k]) => pick(k))
    if (!f.confirmsAge) e.confirmsAge = t.needed
    if (!f.agreesToRules) e.agreesToRules = t.needed
    if (!f.acceptsTerms) e.acceptsTerms = t.needed
    if (!f.signature.trim()) e.signature = t.signatureMismatch
  }
  return e
}

async function focusFirstError() {
  await nextTick()
  const el = top.value?.querySelector<HTMLElement>('[aria-invalid="true"]')
  el?.focus()
}
async function goTo(n: number) {
  step.value = n
  errors.value = {}
  message.value = ''
  await nextTick()
  top.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  top.value?.querySelector<HTMLElement>('input, select, textarea')?.focus({ preventScroll: true })
}
async function next() {
  errors.value = check(step.value)
  if (Object.keys(errors.value).length) { message.value = t.fix; return focusFirstError() }
  await goTo(step.value + 1)
}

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
    if (Object.keys(e).length) {
      if (n !== step.value) await goTo(n)
      errors.value = e
      message.value = t.fix
      return focusFirstError()
    }
  }
  sending.value = true
  message.value = ''
  try {
    const result = await $fetch<Result>(`/api/events/${id.value}/register`, {
      method: 'POST',
      body: {
        name: f.fullName.trim(),
        email: f.email.trim(),
        whatsapp: f.whatsapp.trim(),
        updatesOptIn: f.updatesOptIn,
        website: f.website,
        startedAt,
        photo: photo.value!.data,
        audition: {
          personal: {
            fullName: f.fullName.trim(), dateOfBirth: f.dateOfBirth, gender: f.gender, nationality: f.nationality.trim(),
            stateOfOrigin: f.stateOfOrigin, stateOfResidence: f.stateOfResidence, lga: strOrNull(f.lga),
            address: f.address.trim(), phone: f.phone.trim(),
          },
          emergency: { name: f.emName.trim(), relationship: f.emRelationship.trim(), phone: f.emPhone.trim(), altPhone: strOrNull(f.emAlt) },
          music: {
            stageName: strOrNull(f.stageName), genres: f.genres, otherGenre: f.genres.includes('Others') ? strOrNull(f.otherGenre) : null,
            singingFor: f.singingFor.trim(), level: f.level, competedBefore: f.competedBefore,
            competitionDetails: f.competedBefore ? strOrNull(f.competitionDetails) : null, releasedSongs: f.releasedSongs,
            instruments: strOrNull(f.instruments), inspiration: strOrNull(f.inspiration), journey: strOrNull(f.journey),
          },
          submission: {
            auditionVideo: f.auditionVideo.trim(), introVideo: strOrNull(f.introVideo),
            instagram: strOrNull(f.instagram), facebook: strOrNull(f.facebook), tiktok: strOrNull(f.tiktok),
            youtube: strOrNull(f.youtube), x: strOrNull(f.x),
          },
          availability: {
            physicalAuditionsLagos: f.physicalAuditionsLagos, weeklyCompetitions: f.weeklyCompetitions,
            rehearsalsAndPromotion: f.rehearsalsAndPromotion, travelInNigeria: f.travelInNigeria, wholeCompetition: f.wholeCompetition,
          },
          guardian: minor.value
            ? { name: f.gName.trim(), relationship: f.gRelationship.trim(), phone: f.gPhone.trim(), consent: f.gConsent }
            : null,
          declaration: { confirmsAge: f.confirmsAge, agreesToRules: f.agreesToRules, acceptsTerms: f.acceptsTerms, signature: f.signature.trim() },
        },
      },
    })
    emit('done', result)
  }
  catch (err) {
    const x = err as { statusCode?: number, data?: { statusMessage?: string } }
    message.value = x.statusCode && [404, 409, 422, 429, 503].includes(x.statusCode) && x.data?.statusMessage ? x.data.statusMessage : ev.error
  }
  finally {
    sending.value = false
  }
}

const fid = (k: string) => `au-${k}-${id.value}`
const err = (k: string) => errors.value[k]
</script>

<template>
  <form :id="`rsvp-${event.id}`" ref="top" class="audition" :class="{ flat }" method="post" novalidate :aria-label="`Apply for ${event.title}`" @submit.prevent="step < 4 ? next() : submit()">
    <div class="progress">
      <p class="step-label"><strong>{{ t.steps[step] }}</strong> <span>{{ t.stepOf(step + 1, t.steps.length) }}</span></p>
      <div class="bar" role="progressbar" :aria-valuenow="step + 1" aria-valuemin="1" :aria-valuemax="t.steps.length" :aria-label="t.stepOf(step + 1, t.steps.length)">
        <span v-for="(s, i) in t.steps" :key="s" :class="{ on: i <= step }" />
      </div>
      <p class="small">{{ t.required }}</p>
    </div>

    <!-- 1. About you -->
    <fieldset v-show="step === 0">
      <legend class="sr-only">{{ t.steps[0] }}</legend>
      <div class="f">
        <label :for="`n-${event.id}`">{{ t.fullName }}</label>
        <input :id="`n-${event.id}`" v-model="f.fullName" class="input" autocomplete="name" maxlength="150" :aria-invalid="!!err('fullName')" :aria-describedby="fid('fullName-e')">
        <p :id="fid('fullName-e')" class="bad">{{ err('fullName') }}</p>
      </div>
      <div class="two">
        <div class="f">
          <label :for="fid('dob')">{{ t.dateOfBirth }}</label>
          <input :id="fid('dob')" v-model="f.dateOfBirth" class="input" type="date" :max="today" autocomplete="bday" :aria-invalid="!!err('dateOfBirth')" :aria-describedby="fid('dob-e')">
          <p :id="fid('dob-e')" class="bad">{{ err('dateOfBirth') }}</p>
        </div>
        <div class="f">
          <span :id="fid('gender-l')" class="lbl">{{ t.gender }}</span>
          <div class="seg" role="radiogroup" :aria-labelledby="fid('gender-l')" :aria-invalid="!!err('gender')">
            <label><input v-model="f.gender" type="radio" value="female" :name="fid('gender')"> {{ t.female }}</label>
            <label><input v-model="f.gender" type="radio" value="male" :name="fid('gender')"> {{ t.male }}</label>
          </div>
          <p class="bad">{{ err('gender') }}</p>
        </div>
      </div>
      <div class="f">
        <label :for="fid('nat')">{{ t.nationality }}</label>
        <input :id="fid('nat')" v-model="f.nationality" class="input" maxlength="60" autocomplete="country-name" :aria-invalid="!!err('nationality')">
        <p class="bad">{{ err('nationality') }}</p>
      </div>
      <div class="two">
        <div class="f">
          <label :for="fid('soo')">{{ t.stateOfOrigin }}</label>
          <select :id="fid('soo')" v-model="f.stateOfOrigin" class="input" :aria-invalid="!!err('stateOfOrigin')">
            <option value="" disabled>{{ t.pickState }}</option>
            <option v-for="s in STATES" :key="s" :value="s">{{ s }}</option>
            <option value="Outside Nigeria">Outside Nigeria</option>
          </select>
          <p class="bad">{{ err('stateOfOrigin') }}</p>
        </div>
        <div class="f">
          <label :for="fid('sor')">{{ t.stateOfResidence }}</label>
          <select :id="fid('sor')" v-model="f.stateOfResidence" class="input" :aria-invalid="!!err('stateOfResidence')">
            <option value="" disabled>{{ t.pickState }}</option>
            <option v-for="s in STATES" :key="s" :value="s">{{ s }}</option>
            <option value="Outside Nigeria">Outside Nigeria</option>
          </select>
          <p class="bad">{{ err('stateOfResidence') }}</p>
        </div>
      </div>
      <div class="f">
        <label :for="fid('lga')">{{ t.lga }}</label>
        <input :id="fid('lga')" v-model="f.lga" class="input" maxlength="80">
      </div>
      <div class="f">
        <label :for="fid('addr')">{{ t.address }}</label>
        <input :id="fid('addr')" v-model="f.address" class="input" maxlength="300" autocomplete="street-address" :aria-invalid="!!err('address')">
        <p class="bad">{{ err('address') }}</p>
      </div>
      <div class="two">
        <div class="f">
          <label :for="fid('ph')">{{ t.phone }}</label>
          <input :id="fid('ph')" v-model="f.phone" class="input" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="+234…" :aria-invalid="!!err('phone')">
          <p class="bad">{{ err('phone') }}</p>
        </div>
        <div class="f">
          <label :for="fid('wa')">{{ t.whatsapp }}</label>
          <input :id="fid('wa')" v-model="f.whatsapp" class="input" type="tel" inputmode="tel" maxlength="20" placeholder="+234…" :aria-invalid="!!err('whatsapp')">
          <p class="bad">{{ err('whatsapp') }}</p>
        </div>
      </div>
      <div class="f">
        <label :for="fid('em')">{{ t.email }}</label>
        <input :id="fid('em')" v-model="f.email" class="input" type="email" inputmode="email" autocomplete="email" maxlength="254" :aria-invalid="!!err('email')">
        <p class="bad">{{ err('email') }}</p>
      </div>
    </fieldset>

    <!-- 2. Emergency contact, and a parent or guardian under 18 -->
    <fieldset v-show="step === 1">
      <legend class="sr-only">{{ t.steps[1] }}</legend>
      <div class="f">
        <label :for="fid('emn')">{{ t.emergencyName }}</label>
        <input :id="fid('emn')" v-model="f.emName" class="input" maxlength="100" :aria-invalid="!!err('emName')">
        <p class="bad">{{ err('emName') }}</p>
      </div>
      <div class="f">
        <label :for="fid('emr')">{{ t.relationship }}</label>
        <input :id="fid('emr')" v-model="f.emRelationship" class="input" maxlength="60" :aria-invalid="!!err('emRelationship')">
        <p class="bad">{{ err('emRelationship') }}</p>
      </div>
      <div class="two">
        <div class="f">
          <label :for="fid('emp')">{{ t.emergencyPhone }}</label>
          <input :id="fid('emp')" v-model="f.emPhone" class="input" type="tel" inputmode="tel" maxlength="20" placeholder="+234…" :aria-invalid="!!err('emPhone')">
          <p class="bad">{{ err('emPhone') }}</p>
        </div>
        <div class="f">
          <label :for="fid('ema')">{{ t.emergencyAlt }}</label>
          <input :id="fid('ema')" v-model="f.emAlt" class="input" type="tel" inputmode="tel" maxlength="20" :aria-invalid="!!err('emAlt')">
          <p class="bad">{{ err('emAlt') }}</p>
        </div>
      </div>
      <div v-if="minor" class="guardian">
        <p class="g-title"><strong>{{ t.guardianTitle }}</strong></p>
        <p class="small">{{ t.guardianWhy }}</p>
        <div class="f">
          <label :for="fid('gn')">{{ t.guardianName }}</label>
          <input :id="fid('gn')" v-model="f.gName" class="input" maxlength="100" :aria-invalid="!!err('gName')">
          <p class="bad">{{ err('gName') }}</p>
        </div>
        <div class="two">
          <div class="f">
            <label :for="fid('gr')">{{ t.guardianRelationship }}</label>
            <input :id="fid('gr')" v-model="f.gRelationship" class="input" maxlength="60" :aria-invalid="!!err('gRelationship')">
            <p class="bad">{{ err('gRelationship') }}</p>
          </div>
          <div class="f">
            <label :for="fid('gp')">{{ t.guardianPhone }}</label>
            <input :id="fid('gp')" v-model="f.gPhone" class="input" type="tel" inputmode="tel" maxlength="20" placeholder="+234…" :aria-invalid="!!err('gPhone')">
            <p class="bad">{{ err('gPhone') }}</p>
          </div>
        </div>
        <label class="check"><input v-model="f.gConsent" type="checkbox" :aria-invalid="!!err('gConsent')"> <span>{{ t.guardianConsent }}</span></label>
        <p class="bad">{{ err('gConsent') }}</p>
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
        <div class="chips" role="group" :aria-labelledby="fid('genres-l')" :aria-invalid="!!err('genres')">
          <label v-for="g in GENRES" :key="g" class="chip" :class="{ on: f.genres.includes(g) }">
            <input v-model="f.genres" type="checkbox" :value="g"> {{ g }}
          </label>
        </div>
        <p class="bad">{{ err('genres') }}</p>
      </div>
      <div v-if="f.genres.includes('Others')" class="f">
        <label :for="fid('og')">{{ t.otherGenre }}</label>
        <input :id="fid('og')" v-model="f.otherGenre" class="input" maxlength="60">
      </div>
      <div class="f">
        <label :for="fid('sf')">{{ t.singingFor }}</label>
        <input :id="fid('sf')" v-model="f.singingFor" class="input" maxlength="60" :placeholder="t.singingForHint" :aria-invalid="!!err('singingFor')">
        <p class="bad">{{ err('singingFor') }}</p>
      </div>
      <div class="f">
        <span :id="fid('lvl-l')" class="lbl">{{ t.level }}</span>
        <div class="seg" role="radiogroup" :aria-labelledby="fid('lvl-l')" :aria-invalid="!!err('level')">
          <label><input v-model="f.level" type="radio" value="professional" :name="fid('lvl')"> {{ t.professional }}</label>
          <label><input v-model="f.level" type="radio" value="upcoming" :name="fid('lvl')"> {{ t.upcoming }}</label>
        </div>
        <p class="bad">{{ err('level') }}</p>
      </div>
      <div class="f">
        <span :id="fid('comp-l')" class="lbl">{{ t.competedBefore }}</span>
        <div class="seg" role="radiogroup" :aria-labelledby="fid('comp-l')" :aria-invalid="!!err('competedBefore')">
          <label><input v-model="f.competedBefore" type="radio" :value="true" :name="fid('comp')"> {{ t.yes }}</label>
          <label><input v-model="f.competedBefore" type="radio" :value="false" :name="fid('comp')"> {{ t.no }}</label>
        </div>
        <p class="bad">{{ err('competedBefore') }}</p>
      </div>
      <div v-if="f.competedBefore" class="f">
        <label :for="fid('cd')">{{ t.competitionDetails }}</label>
        <textarea :id="fid('cd')" v-model="f.competitionDetails" class="input area" maxlength="1000" rows="3" />
      </div>
      <div class="f">
        <span :id="fid('rel-l')" class="lbl">{{ t.releasedSongs }}</span>
        <div class="seg" role="radiogroup" :aria-labelledby="fid('rel-l')" :aria-invalid="!!err('releasedSongs')">
          <label><input v-model="f.releasedSongs" type="radio" :value="true" :name="fid('rel')"> {{ t.yes }}</label>
          <label><input v-model="f.releasedSongs" type="radio" :value="false" :name="fid('rel')"> {{ t.no }}</label>
        </div>
        <p class="bad">{{ err('releasedSongs') }}</p>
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
            <label class="button ghost" :aria-describedby="fid('ph-h')" :aria-invalid="!!err('photo')">
              {{ photoBusy ? '…' : photo ? t.photoChange : t.photoAdd }}
              <input class="sr-only" type="file" accept="image/jpeg,image/png,image/webp" :aria-labelledby="fid('ph-l')" @change="pickPhoto">
            </label>
            <p :id="fid('ph-h')" class="small">{{ t.photoHint }}</p>
          </div>
        </div>
        <p class="bad">{{ err('photo') }}</p>
      </div>
      <div class="rules">
        <p>{{ t.videoRules }}</p>
        <p class="small">{{ t.videoHow }}</p>
      </div>
      <div class="f">
        <label :for="fid('av')">{{ t.auditionVideo }}</label>
        <input :id="fid('av')" v-model="f.auditionVideo" class="input" type="url" inputmode="url" maxlength="500" placeholder="https://" :aria-invalid="!!err('auditionVideo')">
        <p class="bad">{{ err('auditionVideo') }}</p>
      </div>
      <div class="f">
        <label :for="fid('iv')">{{ t.introVideo }}</label>
        <input :id="fid('iv')" v-model="f.introVideo" class="input" type="url" inputmode="url" maxlength="500" placeholder="https://" :aria-invalid="!!err('introVideo')">
        <p class="bad">{{ err('introVideo') }}</p>
      </div>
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
        <div class="seg" role="radiogroup" :aria-labelledby="fid(`${k}-l`)" :aria-invalid="!!err(k)">
          <label><input v-model="f[k]" type="radio" :value="true" :name="fid(k)"> {{ t.yes }}</label>
          <label><input v-model="f[k]" type="radio" :value="false" :name="fid(k)"> {{ t.no }}</label>
        </div>
        <p class="bad">{{ err(k) }}</p>
      </div>
      <label class="check"><input v-model="f.confirmsAge" type="checkbox" :aria-invalid="!!err('confirmsAge')"> <span>{{ t.confirmsAge }}</span></label>
      <p class="bad">{{ err('confirmsAge') }}</p>
      <div class="declaration">
        <p><strong>{{ t.declarationTitle }}</strong></p>
        <p class="small">{{ t.declaration }}</p>
        <label class="check"><input v-model="f.agreesToRules" type="checkbox" :aria-invalid="!!err('agreesToRules')"> <span>{{ t.agreesToRules }}</span></label>
        <p class="bad">{{ err('agreesToRules') }}</p>
        <div class="f">
          <label :for="fid('sig')">{{ t.signature }}</label>
          <input :id="fid('sig')" v-model="f.signature" class="input sig" maxlength="150" autocomplete="off" :aria-invalid="!!err('signature')">
          <p class="bad">{{ err('signature') }}</p>
        </div>
      </div>
      <label class="check">
        <input v-model="f.acceptsTerms" type="checkbox" :aria-invalid="!!err('acceptsTerms')">
        <span>I accept the <a href="/terms" target="_blank" rel="noopener">{{ t.termsLink }}</a> and <a href="/privacy" target="_blank" rel="noopener">{{ t.privacyLink }}</a>. *</span>
      </label>
      <p class="bad">{{ err('acceptsTerms') }}</p>
      <label class="check"><input v-model="f.updatesOptIn" type="checkbox"> <span>{{ t.updates }}</span></label>
    </fieldset>

    <div class="trap" aria-hidden="true">
      <label :for="fid('site')">Website</label>
      <input :id="fid('site')" v-model="f.website" type="text" tabindex="-1" autocomplete="off">
    </div>
    <p class="bad msg" role="alert">{{ message }}</p>
    <div class="nav">
      <button v-if="step > 0" class="button ghost" type="button" @click="goTo(step - 1)">{{ t.back }}</button>
      <button class="button" type="submit" :disabled="sending">
        {{ step < 4 ? t.next : sending ? t.sending : t.submit }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.audition { display: grid; gap: 16px; padding: 20px; border-radius: 20px; background: rgba(0, 0, 0, .18); border: 1px solid rgba(243, 248, 220, .14); scroll-margin-top: 16px; }
.flat { background: none; border: 0; border-top: 1px solid rgba(243, 248, 220, .2); border-radius: 0; padding: 28px 0 0; }
.progress { display: grid; gap: 8px; }
.step-label { margin: 0; display: flex; justify-content: space-between; gap: 12px; align-items: baseline; }
.step-label strong { color: var(--pale); font-size: 18px; font-weight: 600; }
.step-label span { opacity: .55; font-size: 14px; }
.bar { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
.bar span { height: 3px; border-radius: 99px; background: rgba(243, 248, 220, .12); transition: background .3s; }
.bar span.on { background: rgba(243, 248, 220, .6); }
fieldset { border: 0; margin: 0; padding: 0; display: grid; gap: 14px; min-width: 0; }
.f { display: grid; gap: 6px; align-content: start; min-width: 0; }
.two { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); }
label, .lbl { font-weight: 500; margin: 0; opacity: .9; }
.input { min-height: 48px; width: 100%; padding: 0 14px; border-radius: 14px; border: 1px solid rgba(243, 248, 220, .22); background: rgba(243, 248, 220, .03); color: var(--pale); font: inherit; }
.input:focus { border-color: rgba(243, 248, 220, .5); outline: none; box-shadow: 0 0 0 3px rgba(243, 248, 220, .08); }
.input[aria-invalid="true"] { border-color: rgba(232, 160, 160, .7); }
select.input option { color: #16210B; }
.area { min-height: 96px; padding: 12px 14px; resize: vertical; }
.sig { font-style: italic; font-size: 18px; }
.seg { display: flex; flex-wrap: wrap; gap: 8px; }
.seg label, .chip {
  display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 16px; border-radius: 999px;
  border: 1px solid rgba(243, 248, 220, .16); font-weight: 500; cursor: pointer;
}
.seg label:has(input:checked), .chip.on { background: rgba(243, 248, 220, .1); color: var(--pale); border-color: rgba(243, 248, 220, .55); }
.seg input, .chip input { accent-color: var(--pale); }
.seg[aria-invalid="true"] label, .chips[aria-invalid="true"] .chip { border-color: rgba(232, 160, 160, .7); }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.chip:has(input:focus-visible) { outline: 2px solid rgba(243, 248, 220, .4); }
.check { display: flex; gap: 10px; align-items: flex-start; font-weight: 400; min-height: 44px; }
.check input { flex: none; width: 20px; height: 20px; margin-top: 3px; accent-color: var(--pale); }
.check a { color: var(--pale); text-decoration: underline; text-underline-offset: 3px; }
.guardian, .declaration, .rules { display: grid; gap: 12px; padding: 16px; border-radius: 16px; background: rgba(243, 248, 220, .025); border: 1px solid rgba(243, 248, 220, .1); }
.g-title, .declaration p, .rules p { margin: 0; }
.photo-row { display: flex; gap: 16px; align-items: center; }
.photo { flex: none; width: 96px; aspect-ratio: 4 / 5; border-radius: 14px; overflow: hidden; display: grid; place-items: center; background: rgba(243, 248, 220, .06); border: 1px dashed rgba(243, 248, 220, .2); }
.photo img { width: 100%; height: 100%; object-fit: cover; }
.photo-side { display: grid; gap: 8px; }
.nav { display: flex; gap: 10px; justify-content: space-between; flex-wrap: wrap; }
.nav .button:last-child { margin-left: auto; }
.button {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; padding: 0 24px; border: 0; border-radius: 999px; cursor: pointer;
  background: var(--pale); color: var(--bottle); font: inherit; font-weight: 600; text-decoration: none;
}
.button.ghost { background: transparent; color: var(--pale); border: 1px solid rgba(243, 248, 220, .2); width: fit-content; }
.button:disabled { opacity: .6; cursor: progress; }
.small { font-size: 15px; opacity: .65; margin: 0; }
.bad { color: rgb(232, 170, 170); font-weight: 400; margin: 0; font-size: 14px; }
.bad:empty { display: none; }
.trap { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
@media (max-width: 599px) {
  .audition:not(.flat) { padding: 16px; margin-inline: -4px; }
  .nav .button { flex: 1; }
}
@media (prefers-reduced-motion: reduce) { .bar span { transition: none; } }
</style>
