<script setup lang="ts">
import logo from '~/brand/logo.json'

/**
 * The GOFLEEKS wordmark exactly as the app draws it: wordmark option 02, outlined, with "GO" and
 * "FLEEKS" coloured apart (draft v0.1, pending client approval).
 *
 * Size it with --wm-u on any ancestor: the length of 100 units of the logo's drawing (the whole
 * wordmark is 992 units wide and 246 tall). `stretch` widens only the GO, for the hero slider;
 * the spelling and the FLEEKS never change. `stack` puts GO over FLEEKS for narrow screens.
 */
const props = withDefaults(defineProps<{
  goColor?: string
  fleeksColor?: string
  stretch?: number
  layout?: 'row' | 'stack'
  /** Accessible name. Pass an empty string when something else (a heading) already names it. */
  label?: string
}>(), { goColor: 'currentColor', fleeksColor: 'var(--leaf)', stretch: 1, layout: 'row', label: 'Gofleeks' })

const w = logo.wordmark
const [vx, vy, vw, vh] = w.viewBox.split(' ').map(Number) as [number, number, number, number]
const s = computed(() => props.stretch)
// GO is scaled from its left edge; FLEEKS moves right by however much wider GO became.
const goTransform = computed(() => `translate(${vx} 0) scale(${s.value} 1) translate(${-vx} 0)`)
const fleeksShift = computed(() => `translate(${w.goShift * (s.value - 1)} 0)`)
const rowBox = computed(() => `${vx} ${vy} ${vw + w.goShift * (s.value - 1)} ${vh}`)
const goBox = computed(() => `${w.goBox.x} ${w.goBox.y} ${w.goBox.w * s.value} ${w.goBox.h}`)
const fleeksBox = `${w.fleeksBox.x} ${w.fleeksBox.y} ${w.fleeksBox.w} ${w.fleeksBox.h}`
// Width from --wm-u, and an explicit ratio so every browser derives the height the same way.
const units = (n: number, h: number) => ({ width: `calc(var(--wm-u, 10px) * ${(n / 100).toFixed(3)})`, aspectRatio: `${n.toFixed(1)} / ${h}` })
</script>

<template>
  <span
    v-if="layout === 'stack'"
    class="wordmark stack"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
    :data-stretch="s"
  >
    <svg :viewBox="goBox" :style="units(w.goBox.w * s, w.goBox.h)" class="word go" aria-hidden="true" focusable="false">
      <g :transform="goTransform"><path :d="w.go" :fill="goColor" fill-rule="evenodd" /></g>
    </svg>
    <svg :viewBox="fleeksBox" :style="units(w.fleeksBox.w, w.fleeksBox.h)" class="word fleeks" aria-hidden="true" focusable="false">
      <path :d="w.fleeks" :fill="fleeksColor" fill-rule="evenodd" />
    </svg>
  </span>
  <svg
    v-else
    class="wordmark row"
    :viewBox="rowBox"
    :style="units(vw + w.goShift * (s - 1), vh)"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
    :data-stretch="s"
    focusable="false"
  >
    <g :transform="goTransform"><g class="word go"><path :d="w.go" :fill="goColor" fill-rule="evenodd" /></g></g>
    <g :transform="fleeksShift"><g class="word fleeks"><path :d="w.fleeks" :fill="fleeksColor" fill-rule="evenodd" /></g></g>
  </svg>
</template>

<style scoped>
.wordmark { display: block; flex: none; overflow: visible; }
svg { height: auto; }
.stack { display: inline-flex; flex-direction: column; align-items: center; gap: calc(var(--wm-u, 10px) * .1); }
.stack svg { display: block; overflow: visible; }
.row .word { transform-box: fill-box; }
</style>
