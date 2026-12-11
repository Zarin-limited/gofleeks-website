<script setup lang="ts">
/**
 * An Android phone frame: thin even bezels, a centred punch-hole camera, a status bar and the
 * gesture handle. With `src` it shows a real screenshot from the app (the screenshot already has
 * its own status bar, so the drawn one is hidden). Without it, the slot holds a concept screen.
 */
const props = defineProps<{ src?: string, alt?: string }>()
const shot = computed(() => Boolean(props.src))
</script>

<template>
  <div class="phone" :aria-hidden="shot ? undefined : 'true'">
    <span class="key power" />
    <span class="key volume" />
    <div class="screen">
      <img v-if="shot" class="shot" :src="src" :alt="alt ?? ''" loading="lazy" decoding="async">
      <template v-else>
        <slot />
        <div class="status">
          <span class="time">9:41</span>
          <span class="icons"><i class="signal" /><i class="wifi" /><i class="battery" /></span>
        </div>
        <span class="handle" />
      </template>
      <span class="camera" />
    </div>
  </div>
</template>

<style scoped>
.phone {
  /* Never taller than the room under the header: sized by width, capped by the viewport height. */
  --w: var(--phone-w, min(clamp(220px, 22vw, 300px), calc((100svh - 230px) * .46)));
  position: relative; width: var(--w); aspect-ratio: 9 / 19.5;
  border-radius: calc(var(--w) * .135); padding: calc(var(--w) * .028);
  background: linear-gradient(160deg, #2a3820, #0f1708 60%);
  box-shadow: 0 40px 90px rgba(22, 33, 11, .35), inset 0 0 0 1.5px #3a4a2c, inset 0 0 0 3px #0b1105;
}
.key { position: absolute; right: -3px; width: 3px; border-radius: 0 2px 2px 0; background: #2a3820; }
.power { top: 24%; height: 8%; }
.volume { top: 36%; height: 15%; }
.screen {
  position: relative; width: 100%; height: 100%; overflow: hidden;
  border-radius: calc(var(--w) * .11); background: #FBFDF2;
}
.shot { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: top; }
.camera {
  position: absolute; z-index: 3; top: calc(var(--w) * .035); left: 50%; translate: -50% 0;
  width: calc(var(--w) * .045); aspect-ratio: 1; border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #33402a, #050803 60%);
}
.status {
  position: absolute; z-index: 2; inset: 0 0 auto; height: calc(var(--w) * .11);
  display: flex; align-items: center; justify-content: space-between; padding: 0 calc(var(--w) * .08);
  font: 600 calc(var(--w) * .042) / 1 var(--text); color: var(--status-ink, var(--bottle));
}
.icons { display: flex; align-items: center; gap: calc(var(--w) * .018); }
.icons i { display: block; background: currentColor; }
.signal { width: calc(var(--w) * .04); height: calc(var(--w) * .04); clip-path: polygon(100% 0, 100% 100%, 0 100%); }
.wifi { width: calc(var(--w) * .048); height: calc(var(--w) * .036); clip-path: polygon(50% 100%, 0 25%, 20% 0, 80% 0, 100% 25%); }
.battery { width: calc(var(--w) * .024); height: calc(var(--w) * .044); border-radius: 2px; }
.handle {
  position: absolute; z-index: 2; bottom: calc(var(--w) * .022); left: 50%; translate: -50% 0;
  width: 34%; height: 4px; border-radius: 4px; background: var(--status-ink, var(--bottle)); opacity: .55;
}
</style>
