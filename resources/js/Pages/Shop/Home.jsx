import { Link, usePage } from '@inertiajs/react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import ShopLayout from '../../Layouts/ShopLayout.jsx'
import HeroCarousel from '../../Components/HeroCarousel.jsx'
import ProductCard from '../../Components/ProductCard.jsx'
import { useGsapChoreography } from '../../Hooks/useGsapChoreography.js'
import { addToCart } from '../../Lib/cart.js'
import { makeT, readLang } from '../../Lib/i18n.js'
import { waLink } from '../../Lib/whatsapp.js'

const BatikFabric3D = lazy(() => import('../../Components/BatikFabric3D.jsx'))

const ATELIER_PRESETS = [
  {
    key: 'mega-sogan',
    motif: 'mega',
    c1: '#4a3222',
    c2: '#e2c49c',
    id: 'Mega Mendung Sogan',
    en: 'Mega Mendung Sogan',
    fabricId: 'Katun Primis & Viscose · Canting Tulis',
    fabricEn: 'Primis Cotton & Viscose · Hand-Drawn Canting',
  },
  {
    key: 'mega-indigo',
    motif: 'mega',
    c1: '#1d324c',
    c2: '#a8c2de',
    id: 'Mega Mendung Indigo',
    en: 'Mega Mendung Indigo',
    fabricId: 'Doby Pesisiran · Kombinasi Cap & Tulis',
    fabricEn: 'Coastal Doby · Stamped & Hand-Drawn',
  },
  {
    key: 'singaan-atbm',
    motif: 'singaan',
    c1: '#3d2b24',
    c2: '#d5b990',
    id: 'Singaan ATBM',
    en: 'Singaan Handloom ATBM',
    fabricId: 'Tenun ATBM Eksklusif · Batik Tulis Murni',
    fabricEn: 'Exclusive Handloom ATBM · Pure Batik Tulis',
  },
]

const CATEGORY_MEDIA = {
  kain: '/images/categories/kain.jpg',
  pakaian: '/images/categories/pakaian.jpg',
  aksesoris: '/images/categories/aksesoris.jpg',
}

const IconPrev = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m15 18-6-6 6-6" />
  </svg>
)

const IconNext = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 18 6-6-6-6" />
  </svg>
)

const BEST_PAGE_SIZE = 4

export default function Home({ featured = [], newest = [], categories = [], heroSlides = [], featuredBanner = null }) {
  const { props } = usePage()
  const storeWhatsapp = props?.storeWhatsapp || ''
  const [lang, setLang] = useState(() => readLang())
  const [bestPage, setBestPage] = useState(0)
  const [atelierPresetKey, setAtelierPresetKey] = useState(ATELIER_PRESETS[0].key)
  const homeRef = useRef(null)
  const t = makeT(lang)

  useGsapChoreography(homeRef, [bestPage, lang])
  const activePreset = ATELIER_PRESETS.find((p) => p.key === atelierPresetKey) || ATELIER_PRESETS[0]

  useEffect(() => {
    const onLang = () => setLang(readLang())
    window.addEventListener('lang:change', onLang)
    return () => window.removeEventListener('lang:change', onLang)
  }, [])

  const bestPages = useMemo(() => {
    if (!featured.length) return []
    const chunks = []
    for (let i = 0; i < featured.length; i += BEST_PAGE_SIZE) {
      chunks.push(featured.slice(i, i + BEST_PAGE_SIZE))
    }
    return chunks
  }, [featured])

  const safeBestPage = bestPages.length ? bestPage % bestPages.length : 0
  const activeBestItems = bestPages[safeBestPage] || []

  const prevBest = () => setBestPage((p) => (p - 1 + bestPages.length) % bestPages.length)
  const nextBest = () => setBestPage((p) => (p + 1) % bestPages.length)

  const defaultEnBanner = {
    label: 'Signature Capsule',
    title: 'Mega Mendung & Singaan Harmony',
    description:
      'Curated coastal Cirebonese motifs crafted on Viscose, Doby, Cotton, and handwoven ATBM fabrics for every occasion.',
    ctaLabel: 'Explore Mega Mendung',
    ctaHref: '/katalog?motif=mega',
    image: '/images/campaigns/featured-collection.jpg',
  }

  const defaultIdBanner = {
    label: 'Koleksi Pilihan',
    title: 'Harmoni Mega Mendung dan Singaan',
    description:
      'Perpaduan corak pesisiran khas Cirebon pada bahan Viscose, Doby, Katun, hingga ATBM untuk beragam momen.',
    ctaLabel: 'Lihat Koleksi Mega Mendung',
    ctaHref: '/katalog?motif=mega',
    image: '/images/campaigns/featured-collection.jpg',
  }

  const rawBanner = featuredBanner || (lang === 'en' ? defaultEnBanner : defaultIdBanner)
  const isDefaultSeedBanner =
    rawBanner &&
    ['Harmoni Sogan & Mega Mendung', 'Harmoni Mega Mendung & Singaan', 'Harmoni Mega Mendung dan Singaan'].includes(
      rawBanner.title
    )

  const banner =
    lang === 'en' && isDefaultSeedBanner
      ? {
          ...rawBanner,
          label: defaultEnBanner.label,
          title: defaultEnBanner.title,
          description: defaultEnBanner.description,
          ctaLabel: defaultEnBanner.ctaLabel,
        }
      : rawBanner

  const catLabel = (cat) =>
    lang === 'en' && ['kain', 'pakaian', 'aksesoris'].includes(cat.slug) ? t(cat.slug) : cat.nama

  const craftPillars = lang === 'en'
    ? [
        {
          kicker: 'COASTAL IDENTITY',
          title: 'Mega Mendung & Singaan',
          desc: 'Rooted in Panembahan, Plered since the 2000s, combining hand-drawn canting, stamped copper, and signature Cirebonese motifs.',
        },
        {
          kicker: 'FOUR FINE MATERIALS',
          title: 'Viscose, Doby, Cotton & ATBM',
          desc: 'Crafted by 12 local artisans from daily stamped shawls to collector-grade handwoven ATBM batik tulis.',
        },
        {
          kicker: 'RETAIL & WHOLESALE',
          title: 'Personal & B2B Service',
          desc: 'Serving individual sizing, family uniforms, wholesale partnerships, consignment, and flexible 50% down payment.',
        },
      ]
    : [
        {
          kicker: 'CORAK PESISIRAN',
          title: 'Mega Mendung dan Singaan',
          desc: 'Berkarya sejak tahun 2000-an di Panembahan, Plered dengan teknik batik tulis, cap, dan kombinasi canting tembaga.',
        },
        {
          kicker: 'EMPAT BAHAN PILIHAN',
          title: 'Viscose, Doby, Katun, dan ATBM',
          desc: 'Dikerjakan oleh 12 pengrajin lokal, mulai selendang batik cap harian hingga kain batik tulis ATBM kelas koleksi.',
        },
        {
          kicker: 'RITEL HINGGA GROSIR',
          title: 'Layanan Personal dan B2B',
          desc: 'Melayani ukuran pribadi, seragam keluarga, grosir partai besar, konsinyasi, serta kemudahan DP 50%.',
        },
      ]

  const marqueeItems =
    lang === 'en'
      ? [
          'Panembahan, Cirebon',
          'Mega Mendung',
          'Singaan',
          'Hand-Drawn Batik',
          'Copper Stamped',
          'Viscose · Doby · Cotton · ATBM',
          'Retail & Wholesale B2B',
        ]
      : [
          'Panembahan, Cirebon',
          'Mega Mendung',
          'Singaan',
          'Batik Tulis Murni',
          'Batik Cap Tembaga',
          'Viscose · Doby · Katun · ATBM',
          'Ritel dan Grosir B2B',
        ]

  return (
    <ShopLayout overlayHeader>
      <div ref={homeRef}>
      {/* Section 1: Full-Bleed 16:9 Editorial Hero Campaign Slider (5s Autoplay) */}
      <HeroCarousel lang={lang} slides={heroSlides} />

      {/* Subtle Kinetic Heritage Ticker Strip */}
      <div className="heritage-marquee" aria-hidden="true">
        <div className="heritage-marquee-track">
          {[0, 1].map((dup) => (
            <div className="heritage-marquee-group" key={dup}>
              {marqueeItems.map((item) => (
                <span className="heritage-marquee-item" key={`${dup}-${item}`}>
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Centered Editorial Category Lookbook Trio */}
      <section className="section home-band">
        <div className="editorial-head-center">
          <span className="editorial-kicker">
            {lang === 'en' ? 'COLLECTIONS' : 'KOLEKSI KAMI'}
          </span>
          <h2>{t('browse_category')}</h2>
        </div>

        <div className={`category-lookbook gsap-stagger-parent${categories.length >= 4 ? ' cols-4' : ''}`}>
          {categories.slice(0, 6).map((cat, idx) => (
            <Link
              key={cat.slug}
              href={`/katalog?cat=${cat.slug}`}
              className="lookbook-card gsap-stagger-item"
              style={{ '--stagger': `${idx * 70}ms` }}
            >
              <img
                src={cat.image || CATEGORY_MEDIA[cat.slug] || '/images/categories/kain.jpg'}
                alt={catLabel(cat)}
                loading="lazy"
              />
              <div className="lookbook-card-overlay">
                <h3>{catLabel(cat)}</h3>
                <span className="lookbook-card-count">
                  {cat.products_count ?? 0} {t('products_count')}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 3: Full-Width Signature Campaign Banner (Admin Controlled + GSAP Parallax) */}
      <section className="fullbleed-campaign gsap-reveal" aria-label={banner.title}>
        <div className="fullbleed-campaign-media gsap-parallax-media">
          <img src={banner.image} alt={banner.title} loading="lazy" />
        </div>
        <div className="fullbleed-campaign-overlay">
          <div className="container">
            <div className="fullbleed-campaign-copy">
              <span className="editorial-kicker editorial-kicker-light">{banner.label}</span>
              <h2>{banner.title}</h2>
              <p>{banner.description}</p>
              <Link className="editorial-cta-line" href={banner.ctaHref}>
                {banner.ctaLabel}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Dual Editorial Lookbook Split (Busana Pria/Wanita & Kain Tulis ATBM) */}
      <section className="section home-band-tight">
        <div className="dual-lookbook gsap-stagger-parent">
          <Link href="/katalog?cat=pakaian" className="dual-lookbook-tile gsap-stagger-item gsap-parallax-media">
            <img
              src="/images/categories/pakaian.jpg"
              alt="Busana Batik Pria dan Wanita Batik Daffa"
              loading="lazy"
            />
            <div className="dual-lookbook-overlay">
              <span className="editorial-kicker editorial-kicker-light">
                {lang === 'en' ? 'READY TO WEAR' : 'BUSANA SIAP PAKAI'}
              </span>
              <h3>{lang === 'en' ? 'Men & Women Collection' : 'Koleksi Pria dan Wanita'}</h3>
              <span className="editorial-cta-line">
                {lang === 'en' ? 'Shop Apparel' : 'Belanja Busana'}
              </span>
            </div>
          </Link>

          <Link href="/katalog?cat=kain" className="dual-lookbook-tile gsap-stagger-item gsap-parallax-media">
            <img
              src="/images/categories/kain.jpg"
              alt="Kain Batik Tulis, Doby, Viscose dan ATBM Batik Daffa"
              loading="lazy"
            />
            <div className="dual-lookbook-overlay">
              <span className="editorial-kicker editorial-kicker-light">
                {lang === 'en' ? 'ARTISAN TEXTILES' : 'KAIN LEMBARAN'}
              </span>
              <h3>{lang === 'en' ? 'Hand-Drawn & ATBM Fabrics' : 'Kain Tulis dan ATBM Cirebon'}</h3>
              <span className="editorial-cta-line">
                {lang === 'en' ? 'Explore Fabrics' : 'Jelajahi Kain'}
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Section 5: Best Sellers (Uniform 4-Column Editorial Grid + Prev/Next) */}
      {activeBestItems.length > 0 && (
        <section className="section section-bestsellers">
          <div className="editorial-head-split">
            <div>
              <span className="editorial-kicker">
                {lang === 'en' ? 'CURATED FAVORITES' : 'PILIHAN FAVORIT'}
              </span>
              <h2>{t('featured')}</h2>
              <p className="section-sub">{t('featured_sub')}</p>
            </div>
            <div className="section-nav-group">
              {bestPages.length > 1 && (
                <div className="carousel-nav" aria-label={lang === 'en' ? 'Best sellers navigation' : 'Navigasi pilihan terlaris'}>
                  <span className="carousel-counter">
                    {safeBestPage + 1} / {bestPages.length}
                  </span>
                  <button
                    type="button"
                    className="carousel-nav-btn"
                    onClick={prevBest}
                    aria-label={lang === 'en' ? 'Previous best sellers' : 'Produk terlaris sebelumnya'}
                  >
                    <IconPrev />
                  </button>
                  <button
                    type="button"
                    className="carousel-nav-btn"
                    onClick={nextBest}
                    aria-label={lang === 'en' ? 'Next best sellers' : 'Produk terlaris selanjutnya'}
                  >
                    <IconNext />
                  </button>
                </div>
              )}
              <Link className="editorial-link-upper" href="/katalog?sort=best">
                {t('see_all')}
              </Link>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              className="bestsellers-mosaic gsap-stagger-parent"
              key={`best-page-${safeBestPage}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeBestItems.map((p, idx) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  t={t}
                  addToCart={addToCart}
                  index={idx}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </section>
      )}

      {/* Section 6: Interactive 3D Batik Silk Atelier Studio (Three.js + Motion) + Craft Pillars */}
      <section className="atelier-strip">
        <div className="container">
          <div className="atelier-3d-showcase gsap-reveal">
            <div className="atelier-3d-canvas-wrap">
              <Suspense
                fallback={
                  <div className="fabric3d-loading" aria-hidden="true">
                    <span>{lang === 'en' ? 'Preparing 3D fabric…' : 'Memuat kain 3D…'}</span>
                  </div>
                }
              >
                <BatikFabric3D
                  motif={activePreset.motif}
                  c1={activePreset.c1}
                  c2={activePreset.c2}
                  aspect="atelier"
                  interactiveHint={
                    lang === 'en' ? 'Move cursor or touch to drape 3D cloth' : 'Gerakkan kursor atau sentuh untuk mengayun kain 3D'
                  }
                />
              </Suspense>
            </div>

            <div className="atelier-3d-copy">
              <span className="editorial-kicker">
                {lang === 'en' ? 'INTERACTIVE 3D TEXTILE STUDIO' : 'STUDIO KAIN 3D INTERAKTIF'}
              </span>
              <h2>{lang === 'en' ? 'The Essence of Our Craft' : 'Esensi Karya Batik Daffa'}</h2>
              <p className="atelier-3d-desc">
                {lang === 'en'
                  ? 'Explore the fall and sheen of Cirebonese coastal batik in real-time 3D. Select a signature motif below to inspect its weave and pigment flow.'
                  : 'Rasakan jatuhnya serat dan kilau batik pesisiran Cirebon secara interaktif dalam 3D. Pilih motif unggulan di bawah untuk melihat karakter coraknya.'}
              </p>

              <div className="atelier-preset-tabs" role="radiogroup" aria-label={lang === 'en' ? 'Select 3D batik motif' : 'Pilih motif batik 3D'}>
                {ATELIER_PRESETS.map((preset) => {
                  const isActive = preset.key === activePreset.key
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      className={`atelier-preset-btn${isActive ? ' active' : ''}`}
                      onClick={() => setAtelierPresetKey(preset.key)}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="atelier-preset-pill"
                          className="atelier-preset-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="atelier-preset-dot" style={{ background: preset.c1 }} aria-hidden="true" />
                      <span className="atelier-preset-label">{lang === 'en' ? preset.en : preset.id}</span>
                    </button>
                  )
                })}
              </div>

              <p className="atelier-3d-meta">
                {lang === 'en' ? activePreset.fabricEn : activePreset.fabricId}
              </p>
            </div>
          </div>

          <div className="atelier-pillars gsap-stagger-parent">
            {craftPillars.map((item, idx) => (
              <article key={item.title} className="atelier-pillar gsap-stagger-item" style={{ '--stagger': `${idx * 65}ms` }}>
                <span className="atelier-pillar-kicker">{item.kicker}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </article>
            ))}
          </div>

          <div className="atelier-strip-foot">
            <Link className="editorial-link-upper" href="/tentang">
              {lang === 'en' ? 'Read Our Story & B2B Profile' : 'Baca Profil Usaha dan Info Grosir'}
            </Link>
          </div>
        </div>
      </section>

      {/* Section 7: New Arrivals (Identical Uniform 4-Column Editorial Grid) */}
      <section className="section">
        <div className="editorial-head-split">
          <div>
            <span className="editorial-kicker">
              {lang === 'en' ? 'FRESH FROM WORKSHOP' : 'TERBARU DARI WORKSHOP'}
            </span>
            <h2>{t('newest')}</h2>
            <p className="section-sub">{t('newest_sub')}</p>
          </div>
          <Link className="editorial-link-upper" href="/katalog?sort=new">
            {t('see_all')}
          </Link>
        </div>

        <div className="newest-mosaic gsap-stagger-parent">
          {newest.map((p, idx) => (
            <ProductCard key={p.id} product={p} t={t} addToCart={addToCart} index={idx} />
          ))}
        </div>
      </section>

      {/* Section 8: Neutral Full-Width Custom & Wholesale Consultation Band */}
      <section className="custom-band">
        <div className="container">
          <div className="custom-highlight gsap-reveal">
            <div className="custom-highlight-copy">
              <span className="editorial-kicker">
                {lang === 'en' ? 'CUSTOM & WHOLESALE SERVICE' : 'LAYANAN CUSTOM DAN GROSIR B2B'}
              </span>
              <h2>
                {lang === 'en' ? 'Looking for Custom Batik or Wholesale?' : 'Ingin Pesan Batik Custom atau Grosir?'}
              </h2>
              <p>
                {lang === 'en'
                  ? 'Discuss custom motifs, fabrics (Viscose, Doby, ATBM, Cotton), personal measurements, family uniforms, or reseller and consignment partnerships directly with Batik Daffa.'
                  : 'Diskusikan pilihan motif pesisiran, jenis bahan (Viscose, Doby, ATBM, Katun), ukuran pribadi, seragam instansi, hingga kerja sama grosir dan konsinyasi langsung bersama tim Batik Daffa.'}
              </p>
            </div>

            <div className="custom-highlight-action">
              <a
                className="button button-lg"
                href={waLink(
                  'Halo Admin Batik Daffa, saya ingin bertanya mengenai pesanan batik custom, seragam, atau penawaran grosir. Bisa dibantu informasinya?',
                  storeWhatsapp
                )}
                target="_blank"
                rel="noreferrer"
              >
                {lang === 'en' ? 'Ask & Order via WhatsApp' : 'Tanya dan Pesan via WhatsApp'}
              </a>
              <Link className="button ghost button-lg" href="/tentang#grosir">
                {lang === 'en' ? 'About & B2B Info' : 'Profil dan Info Grosir'}
              </Link>
            </div>
          </div>
        </div>
      </section>
      </div>
    </ShopLayout>
  )
}
