<script setup lang="ts">
import { site } from '~/content/site'
import type { DriftBlob } from '~/types/drift'

const blobs: DriftBlob[] = [
  { left: '60%', top: '10%', size: '520px', color: '#4E8A2E', dx: '-140px', dy: '80px', duration: 17, opacity: .8 },
  { left: '4%', top: '50%', size: '420px', color: '#D6F23A', dx: '120px', dy: '-60px', duration: 21, opacity: .28 },
]
</script>

<template>
  <section id="idea" class="idea dark wipe" aria-label="The idea">
    <DriftField :blobs="blobs" />
    <div class="wrap inner">
      <p class="line display reveal">{{ site.idea }}</p>
    </div>
  </section>
</template>

<style scoped>
.idea { position: relative; overflow: hidden; color: var(--lemon); }
.inner { position: relative; padding-block: var(--section-y); }
.line { max-width: 17em; font-weight: 700; font-stretch: 72%; font-size: clamp(42px, 5.6vw, 80px); line-height: 1; }
</style>
