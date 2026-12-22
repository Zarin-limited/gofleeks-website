/** Slides [data-reveal] elements up as they enter the screen. Without this script nothing is hidden. */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:suspense:resolve', () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add('in')
        seen.unobserve(e.target)
      }
    }, { threshold: .15 })
    document.querySelectorAll('[data-reveal]:not(.in)').forEach(el => seen.observe(el))
    document.documentElement.classList.add('reveal-on')
  })
})
