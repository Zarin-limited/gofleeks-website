<script setup lang="ts">
import { site } from '~/content/site'
</script>

<template>
  <header class="site-header">
    <div class="bar">
      <a href="#top" class="mark">{{ site.name }}</a>
      <nav aria-label="Sections" class="nav">
        <a href="#fleeks" class="nav-link wide-only">Fleeks</a>
        <a href="#fleekers" class="nav-link wide-only">Fleekers</a>
        <a href="#launch" class="nav-link launch">
          <span class="wide-only">{{ site.launchStatus }}</span>
          <span class="narrow-only">Android, soon</span>
        </a>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky; top: 12px; z-index: 10;
  max-width: var(--max); margin: 0 auto; padding: 12px var(--gutter) 0;
}
.bar {
  /* Frosted look without a live backdrop blur: the header floats over moving content the whole
     way down, and re-blurring it every frame was the biggest cause of dropped frames. */
  background: rgba(238, 249, 170, .94); border: 1px solid rgba(255, 255, 255, .7);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .8), 0 12px 32px rgba(22, 33, 11, .16);
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 8px 8px 8px 22px; border-radius: 999px; font-weight: 600;
}
.mark {
  display: inline-flex; align-items: center; min-height: 44px;
  font-family: var(--display); font-weight: 900; font-stretch: 70%;
  font-size: 22px; text-decoration: none; letter-spacing: -0.01em;
}
.nav { display: flex; gap: 4px; font-size: 16px; }
.nav-link {
  display: inline-flex; align-items: center; min-height: 44px; padding: 0 18px;
  border-radius: 999px; text-decoration: none;
}
.nav-link:hover { background: rgba(255, 255, 255, .35); }
.nav-link.launch { background: var(--bottle); color: var(--lemon); }
.nav-link.launch:hover { background: #24321A; }
.narrow-only { display: none; }
@media (max-width: 719px) {
  .site-header { top: 8px; padding-top: 8px; }
  .bar { padding-left: 18px; }
  .mark { font-size: 20px; }
  .wide-only { display: none; }
  .narrow-only { display: inline; }
  .nav-link { font-size: 15px; padding: 0 16px; }
}
</style>
