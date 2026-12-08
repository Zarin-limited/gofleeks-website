<script setup lang="ts">
/** A plain, CSS-drawn phone frame for concept illustrations. Not a screenshot of the real app. */
</script>

<template>
  <div class="phone" aria-hidden="true">
    <div class="screen">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.phone {
  width: var(--phone-w, clamp(220px, 22vw, 300px)); aspect-ratio: 9 / 19.2;
  border-radius: 48px; padding: 10px; background: var(--bottle);
  box-shadow: 0 40px 90px rgba(22, 33, 11, .35), inset 0 0 0 2px #2c3a1f;
}
.screen {
  position: relative; width: 100%; height: 100%; border-radius: 38px; overflow: hidden;
  background: #F3F8DC; display: grid; place-items: center;
}
.screen::before {
  content: ''; position: absolute; top: 12px; left: 50%; translate: -50% 0;
  width: 30%; height: 18px; border-radius: 999px; background: var(--bottle);
}
</style>
