<script setup lang="ts">
/**
 * An illustrative feed screen for the phone mockup. It is a concept, not the real app:
 * names, captions and counts are abstract bars, never invented people or numbers.
 */
const posts = makeTiles(6).slice(1, 4).map((t, i) => ({ ...t, avatar: ['#E2A8DC', '#A9D3F2', '#4E8A2E'][i]!, tall: i % 2 === 0 }))
</script>

<template>
  <div class="app">
    <header class="top">
      <span class="logo">Gofleeks</span>
      <span class="icons">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></svg>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg>
      </span>
    </header>
    <div class="feed">
      <div class="scroller">
        <article v-for="(post, i) in posts" :key="i" class="post">
          <div class="who">
            <span class="avatar" :style="{ background: post.avatar }" />
            <span class="bars"><span class="bar w60" /><span class="bar w35 faint" /></span>
          </div>
          <div class="media" :class="{ tall: post.tall }" :style="{ background: post.bg, color: post.fg }">
            <TileGlyph :kind="post.kind" />
          </div>
          <div class="actions">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" /></svg>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v14" /></svg>
          </div>
          <span class="bar w80 faint" />
        </article>
      </div>
    </div>
    <nav class="tabs">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
      <span class="plus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg></span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></svg>
      <span class="me" />
    </nav>
  </div>
</template>

<style scoped>
.app { position: absolute; inset: 0; display: flex; flex-direction: column; background: #FBFDF2; color: var(--bottle); font-family: var(--text); }
.top { display: flex; align-items: center; justify-content: space-between; padding: 40px 16px 10px; }
.logo { font-family: var(--display); font-weight: 900; font-stretch: 70%; font-size: 19px; }
.icons { display: flex; gap: 12px; }
svg { width: 20px; height: 20px; }
.feed { position: relative; flex: 1; overflow: hidden; }
/* The feed scrolls with the page: --p comes from the enclosing scene. */
.scroller { padding: 4px 12px; display: flex; flex-direction: column; gap: 14px; transform: translateY(calc(var(--p, 0) * -38%)); }
.post { display: flex; flex-direction: column; gap: 8px; }
.who { display: flex; align-items: center; gap: 8px; }
.avatar { width: 28px; height: 28px; border-radius: 50%; flex: none; }
.bars { display: flex; flex-direction: column; gap: 5px; flex: 1; }
.bar { display: block; height: 7px; border-radius: 4px; background: var(--bottle); opacity: .75; }
.bar.faint { opacity: .22; }
.w80 { width: 80%; } .w60 { width: 60%; } .w35 { width: 35%; }
.media { aspect-ratio: 1; border-radius: 18px; display: grid; place-items: center; }
.media.tall { aspect-ratio: 4 / 5; }
.media :deep(svg) { width: 30%; height: auto; }
.actions { display: flex; gap: 14px; }
.tabs {
  display: flex; align-items: center; justify-content: space-around; padding: 10px 10px 18px;
  background: rgba(251, 253, 242, .9); border-top: 1px solid rgba(22, 33, 11, .08);
}
.plus { width: 38px; height: 38px; border-radius: 14px; background: var(--lemon); display: grid; place-items: center; }
.me { width: 22px; height: 22px; border-radius: 50%; background: #E2A8DC; border: 2px solid var(--bottle); }
</style>
