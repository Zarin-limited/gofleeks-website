<script setup lang="ts">
import { site } from '~/content/site'
import { policyBlanks, policyByPath, policyPages, type PolicyBlock } from '~/content/policies'

const props = defineProps<{ path: string }>()
const page = policyByPath(props.path)

const config = useRuntimeConfig()
const siteUrl = config.public.siteUrl.replace(/\/$/, '')
const supportEmail = policyBlanks.supportEmail.value as string
const deleteMailto = supportEmail
  ? `mailto:${supportEmail}?subject=${encodeURIComponent('Delete my account')}&body=${encodeURIComponent('Please delete my Gofleeks account.\n\nUsername:\n')}`
  : ''

// Each heading starts its own card; whatever comes before the first one is the introduction.
type Section = { id: string, title: string, blocks: PolicyBlock[] }
const intro: PolicyBlock[] = []
const sections: Section[] = []
for (const b of page.blocks) {
  if ('h' in b) sections.push({ id: b.h.toLowerCase().replace(/^\d+\.\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), title: b.h, blocks: [] })
  else (sections.at(-1)?.blocks ?? intro).push(b)
}
const parts: Section[] = [{ id: '', title: '', blocks: intro }, ...sections]

// Short rules and contacts read better as tiles; long legal lists stay as rows.
const tiles = ['/community-guidelines', '/support'].includes(page.path)
const isSteps = (title: string) => page.path === '/delete-account' && title === 'Delete in the app'

useSeoMeta({
  title: `${page.title} · ${site.name}`,
  description: page.description,
  ogTitle: `${page.title} · ${site.name}`,
  ogDescription: page.description,
  ogSiteName: site.name,
  robots: config.public.indexable ? 'index, follow' : 'noindex, nofollow',
})
useHead({ link: siteUrl ? [{ rel: 'canonical', href: `${siteUrl}${page.path}` }] : [] })
</script>

<template>
  <div id="top" class="policy">
    <a class="skip-link" href="#main">Skip to content</a>

    <header class="masthead">
      <div class="wrap">
        <div class="top">
          <a href="/" class="home" :aria-label="`${site.name} home`">
            <BrandWordmark go-color="var(--pale)" fleeks-color="var(--lemon)" label="" />
          </a>
          <a href="/" class="back">Back to {{ site.name }}</a>
        </div>
        <h1 class="display">{{ page.title }}</h1>
        <p class="lead">{{ page.description }}</p>
        <p v-if="page.effectiveDate" class="meta">
          <strong>Effective date:</strong> <PolicyText text="{{effectiveDate}}" />
        </p>
        <nav aria-label="Policy pages" class="tabs">
          <a v-for="p in policyPages" :key="p.path" :href="p.path" :aria-current="p.path === page.path ? 'page' : undefined">{{ p.footerLabel }}</a>
        </nav>
      </div>
    </header>

    <main id="main" class="wrap body" :class="{ single: !sections.length }">
      <nav v-if="sections.length" class="toc" aria-label="On this page">
        <p>On this page</p>
        <ul>
          <li v-for="s in sections" :key="s.id"><a :href="`#${s.id}`">{{ s.title }}</a></li>
        </ul>
      </nav>

      <article>
        <section v-for="part in parts" :id="part.id || undefined" :key="part.id" :class="part.id ? 'card' : 'intro'">
          <h2 v-if="part.title">{{ part.title }}</h2>
          <template v-for="(b, i) in part.blocks" :key="i">
            <p v-if="'p' in b"><PolicyText :text="b.p" /></p>
            <component :is="isSteps(part.title) ? 'ol' : 'ul'" v-else-if="'list' in b" :class="{ tiles, steps: isSteps(part.title) }">
              <li v-for="(item, j) in b.list" :key="j"><PolicyText :text="item" /></li>
            </component>
            <p v-else-if="'deleteRequest' in b">
              <a v-if="deleteMailto" :href="deleteMailto" class="button">Email a deletion request</a>
              <span v-else>Request by email: <PolicyText text="{{supportEmail}}" /></span>
            </p>
          </template>
        </section>
      </article>
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.policy { background: var(--pale); }
.masthead { background: #0b1107; color: var(--pale); padding-bottom: 28px; border-radius: 0 0 36px 36px; }
.top { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-block: 20px; }
.home { display: inline-flex; align-items: center; min-height: 44px; --wm-u: 11px; }
.back, .button {
  display: inline-flex; align-items: center; min-height: 48px; padding: 0 22px; border-radius: 999px;
  background: var(--lemon); color: var(--bottle); font-weight: 700; text-decoration: none; font-size: 16px;
}
.button { background: var(--bottle); color: var(--lemon); }
h1 { margin: clamp(32px, 7vw, 88px) 0 16px; max-width: 12em; color: var(--lemon); font-weight: 900; font-stretch: 68%; font-size: clamp(52px, 9vw, 128px); line-height: .9; overflow-wrap: anywhere; }
.lead { max-width: 34em; font-size: clamp(18px, 2vw, 22px); }
.meta { margin-top: 10px; font-size: 15px; opacity: .75; }
.tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 36px; }
.tabs a {
  display: inline-flex; align-items: center; min-height: 44px; padding: 0 18px; border-radius: 999px;
  border: 1px solid rgba(243, 248, 220, .28); font-size: 15px; font-weight: 600; text-decoration: none; transition: background .2s, color .2s;
}
.tabs a:hover { border-color: var(--lemon); color: var(--lemon); }
.tabs a[aria-current] { background: var(--lemon); border-color: var(--lemon); color: var(--bottle); }
.body { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: clamp(24px, 4vw, 64px); align-items: start; padding-block: 40px 72px; }
.body.single { grid-template-columns: minmax(0, 860px); justify-content: center; }
.toc { position: sticky; top: 20px; max-height: calc(100svh - 40px); overflow: auto; font-size: 15px; }
.toc p { margin: 0 0 8px; font-weight: 700; }
.toc ul { margin: 0; padding: 0; list-style: none; border-left: 2px solid rgba(22, 33, 11, .14); }
.toc a { display: flex; align-items: center; min-height: 44px; margin-left: -2px; padding-left: 14px; border-left: 2px solid transparent; line-height: 1.25; text-decoration: none; }
.toc a:hover { border-left-color: var(--leaf); color: var(--leaf); }
article { display: flex; flex-direction: column; gap: 16px; overflow-wrap: anywhere; }
.intro { padding: 0 4px 8px; font-size: clamp(18px, 1.8vw, 21px); }
.card { padding: clamp(22px, 3.5vw, 40px); background: #fff; border-radius: 26px; scroll-margin-top: 20px; }
.card:target { box-shadow: 0 0 0 3px var(--leaf); }
h2 { margin: 0 0 16px; font-family: var(--display); font-weight: 800; font-stretch: 80%; font-size: clamp(26px, 3vw, 38px); line-height: 1.1; }
p { margin: 0 0 14px; }
section > :last-child { margin-bottom: 0; }
ul, ol { margin: 0 0 16px; padding: 0; list-style: none; }
article li { position: relative; margin-bottom: 10px; padding-left: 24px; }
article li::before { content: ''; position: absolute; left: 2px; top: .55em; width: 9px; height: 9px; border-radius: 3px; background: var(--leaf); }
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 10px; }
article .tiles li { margin: 0; padding: 18px; border-radius: 18px; background: var(--pale); }
article .tiles li::before { content: none; }
.tiles li :deep(strong:first-child) { display: block; margin-bottom: 4px; }
.steps { counter-reset: step; }
article .steps li { counter-increment: step; min-height: 34px; padding: 4px 0 4px 52px; }
article .steps li::before { content: counter(step); left: 0; top: 0; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; background: var(--lemon); font-weight: 700; }
.tbc { background: #FFE58A; color: var(--bottle); padding: 0 4px; border-radius: 4px; font-weight: 600; }
@media (max-width: 859px) {
  .body { grid-template-columns: minmax(0, 1fr); }
  .toc { position: static; max-height: none; }
}
</style>
