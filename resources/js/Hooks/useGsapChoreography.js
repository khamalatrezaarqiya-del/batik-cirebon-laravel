import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let pluginRegistered = false
if (typeof window !== 'undefined' && !pluginRegistered) {
  gsap.registerPlugin(ScrollTrigger)
  pluginRegistered = true
}

/**
 * Koreografi scroll editorial menggunakan GSAP + ScrollTrigger.
 * - Hormati prefers-reduced-motion melalui gsap.matchMedia().
 * - Bersih dari memory leak lintas navigasi Inertia melalui ctx.revert().
 * - Parallax halus aktif hanya di desktop (>= 769px) agar mobile tetap 60fps.
 */
export function useGsapChoreography(scopeRef, deps = []) {
  useEffect(() => {
    const scope = scopeRef?.current
    if (!scope || typeof window === 'undefined') return undefined

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // 1. Reveal editorial blok tunggal (hanya elemen di bawah lipatan awal agar above-the-fold instan)
        const revealNodes = gsap.utils.toArray('.gsap-reveal', scope)
        revealNodes.forEach((node) => {
          if (node.getBoundingClientRect().top <= window.innerHeight * 0.92) return
          gsap.from(node, {
            y: 26,
            opacity: 0,
            duration: 0.78,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: node,
              start: 'top 88%',
              once: true,
            },
          })
        })

        // 2. Stagger halus untuk grid kartu / daftar editorial
        const staggerParents = gsap.utils.toArray('.gsap-stagger-parent', scope)
        staggerParents.forEach((parent) => {
          const items = parent.querySelectorAll(':scope > .gsap-stagger-item')
          if (!items.length) return
          if (parent.getBoundingClientRect().top <= window.innerHeight * 0.9) return
          gsap.from(items, {
            y: 24,
            opacity: 0,
            duration: 0.72,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: parent,
              start: 'top 86%',
              once: true,
            },
          })
        })

        // 3. Animasi angka statistik naik halus saat masuk layar
        const counters = gsap.utils.toArray('.gsap-counter', scope)
        counters.forEach((el) => {
          const target = Number(el.dataset.target || 0)
          if (!target) return
          const prefix = el.dataset.prefix || ''
          const suffix = el.dataset.suffix || ''
          const state = { val: 0 }
          gsap.to(state, {
            val: target,
            duration: 1.25,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
            onUpdate: () => {
              el.textContent = `${prefix}${Math.round(state.val)}${suffix}`
            },
          })
        })
      }, scope)

      return () => ctx.revert()
    })

    // 3. Scrubbed editorial parallax khusus desktop (>= 769px)
    mm.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const parallaxImgs = gsap.utils.toArray('.gsap-parallax-media img', scope)
        parallaxImgs.forEach((img) => {
          const container = img.closest('.gsap-parallax-media')
          if (!container) return
          gsap.fromTo(
            img,
            { yPercent: -6, scale: 1.09 },
            {
              yPercent: 6,
              scale: 1.09,
              ease: 'none',
              scrollTrigger: {
                trigger: container,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.75,
              },
            }
          )
        })
      }, scope)

      return () => ctx.revert()
    })

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh()
    }, 120)

    return () => {
      window.clearTimeout(refreshId)
      mm.revert()
    }
  }, deps)
}
