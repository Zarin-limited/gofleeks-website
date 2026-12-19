<script setup lang="ts">
import { site } from '~/content/site'
import { policyBlanks, policyByPath } from '~/content/policies'

const props = defineProps<{ path: string }>()
const page = policyByPath(props.path)

const config = useRuntimeConfig()
const siteUrl = config.public.siteUrl.replace(/\/$/, '')
const supportEmail = policyBlanks.supportEmail.value as string
const deleteMailto = supportEmail
  ? `mailto:${supportEmail}?subject=${encodeURIComponent('Delete my account')}&body=${encodeURIComponent('Please delete my Gofleeks account.\n\nUsername:\nPhone number (if any):\n')}`
  : ''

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
  <div>
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="policy-header wrap">
      <a href="/" class="home" :aria-label="`${site.name} home`">
        <BrandMark />
        <BrandWordmark go-color="var(--bottle)" fleeks-color="var(--leaf)" label="" />
      </a>
      <a href="/" class="back">Back to {{ site.name }}</a>
    </header>
    <main id="main" class="policy wrap">
      <article>
        <h1>{{ page.title }}</h1>
        <p v-if="page.effectiveDate" class="meta">
          <strong>Effective date:</strong> <PolicyText text="{{effectiveDate}}" />
        </p>
        <template v-for="(b, i) in page.blocks" :key="i">
          <h2 v-if="'h' in b">{{ b.h }}</h2>
          <p v-else-if="'p' in b"><PolicyText :text="b.p" /></p>
          <ul v-else-if="'list' in b">
            <li v-for="(item, j) in b.list" :key="j"><PolicyText :text="item" /></li>
          </ul>
          <p v-else-if="'deleteRequest' in b" class="request">
            <a v-if="deleteMailto" :href="deleteMailto" class="button">Email a deletion request</a>
            <span v-else>Request by email: <PolicyText text="{{supportEmail}}" /></span>
          </p>
        </template>
      </article>
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.policy-header {
  display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-block: 20px;
}
.home { display: inline-flex; align-items: center; gap: 9px; min-height: 44px; color: var(--bottle); --mark-size: 28px; --wm-u: 9.6px; }
.back {
  display: inline-flex; align-items: center; min-height: 44px; padding: 0 18px; border-radius: 999px;
  background: var(--bottle); color: var(--lemon); font-weight: 600; text-decoration: none; font-size: 16px;
}
.policy article {
  max-width: 760px; margin: 8px auto 64px; padding: clamp(24px, 5vw, 56px);
  background: rgba(255, 255, 255, .55); border: 1px solid rgba(255, 255, 255, .7); border-radius: 28px;
  overflow-wrap: anywhere;
}
h1 { font-family: var(--display); font-weight: 800; font-size: clamp(36px, 6vw, 60px); line-height: 1.05; margin-bottom: 16px; }
h2 { font-family: var(--display); font-weight: 700; font-size: clamp(22px, 2.6vw, 28px); line-height: 1.2; margin: 32px 0 10px; }
p { margin: 0 0 14px; }
ul { margin: 0 0 16px; padding-left: 22px; }
li { margin-bottom: 8px; }
.meta { font-size: 16px; }
.tbc { background: #FFE58A; color: var(--bottle); padding: 0 4px; border-radius: 4px; font-weight: 600; }
.request { margin: 8px 0 20px; }
.button {
  display: inline-flex; align-items: center; min-height: 48px; padding: 0 22px; border-radius: 999px;
  background: var(--bottle); color: var(--lemon); font-weight: 600; text-decoration: none;
}
@media (max-width: 719px) {
  .home :deep(.wordmark) { display: none; }
  .policy article { border-radius: 20px; }
}
</style>
