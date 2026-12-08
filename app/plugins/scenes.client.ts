/**
 * Scroll-driven scenes.
 *
 * Every element with [data-scene] is a tall section whose inner stage is pinned
 * (position: sticky). This plugin writes the scene's progress, 0 → 1, into the CSS
 * custom property --p on that element; all motion is pure CSS computed from --p.
 * It never moves the page or intercepts scrolling.
 *
 * Smoothness:
 * - The value written is eased towards the scroll position (critically damped,
 *   frame-rate independent), so wheel "notches" and touch flings glide instead of
 *   stepping.
 * - --p is only written when its value changes. Off-screen scenes sit at 0 or 1, so
 *   style recalculation stays confined to the scene being watched.
 *
 * Without JavaScript, or with prefers-reduced-motion, the CSS shows every scene in its
 * finished, readable state.
 */
interface SceneState { el: HTMLElement, target: number, current: number, written: string }

const EASE_MS = 110 // time constant of the easing for mouse and trackpad; lower is snappier
const SETTLE = 0.0004 // stop animating once this close to the target

export default defineNuxtPlugin(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  document.documentElement.classList.add('scenes-on')
  // Touch scrolling (drag + momentum) already reports a position every frame, so on touch
  // screens the scenes follow the finger directly; easing would only add lag and extra work.
  const easeMs = window.matchMedia('(pointer: coarse)').matches ? 0 : EASE_MS
  let scenes: SceneState[] = []
  let running = false
  let last = 0

  const readTargets = () => {
    const vh = window.innerHeight
    for (const s of scenes) {
      const rect = s.el.getBoundingClientRect()
      const travel = Math.max(1, rect.height - vh)
      s.target = Math.min(1, Math.max(0, -rect.top / travel))
    }
  }

  const write = (s: SceneState) => {
    const v = s.current.toFixed(4)
    if (v !== s.written) {
      s.el.style.setProperty('--p', v)
      s.written = v
    }
  }

  const frame = (now: number) => {
    // First frame after a pause has no previous timestamp: assume one 60 Hz frame.
    const dt = last ? Math.min(64, now - last) : 16.7
    last = now
    readTargets()
    const k = easeMs ? 1 - Math.exp(-dt / easeMs) : 1
    let moving = false
    for (const s of scenes) {
      const diff = s.target - s.current
      if (Math.abs(diff) > SETTLE) {
        s.current += diff * k
        moving = true
      }
      else {
        s.current = s.target
      }
      write(s)
    }
    if (moving) requestAnimationFrame(frame)
    else { running = false; last = 0 }
  }

  const kick = () => {
    if (!running) {
      running = true
      requestAnimationFrame(frame)
    }
  }

  const snap = () => {
    readTargets()
    for (const s of scenes) { s.current = s.target; write(s) }
  }

  const nuxtApp = useNuxtApp()
  nuxtApp.hook('app:mounted', () => {
    scenes = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'))
      .map(el => ({ el, target: 0, current: 0, written: '' }))
    snap() // land in the right place on load or reload mid-page, without animating
    window.addEventListener('scroll', kick, { passive: true })
    window.addEventListener('resize', () => { snap(); kick() }, { passive: true })
  })
})
