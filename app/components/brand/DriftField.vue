<script setup lang="ts">
/** Decorative soft colour field that sits behind the glass. Hidden from assistive tech. */
import type { DriftBlob } from '~/types/drift'

defineProps<{ blobs: DriftBlob[] }>()
</script>

<template>
  <div class="field" aria-hidden="true">
    <span
      v-for="(b, i) in blobs"
      :key="i"
      class="blob"
      :style="{
        left: b.left,
        top: b.top,
        width: b.size,
        height: b.size,
        '--blob-color': b.color,
        '--dx': b.dx,
        '--dy': b.dy,
        '--dur': `${b.duration ?? 16}s`,
        '--o': String(b.opacity ?? 0.75),
      }"
    />
  </div>
</template>
