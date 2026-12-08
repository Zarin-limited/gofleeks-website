<script setup lang="ts">
import type { TileKind } from '~/utils/tiles'

defineProps<{ kind: TileKind }>()
</script>

<template>
  <svg v-if="kind === 'photo'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="8" cy="8" r="3" /><path d="M2 20l7-7 5 5 3-3 5 5" /></svg>
  <svg v-else-if="kind === 'video'" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg>
  <svg v-else-if="kind === 'audio'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 10v4M7 6v12M11 9v6M15 4v16M19 8v8" /></svg>
  <span v-else aria-hidden="true" class="aa">Aa</span>
</template>

<style scoped>
svg { width: 42%; height: auto; }
.aa { font-family: var(--display); font-weight: 900; font-size: clamp(14px, 2.2vw, 28px); }
</style>
