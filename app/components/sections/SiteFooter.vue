<script setup lang="ts">
import { site } from '~/content/site'
import { policyPages } from '~/content/policies'

// The page is prerendered, so this is the year of the latest build.
const year = new Date().getFullYear()
// Section links work from the policy pages too, which have none of the sections themselves.
const route = useRoute()
const home = computed(() => (route.path === '/' ? '' : '/'))
const links = [
  { href: '#fleeks', label: site.fleeks.term },
  { href: '#ways', label: site.footer.ways },
  { href: '#audience', label: site.footer.audience },
  { href: '#fleekers', label: site.fleekers.term },
  { href: '#gofleekers', label: site.gofleekers.term },
]
</script>

<template>
  <footer class="footer">
    <div class="wrap">
      <div class="top">
        <p class="slogan display">{{ site.footer.slogan }}</p>
        <a class="cta" :href="`${home}#launch`">{{ site.waitlist.heading }} <span aria-hidden="true">↗</span></a>
      </div>

      <div class="cols">
        <div class="brand">
          <div class="mark">
            <BrandMark />
            <BrandWordmark go-color="var(--pale)" fleeks-color="var(--lemon)" :label="site.name" />
          </div>
        </div>
        <nav :aria-label="site.footer.explore">
          <p class="head">{{ site.footer.explore }}</p>
          <ul>
            <li v-for="l in links" :key="l.href"><a :href="home + l.href">{{ l.label }}</a></li>
          </ul>
        </nav>
        <div>
          <p class="head">{{ site.footer.company }}</p>
          <p>{{ site.name }} is a product of {{ site.owner }}.</p>
          <p class="age">{{ site.footer.age }}</p>
        </div>
      </div>

      <nav aria-label="Policies and help" class="policies">
        <a v-for="p in policyPages" :key="p.path" :href="p.path">{{ p.footerLabel }}</a>
      </nav>

      <div class="legal">
        <p>© {{ year }} {{ site.owner }}</p>
        <a href="#top">{{ site.footer.top }} <span aria-hidden="true">↑</span></a>
      </div>

      <BrandWordmark class="giant" go-color="transparent" fleeks-color="transparent" label="" />
    </div>
  </footer>
</template>

<style scoped>
.footer { background: #0b1107; color: var(--pale); padding-block: clamp(64px, 8vw, 112px) 24px; border-top: 6px solid var(--lemon); }
.top { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 28px; padding-bottom: 56px; border-bottom: 1px solid rgba(243, 248, 220, .18); }
.slogan { max-width: 9em; color: var(--lemon); font-weight: 900; font-stretch: 68%; font-size: clamp(52px, 8vw, 124px); line-height: .9; }
.cta { display: inline-flex; align-items: center; gap: 20px; min-height: 56px; padding: 0 30px; border-radius: 999px; background: var(--lemon); color: var(--bottle); font-weight: 700; text-decoration: none; }
.cols { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 32px; padding-block: 48px; }
.mark { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; --mark-size: 28px; --wm-u: 11px; color: var(--lemon); }
.head { margin-bottom: 8px; color: var(--lemon); font-weight: 700; }
ul { list-style: none; margin: 0; padding: 0; }
li a { display: inline-flex; align-items: center; min-height: 40px; text-decoration: none; transition: transform .2s var(--ease-out), color .2s; }
li a:hover { color: var(--lemon); transform: translateX(8px); }
.age { margin-top: 10px; opacity: .7; }
.policies { display: flex; flex-wrap: wrap; gap: 4px 22px; padding-bottom: 16px; font-size: 15px; }
.policies a { display: inline-flex; align-items: center; min-height: 44px; }
.legal { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; font-size: 15px; }
.legal a { display: inline-flex; align-items: center; min-height: 44px; }
/* Hollow and faded, dying away toward the bottom; fills softly under the pointer. */
.footer .giant {
  width: 100% !important; margin-top: 40px; opacity: .3; transition: opacity .5s;
  -webkit-mask-image: linear-gradient(to bottom, #000 25%, rgba(0, 0, 0, .15));
  mask-image: linear-gradient(to bottom, #000 25%, rgba(0, 0, 0, .15));
}
.footer .giant:hover { opacity: .55; }
.giant :deep(path) { stroke: var(--lemon); stroke-width: 2px; vector-effect: non-scaling-stroke; transition: fill .5s; }
.giant:hover :deep(path) { fill: var(--lemon); }
@media (max-width: 719px) { .cols { grid-template-columns: 1fr 1fr; } .brand { grid-column: 1 / -1; } }
@media (prefers-reduced-motion: reduce) { li a, .giant :deep(path) { transition: none; } }
</style>
