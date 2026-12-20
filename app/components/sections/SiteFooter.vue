<script setup lang="ts">
import { site } from '~/content/site'
import { policyPages } from '~/content/policies'

// The page is prerendered, so this is the year of the latest build.
const year = new Date().getFullYear()
</script>

<template>
  <footer class="wrap footer">
    <div class="brand">
      <BrandMark />
      <BrandWordmark go-color="var(--bottle)" fleeks-color="var(--leaf)" :label="site.name" />
    </div>
    <nav aria-label="Policies and help" class="links">
      <a v-for="p in policyPages" :key="p.path" :href="p.path">{{ p.footerLabel }}</a>
    </nav>
    <p>{{ site.name }} is a product of {{ site.owner }}.</p>
    <p>© {{ year }} {{ site.owner }}</p>
  </footer>
</template>

<style scoped>
.footer {
  display: flex; justify-content: space-between; align-items: center; gap: 8px 24px; flex-wrap: wrap;
  padding-block: 36px 48px; font-size: 15px; font-weight: 600;
}
.links { display: flex; flex-wrap: wrap; gap: 4px 18px; flex-basis: 100%; order: 3; }
.links a { display: inline-flex; align-items: center; min-height: 44px; }
.brand { display: flex; align-items: center; gap: 8px; --mark-size: 26px; --wm-u: 9px; color: var(--bottle); }
@media (max-width: 719px) {
  .footer { flex-direction: column; align-items: flex-start; }
}
</style>
