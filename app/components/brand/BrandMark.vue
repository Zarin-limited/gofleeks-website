<script setup lang="ts">
import logo from '~/brand/logo.json'

/**
 * The ribbon "G with play" mark, from the app's logo geometry (draft v0.1, pending client
 * approval). `ink` is the flat one-colour mark; `glossy` matches the lit lemon mark the app shows
 * on its splash and in the Fleekin header. Decorative: the wordmark beside it carries the name.
 */
withDefaults(defineProps<{ tone?: 'ink' | 'glossy' }>(), { tone: 'ink' })
const uid = useId()
const { d, strokeWidth, viewBox } = logo.mark
</script>

<template>
  <svg class="brand-mark" :viewBox="viewBox" aria-hidden="true" focusable="false">
    <template v-if="tone === 'glossy'">
      <defs>
        <linearGradient :id="`${uid}-body`" x1="0.85" y1="0.1" x2="0.2" y2="0.95">
          <stop offset="0" stop-color="#E8FF6A" />
          <stop offset="0.45" stop-color="#D6F23A" />
          <stop offset="1" stop-color="#7DBE2C" />
        </linearGradient>
        <linearGradient :id="`${uid}-shine`" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.85" />
          <stop offset="0.6" stop-color="#FFFFFF" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path :d="d" fill="none" stroke="#3F7424" :stroke-width="strokeWidth" stroke-linecap="round" stroke-linejoin="round" transform="translate(1.2 2.2)" opacity="0.55" />
      <path :d="d" fill="none" :stroke="`url(#${uid}-body)`" :stroke-width="strokeWidth" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M30 22 Q36 11 47 15 Q62 22 83 33" fill="none" :stroke="`url(#${uid}-shine)`" stroke-width="3.2" stroke-linecap="round" transform="translate(0 -5)" />
    </template>
    <path v-else :d="d" fill="none" stroke="currentColor" :stroke-width="strokeWidth" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
</template>

<style scoped>
.brand-mark { display: block; width: var(--mark-size, 1em); height: var(--mark-size, 1em); flex: none; overflow: visible; }
</style>
