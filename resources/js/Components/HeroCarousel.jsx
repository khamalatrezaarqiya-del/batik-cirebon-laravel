import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'

const AUTOPLAY_MS = 5000

const SLIDES = {
  id: [
    {
      id: 'mega-mendung',
      image: '/images/campaigns/hero-1.jpg',
      alt: 'Kain batik tulis Mega Mendung Sogan Batik Daffa terhampar di atas batu travertine',
      focal: '72% 45%',
      headline: 'Warisan Mega Mendung',
      description: 'Kain batik tulis, cap, dan kombinasi pesisiran Cirebon karya pengrajin Panembahan, Plered.',
      ctaLabel: 'Jelajahi Koleksi Kain',
      ctaHref: '/katalog?cat=kain',
    },
    {
      id: 'busana-kontemporer',
      image: '/images/campaigns/hero-2.jpg',
      alt: 'Koleksi busana batik kontemporer Batik Daffa dengan potongan rapi dan warna sogan hangat',
      focal: '72% 20%',
      headline: 'Busana Batik Kontemporer',
      description: 'Potongan rapi dan sejuk untuk keseharian maupun acara formal dengan pilihan bahan unggulan.',
      ctaLabel: 'Lihat Koleksi Pakaian',
      ctaHref: '/katalog?cat=pakaian',
    },
    {
      id: 'ketelitian-canting',
      image: '/images/campaigns/hero-3.jpg',
      alt: 'Lipatan kain batik Kawung dan Singaan bersama canting kuningan di atas linen hangat',
      focal: '68% 48%',
      headline: 'Ketelitian di Setiap Canting',
      description: 'Dikerjakan langsung oleh tim pengrajin lokal Batik Daffa di Cirebon dengan karakter motif otentik.',
      ctaLabel: 'Belanja Sekarang',
      ctaHref: '/katalog',
    },
  ],
  en: [
    {
      id: 'mega-mendung',
      image: '/images/campaigns/hero-1.jpg',
      alt: 'Hand-drawn Mega Mendung Sogan batik fabric draped over travertine stone',
      focal: '72% 45%',
      headline: 'Mega Mendung Heritage',
      description: 'Hand-drawn and stamped batik textiles crafted by Panembahan, Plered artisans in Cirebon.',
      ctaLabel: 'Explore Fabrics',
      ctaHref: '/katalog?cat=kain',
    },
    {
      id: 'busana-kontemporer',
      image: '/images/campaigns/hero-2.jpg',
      alt: 'Contemporary tailored Indonesian sogan batik apparel in a warm minimalist pavilion',
      focal: '72% 20%',
      headline: 'Contemporary Batik Wear',
      description: 'Clean, breathable tailoring designed for everyday elegance and formal occasions.',
      ctaLabel: 'Shop Apparel',
      ctaHref: '/katalog?cat=pakaian',
    },
    {
      id: 'ketelitian-canting',
      image: '/images/campaigns/hero-3.jpg',
      alt: 'Folded Cirebon batik tulis fabrics beside a brass canting tool on ivory linen',
      focal: '68% 48%',
      headline: 'Craft in Every Stroke',
      description: 'Traditional canting and hand-stamping on Viscose, Doby, Cotton, and ATBM fabrics.',
      ctaLabel: 'Shop Collection',
      ctaHref: '/katalog',
    },
  ],
}

const IconChevronLeft = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m15 18-6-6 6-6" />
  </svg>
)

const IconChevronRight = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 18 6-6-6-6" />
  </svg>
)

const IconArrowRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
)

const EN_SLIDE_MAP = {
  'Warisan Mega Mendung': {
    headline: 'Mega Mendung Heritage',
    description: 'Hand-drawn, stamped, and combination coastal Cirebonese batik crafted by Panembahan, Plered artisans since the 2000s.',
    ctaLabel: 'Explore Fabrics',
  },
  'Busana Batik Kontemporer': {
    headline: 'Contemporary Batik Wear',
    description: 'Curated shirts, blouses, and dresses tailored in Viscose, Doby, Cotton, and handwoven ATBM fabrics.',
    ctaLabel: 'Shop Apparel',
  },
  'Ketelitian di Setiap Canting': {
    headline: 'Craft in Every Stroke',
    description: 'Handcrafted directly by Batik Daffa local artisans in Panembahan, Cirebon for retail and wholesale.',
    ctaLabel: 'Shop Collection',
  },
}

function localizeSlide(slide, lang) {
  if (lang !== 'en') return slide
  const mapped = EN_SLIDE_MAP[slide.headline]
  if (!mapped) return slide
  return {
    ...slide,
    headline: mapped.headline,
    description: mapped.description,
    ctaLabel: mapped.ctaLabel,
  }
}

export default function HeroCarousel({ lang = 'id', slides: dynamicSlides = [] }) {
  const slides = dynamicSlides?.length
    ? dynamicSlides.map((s) => localizeSlide(s, lang))
    : (SLIDES[lang] || SLIDES.id)
  const [index, setIndex] = useState(0)
  const [hoverPaused, setHoverPaused] = useState(false)
  const [focusPaused, setFocusPaused] = useState(false)
  const [inView, setInView] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)

  const sectionRef = useRef(null)
  const touchStartX = useRef(null)
  const touchStartY = useRef(null)

  useEffect(() => {
    if (index >= slides.length) setIndex(0)
  }, [slides.length, index])

  const goTo = useCallback(
    (next) => {
      setIndex((prev) => {
        const len = slides.length
        if (len <= 1) return 0
        const target = typeof next === 'function' ? next(prev) : next
        return ((target % len) + len) % len
      })
    },
    [slides.length]
  )

  const prevSlide = useCallback(() => goTo((i) => i - 1), [goTo])
  const nextSlide = useCallback(() => goTo((i) => i + 1), [goTo])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(mq.matches)
    sync()
    mq.addEventListener?.('change', sync)
    return () => mq.removeEventListener?.('change', sync)
  }, [])

  useEffect(() => {
    const node = sectionRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true)
      },
      { threshold: 0.2 }
    )
    io.observe(node)
    return () => io.disconnect()
  }, [])

  const isPaused = hoverPaused || focusPaused

  // Gerak otomatis setiap 5 detik; reset penuh ke 5 detik setiap ganti slide
  useEffect(() => {
    if (slides.length <= 1 || isPaused || !inView || reducedMotion) return
    const id = window.setTimeout(() => {
      setIndex((prev) => (prev + 1) % slides.length)
    }, AUTOPLAY_MS)
    return () => window.clearTimeout(id)
  }, [index, isPaused, inView, reducedMotion, slides.length])

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      prevSlide()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      nextSlide()
    }
  }

  const onTouchStart = (e) => {
    const t = e.touches?.[0]
    if (!t) return
    touchStartX.current = t.clientX
    touchStartY.current = t.clientY
  }

  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const t = e.changedTouches?.[0]
    if (!t) return
    const dx = t.clientX - touchStartX.current
    const dy = t.clientY - (touchStartY.current ?? t.clientY)
    touchStartX.current = null
    touchStartY.current = null
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) nextSlide()
      else prevSlide()
    }
  }

  const showProgressAnim = slides.length > 1 && inView && !reducedMotion
  const activeSlide = slides[index] || slides[0]
  const slideNumber = String(index + 1).padStart(2, '0')
  const totalSlides = String(slides.length).padStart(2, '0')

  const scrollToStory = () => {
    const target = document.getElementById('atelier-story')
    target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  return (
    <section
      ref={sectionRef}
      className="hero-carousel hero-landing"
      aria-roledescription="carousel"
      aria-label={lang === 'en' ? 'Batik Daffa campaign highlights' : 'Kampanye koleksi Batik Daffa'}
      onFocus={(e) => {
        if (e.target?.matches?.(':focus-visible')) setFocusPaused(true)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocusPaused(false)
      }}
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="hero-stage" aria-live="off">
        {slides.map((slide, i) => {
          const active = i === index
          return (
            <div
              key={slide.id}
              className={`hero-slide${active ? ' active' : ''}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${slides.length}`}
              aria-hidden={!active}
            >
              <div className="hero-slide-media">
                <img
                  src={slide.image}
                  alt={slide.alt}
                  style={{ '--focal': slide.focal }}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                  decoding={i === 0 ? 'sync' : 'async'}
                />
              </div>
            </div>
          )
        })}

        {activeSlide && (
          <div className="hero-slide-overlay">
            <div className="container">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeSlide.id}-${lang}`}
                  className="hero-slide-content hero-landing-copy"
                  onMouseEnter={() => setHoverPaused(true)}
                  onMouseLeave={() => setHoverPaused(false)}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
                >
                  <motion.span
                    className="hero-kicker"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {lang === 'en' ? 'BATIK DAFFA · CIREBON HERITAGE SINCE 2000s' : 'BATIK DAFFA · PESISIRAN CIREBON SEJAK 2000-AN'}
                  </motion.span>

                  <motion.h1
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {activeSlide.headline}
                  </motion.h1>

                  {activeSlide.description && (
                    <motion.p
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {activeSlide.description}
                    </motion.p>
                  )}

                  <motion.div
                    className="hero-cta-row"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      className="button button-lg hero-cta-btn"
                      href="/katalog"
                    >
                      <span>{lang === 'en' ? 'Explore Catalog' : 'Masuk ke Katalog'}</span>
                      <IconArrowRight />
                    </Link>

                    {activeSlide.ctaHref && activeSlide.ctaHref !== '/katalog' ? (
                      <Link
                        className="hero-secondary-btn"
                        href={activeSlide.ctaHref}
                      >
                        {activeSlide.ctaLabel}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="hero-secondary-btn"
                        onClick={scrollToStory}
                      >
                        {lang === 'en' ? 'Discover Our Story' : 'Kenali Kisah Kami'}
                      </button>
                    )}
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>

      <div
        className="hero-controls"
        onMouseEnter={() => setHoverPaused(true)}
        onMouseLeave={() => setHoverPaused(false)}
      >
        <div className="container hero-controls-inner">
          <div className="hero-progress-wrap">
            <span className="hero-slide-index" aria-hidden="true">
              {slideNumber} / {totalSlides}
            </span>
            <div className="hero-dots" role="tablist" aria-label={lang === 'en' ? 'Choose campaign slide' : 'Pilih slide kampanye'}>
              {slides.map((slide, i) => {
                const active = i === index
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    className={`hero-dot${active ? ' active' : ''}`}
                    aria-selected={active}
                    aria-label={`Slide ${i + 1}: ${slide.headline}`}
                    onClick={() => goTo(i)}
                  >
                    <span className="hero-dot-bar">
                      {active && showProgressAnim && (
                        <span
                          key={`fill-${index}`}
                          className="hero-dot-fill"
                          style={{
                            animationDuration: `${AUTOPLAY_MS}ms`,
                            animationPlayState: isPaused ? 'paused' : 'running',
                          }}
                        />
                      )}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <button
            type="button"
            className="hero-scroll-cue"
            onClick={scrollToStory}
            aria-label={lang === 'en' ? 'Scroll to explore Batik Daffa' : 'Gulir untuk mengenal Batik Daffa'}
          >
            <span>{lang === 'en' ? 'Scroll' : 'Jelajahi'}</span>
            <span className="hero-scroll-line" aria-hidden="true" />
          </button>

          <div className="hero-arrows">
            <motion.button
              type="button"
              className="hero-arrow"
              onClick={prevSlide}
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              aria-label={lang === 'en' ? 'Previous slide' : 'Slide sebelumnya'}
            >
              <IconChevronLeft />
            </motion.button>
            <motion.button
              type="button"
              className="hero-arrow"
              onClick={nextSlide}
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              aria-label={lang === 'en' ? 'Next slide' : 'Slide berikutnya'}
            >
              <IconChevronRight />
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  )
}
