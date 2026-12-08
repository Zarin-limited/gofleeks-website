/**
 * Scroll-driven scenes.
 *
 * Every element with [data-scene] is a tall section whose inner stage is pinned
 * (position: sticky). This plugin writes the scene's scroll progress, 0 → 1, into
 * the CSS custom property --p on that element; all motion is pure CSS computed
 * from --p. It never moves the page or intercepts scrolling.
 *
 * Without JavaScript, or with prefers-reduced-motion, the CSS shows every scene
 * in its finished, readable state.
 */
export default defineNuxtPlugin(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  document.documentElement.classList.add('scenes-on')
  let scenes: HTMLElement[] = []
  let queued = false

  const measure = () => {
    queued = false
    const vh = window.innerHeight
    for (const el of scenes) {
      const rect = el.getBoundingClientRect()
      const travel = Math.max(1, rect.height - vh)
      const p = Math.min(1, Math.max(0, -rect.top / travel))
      el.style.setProperty('--p', p.toFixed(4))
    }
  }
  const queue = () => {
    if (!queued) {
      queued = true
      requestAnimationFrame(measure)
    }
  }

  const nuxtApp = useNuxtApp()
  nuxtApp.hook('app:mounted', () => {
    scenes = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'))
    measure()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue, { passive: true })
  })
})
