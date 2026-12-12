const TACTILE_SELECTOR = [
  '.button',
  '.card-add',
  '.chip',
  '.variant-chip',
  '.variant-card',
  '.variant-type-tab',
  '.package-option',
  '.detail-media-btn',
  '.carousel-nav-btn',
  '.hero-arrow',
  '.icon-btn',
  '.filter-opt',
  '.size-tab',
  '.page-item',
  '.active-chip',
  '.quantity button',
  '.star-btn',
  '.toast-action',
  '.radio-row',
].join(', ')

const LIGHT_RIPPLE_SELECTOR = '.button:not(.ghost):not(.custom-wa-btn), .card-add.done, .chip.active, .variant-type-tab.active, .package-option.active, .size-tab.active, .page-item.active, .carousel-nav-btn:hover'

let initialized = false

export function initTactileFeedback() {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') return
  initialized = true

  const prefersReduced = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      if (prefersReduced()) return

      const raw = e.target
      if (!(raw instanceof Element)) return
      const target = raw.closest(TACTILE_SELECTOR)
      if (!target || target.matches(':disabled') || target.getAttribute('aria-disabled') === 'true') return

      const rect = target.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      const size = Math.max(rect.width, rect.height) * 2.15
      const x = e.clientX - rect.left - size / 2
      const y = e.clientY - rect.top - size / 2

      const ripple = document.createElement('span')
      const isLightWave = target.matches(LIGHT_RIPPLE_SELECTOR)
      ripple.className = `tactile-ripple ${isLightWave ? 'tactile-ripple-light' : 'tactile-ripple-warm'}`
      ripple.style.width = `${size}px`
      ripple.style.height = `${size}px`
      ripple.style.left = `${x}px`
      ripple.style.top = `${y}px`

      target.appendChild(ripple)

      const cleanup = () => {
        if (ripple.parentNode) ripple.remove()
      }
      ripple.addEventListener('animationend', cleanup, { once: true })
      window.setTimeout(cleanup, 560)

      target.classList.remove('is-tapped')
      void target.offsetWidth
      target.classList.add('is-tapped')
      window.setTimeout(() => target.classList.remove('is-tapped'), 320)

      if (e.pointerType === 'touch' && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(8)
        } catch {
          // ignore blocked vibration
        }
      }
    },
    { passive: true }
  )
}
