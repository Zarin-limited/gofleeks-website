<script setup lang="ts">
/**
 * An illustrative chat screen for the Fleekers scene. A concept, not the real app.
 * Message reveal is driven by the enclosing scene's --b1, --ty and --b2 variables.
 */
defineProps<{ first: string, second: string }>()
</script>

<template>
  <div class="app">
    <header class="top">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
      <span class="avatar" />
      <span class="bars"><span class="bar w55" /><span class="bar w30 faint" /></span>
    </header>
    <div class="thread">
      <p class="msg in"><span class="bar w70 light" /><span class="bar w45 light" /></p>
      <p class="msg out m1">{{ first }}</p>
      <p class="chip m2">Community</p>
      <p class="msg in m2"><span class="who" style="background: #A9D3F2" /><span class="bar w60 light" /></p>
      <p class="typing"><span /><span /><span /></p>
      <p class="msg out m3">{{ second }}</p>
    </div>
    <footer class="compose">
      <span class="field" />
      <span class="send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
    </footer>
  </div>
</template>

<style scoped>
.app { position: absolute; inset: 0; display: flex; flex-direction: column; background: #101809; color: var(--pale); font-family: var(--text); }
.top { display: flex; align-items: center; gap: 10px; padding: 40px 14px 12px; border-bottom: 1px solid rgba(243, 248, 220, .1); }
svg { width: 20px; height: 20px; }
.avatar { width: 30px; height: 30px; border-radius: 50%; background: #E2A8DC; flex: none; }
.bars { display: flex; flex-direction: column; gap: 5px; flex: 1; }
.bar { display: block; height: 7px; border-radius: 4px; background: var(--pale); opacity: .7; }
.bar.faint { opacity: .25; }
.bar.light { background: var(--pale); opacity: .55; }
.w70 { width: 70%; } .w60 { width: 60%; } .w55 { width: 55%; } .w45 { width: 45%; } .w30 { width: 30%; }
.thread { flex: 1; display: flex; flex-direction: column; justify-content: flex-end; gap: 10px; padding: 14px 12px; }
.msg { margin: 0; max-width: 80%; padding: 10px 12px; border-radius: 18px; }
.in { align-self: flex-start; width: 62%; display: flex; flex-direction: column; gap: 6px; background: rgba(243, 248, 220, .1); border-bottom-left-radius: 6px; }
.out {
  align-self: flex-end; background: var(--lemon); color: var(--bottle); border-bottom-right-radius: 6px;
  font-family: var(--display); font-weight: 800; font-stretch: 75%; font-size: 17px; line-height: 1.1;
}
.in.m2 { flex-direction: row; align-items: center; gap: 8px; }
.who { width: 18px; height: 18px; border-radius: 50%; flex: none; }
.chip { margin: 6px 0 0; align-self: center; padding: 4px 12px; border-radius: 999px; background: rgba(243, 248, 220, .12); font-size: 11px; font-weight: 600; }
.typing { margin: 0; align-self: flex-start; display: flex; gap: 4px; padding: 10px 12px; border-radius: 999px; background: rgba(243, 248, 220, .1); }
.typing span { width: 6px; height: 6px; border-radius: 50%; background: var(--pale); animation: blink 1.1s infinite ease-in-out; }
.typing span:nth-child(2) { animation-delay: .15s; } .typing span:nth-child(3) { animation-delay: .3s; }
@keyframes blink { 50% { opacity: .25; } }
@media (prefers-reduced-motion: reduce) { .typing span { animation: none; } }
.compose { display: flex; align-items: center; gap: 8px; padding: 10px 12px 18px; }
.field { flex: 1; height: 34px; border-radius: 999px; background: rgba(243, 248, 220, .1); }
.send { width: 34px; height: 34px; border-radius: 50%; background: var(--lemon); color: var(--bottle); display: grid; place-items: center; }

/* Messages arrive as the scene scrolls. With no JS / reduced motion, the variables default to 1. */
.m1 { opacity: var(--b1, 1); transform: translateY(calc((1 - var(--b1, 1)) * 16px)); }
.m2 { opacity: var(--ty, 1); transform: translateY(calc((1 - var(--ty, 1)) * 16px)); }
.typing { opacity: calc(var(--ty, 0) - var(--b2, 1) * 2); }
.m3 { opacity: var(--b2, 1); transform: translateY(calc((1 - var(--b2, 1)) * 16px)); }
</style>
