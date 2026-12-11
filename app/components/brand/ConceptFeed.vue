<script setup lang="ts">
/**
 * An illustrative Fleekin screen for the phone mockup, laid out like the app's: the GOFLEEKS
 * lockup and notifications at the top, the posting bar, Fleeks with who can see them, a red like,
 * and the five tabs. It is a concept, not a screenshot: names, captions and counts are abstract
 * bars, never invented people or numbers.
 */
const audiences = ['Public', 'Followers', 'Public']
const posts = makeTiles(6).slice(1, 4).map((t, i) => ({
  ...t, avatar: ['#E2A8DC', '#A9D3F2', '#4E8A2E'][i]!, tall: i % 2 === 0, audience: audiences[i]!, liked: i === 0,
}))
const tabs = ['Fleekin', 'Discover', 'Create', 'Fleekers', 'Profile'] as const
</script>

<template>
  <div class="app">
    <header class="top">
      <span class="logo"><BrandMark tone="glossy" /><BrandWordmark go-color="var(--bottle)" fleeks-color="#3F7424" label="" /></span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></svg>
    </header>
    <div class="posting"><span class="me small" /><span class="field" /><span class="plus small"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg></span></div>
    <div class="feed">
      <div class="scroller">
        <article v-for="(post, i) in posts" :key="i" class="post">
          <div class="who">
            <span class="avatar" :style="{ background: post.avatar }" />
            <span class="bars"><span class="bar w60" /><span class="bar w35 faint" /></span>
            <span class="audience">{{ post.audience }}</span>
          </div>
          <div class="media" :class="{ tall: post.tall }" :style="{ background: post.bg, color: post.fg }">
            <TileGlyph :kind="post.kind" />
          </div>
          <div class="actions">
            <svg :class="{ liked: post.liked }" viewBox="0 0 24 24" :fill="post.liked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" /></svg>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v14" /></svg>
          </div>
          <span class="bar w80 faint" />
        </article>
      </div>
    </div>
    <nav class="tabs">
      <span v-for="tab in tabs" :key="tab" class="tab" :class="{ on: tab === 'Fleekin' }">
        <svg v-if="tab === 'Fleekin'" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>
        <svg v-else-if="tab === 'Discover'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></svg>
        <svg v-else-if="tab === 'Create'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="6" /><path d="M12 8v8M8 12h8" /></svg>
        <svg v-else-if="tab === 'Fleekers'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg>
        <span v-else class="me" />
        <span class="label">{{ tab }}</span>
      </span>
    </nav>
  </div>
</template>

<style scoped>
.app { position: absolute; inset: 0; display: flex; flex-direction: column; background: #FBFDF2; color: var(--bottle); font-family: var(--text); }
.top { display: flex; align-items: center; justify-content: space-between; padding: 38px 14px 8px; }
.logo { display: flex; align-items: center; gap: 5px; --mark-size: 20px; --wm-u: 7px; }
.posting { display: flex; align-items: center; gap: 8px; margin: 0 12px 8px; padding: 6px; border-radius: 999px; background: rgba(22, 33, 11, .06); }
.posting .field { flex: 1; height: 7px; margin-right: 30%; border-radius: 4px; background: var(--bottle); opacity: .2; }
.small { width: 20px !important; height: 20px !important; border-radius: 50% !important; }
.posting .plus.small svg { width: 12px; height: 12px; }
svg:not(.brand-mark, .wordmark) { width: 20px; height: 20px; }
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
.audience { flex: none; padding: 2px 7px; border-radius: 999px; background: rgba(78, 138, 46, .14); color: #3F7424; font-size: 9px; font-weight: 700; }
.actions { display: flex; gap: 14px; }
.liked { color: #E5383B; }
.tabs {
  display: flex; align-items: flex-start; justify-content: space-around; padding: 7px 4px 20px;
  background: #FBFDF2; border-top: 1px solid rgba(22, 33, 11, .08);
}
.tab { display: flex; flex-direction: column; align-items: center; gap: 2px; width: 20%; color: rgba(22, 33, 11, .55); }
.tab.on { color: #3F7424; }
.tab svg { width: 18px; height: 18px; }
.label { font-size: 8px; font-weight: 600; line-height: 1; }
.plus { width: 38px; height: 38px; border-radius: 14px; background: var(--lemon); display: grid; place-items: center; }
.me { width: 18px; height: 18px; border-radius: 50%; background: #E2A8DC; border: 2px solid currentColor; }
</style>
