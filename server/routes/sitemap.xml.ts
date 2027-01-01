// Every public page, plus each published event, for search engines.
const PAGES = ['/', '/events', '/privacy', '/terms', '/community-guidelines', '/child-safety', '/delete-account', '/support']

export default defineEventHandler(async (event) => {
  const base = useRuntimeConfig(event).public.siteUrl.replace(/\/$/, '')
  const { items } = await $fetch<{ items: { slug?: string | null }[] }>('/api/events').catch(() => ({ items: [] }))
  const paths = [...PAGES, ...items.flatMap(item => (item.slug ? [`/events/${encodeURIComponent(item.slug)}`] : []))]
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${base}${path}</loc></url>`).join('\n')}
</urlset>
`
})
