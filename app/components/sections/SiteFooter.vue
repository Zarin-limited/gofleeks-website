<script setup lang="ts">
import { site } from '~/content/site'

const year = 2026
</script>

<template>
  <footer class="wrap footer">
    <p>{{ site.name }} is a product of {{ site.owner }}.</p>
    <p>© {{ year }} {{ site.owner }}</p>
  </footer>
</template>

<style scoped>
.footer {
  display: flex; justify-content: space-between; gap: 8px 24px; flex-wrap: wrap;
  padding-block: 36px 48px; font-size: 15px; font-weight: 600;
}
</style>
