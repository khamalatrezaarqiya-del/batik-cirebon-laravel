import { Link, usePage } from '@inertiajs/react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import ShopLayout from '../../Layouts/ShopLayout.jsx'
import HeroCarousel from '../../Components/HeroCarousel.jsx'
import ProductCard from '../../Components/ProductCard.jsx'
import { useGsapChoreography } from '../../Hooks/useGsapChoreography.js'
import { addToCart } from '../../Lib/cart.js'
import { makeT, readLang } from '../../Lib/i18n.js'
import { waLink } from '../../Lib/whatsapp.js'

const BatikFabric3D = lazy(() => import('../../Components/BatikFabric3D.jsx'))

const CATEGORY_MEDIA = {
  kain: '/images/categories/kain.jpg',
  pakaian: '/images/categories/pakaian.jpg',
  aksesoris: '/images/categories/aksesoris.jpg',
}

const ATELIER_PRESETS = [
  {
    key: 'mega-sogan',
    motif: 'mega',
    c1: '#4a3222',
    c2: '#e2c49c',
    id: 'Mega Mendung Sogan',
    en: 'Mega Mendung Sogan',
    fabricId: 'Katun Primis & Viscose · Canting Tulis Halus',
    fabricEn: 'Primis Cotton & Viscose · Fine Hand-Drawn Canting',
    storyId: 'Gradasi awan pesisiran Cirebon dalam rona sogan hangat yang teduh dan berwibawa.',
    storyEn: 'Layered coastal Cirebonese cloud motifs dyed in serene, dignified warm sogan hues.',
  },
  {
    key: 'mega-indigo',
    motif: 'mega',
    c1: '#1d324c',
    c2: '#a8c2de',
    id: 'Mega Mendung Indigo',
    en: 'Mega Mendung Indigo',
    fabricId: 'Doby Pesisiran · Kombinasi Cap & Tulis',
    fabricEn: 'Coastal Doby · Stamped & Hand-Drawn Combination',
    storyId: 'Corak awan ikonik berpadu tenun doby bertekstur yang tegas untuk busana resmi maupun kain.',
    storyEn: 'Iconic cloud curves paired with textured doby jacquard for refined formal attire.',
  },
  {
    key: 'singaan-atbm',
    motif: 'singaan',
    c1: '#3d2b24',
    c2: '#d5b990',
    id: 'Singaan ATBM',
    en: 'Singaan Handloom ATBM',
    fabricId: 'Tenun ATBM Eksklusif · Batik Tulis Murni',
    fabricEn: 'Exclusive Handloom ATBM · Pure Hand-Drawn Batik',
    storyId: 'Motif khas keraton pesisir Cirebon di atas tenun tangan ATBM kelas koleksi.',
    storyEn: 'Signature coastal Cirebon motif hand-drawn on collector-grade non-mechanized ATBM cloth.',
  },
]

const IconArrowRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
)

export default function Home({ featured = [], newest = [], categories = [], heroSlides = [], featuredBanner = null }) {
  const { props } = usePage()
  const storeWhatsapp = props?.storeWhatsapp || ''
  const [lang, setLang] = useState(() => readLang())
  const [atelierPresetKey, setAtelierPresetKey] = useState(ATELIER_PRESETS[0].key)
  const homeRef = useRef(null)
  const t = makeT(lang)

  useGsapChoreography(homeRef, [lang])
  const activePreset = ATELIER_PRESETS.find((p) => p.key === atelierPresetKey) || ATELIER_PRESETS[0]

  useEffect(() => {
    const onLang = () => setLang(readLang())
    window.addEventListener('lang:change', onLang)
    return () => window.removeEventListener('lang:change', onLang)
  }, [])

  // Kurasi 4 karya terbaik sebagai teaser elegan di landing page (jualannya terfokus di /katalog)
  const curatedPieces = useMemo(() => {
    const seen = new Set()
    const list = []
    for (const item of [...featured, ...newest]) {
      if (!item || seen.has(item.id)) continue
      seen.add(item.id)
      list.push(item)
      if (list.length >= 4) break
    }
    return list
  }, [featured, newest])

  const totalCatalogCount = useMemo(
    () => categories.reduce((sum, c) => sum + (Number(c.products_count) || 0), 0),
    [categories]
  )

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

  const isEn = lang === 'en'

  const marqueeItems = isEn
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

  const craftMaterials = isEn
    ? [
        {
          code: '01',
          slug: 'viscose',
          name: 'Viscose',
          tag: 'Fluid & Cool',
          desc: 'Soft flowing drape with subtle sheen, beloved for shawls, blouses, dresses, and festive wear.',
        },
        {
          code: '02',
          slug: 'doby',
          name: 'Doby',
          tag: 'Structured Weave',
          desc: 'Distinctive jacquard surface texture that lends poise to tailored shirts and unstitched lengths.',
        },
        {
          code: '03',
          slug: 'atbm',
          name: 'ATBM Handloom',
          tag: 'Collector Grade',
          desc: 'Non-mechanized handwoven textile reserved for exclusive hand-drawn Cirebonese batik tulis.',
        },
        {
          code: '04',
          slug: 'katun',
          name: 'Primis Cotton',
          tag: 'Everyday Heritage',
          desc: 'Breathable, crisp, and long-lasting for daily wear, family sets, and institutional uniforms.',
        },
      ]
    : [
        {
          code: '01',
          slug: 'viscose',
          name: 'Viscose',
          tag: 'Jatuh Lembut',
          desc: 'Sejuk dan berkilau halus. Pilihan utama untuk selendang, blouse, dress, hingga busana kondangan.',
        },
        {
          code: '02',
          slug: 'doby',
          name: 'Doby',
          tag: 'Tenun Bertekstur',
          desc: 'Memiliki serat timbul yang tegas dan berwibawa untuk kemeja formal maupun kain lembaran.',
        },
        {
          code: '03',
          slug: 'atbm',
          name: 'Tenun ATBM',
          tag: 'Kelas Koleksi',
          desc: 'Kain tenun alat bukan mesin untuk karya batik tulis murni pesisiran Cirebon yang eksklusif.',
        },
        {
          code: '04',
          slug: 'katun',
          name: 'Katun Primis',
          tag: 'Nyaman Harian',
          desc: 'Menyerap keringat, rapi, dan tahan lama untuk busana harian, sarimbit, serta seragam instansi.',
        },
      ]

  const craftPillars = isEn
    ? [
        {
          kicker: 'COASTAL IDENTITY',
          title: 'Authentic Cirebonese Motifs',
          desc: 'Hand-drawn Mega Mendung, Singaan, and Wadasan crafted directly at our workshop in Panembahan, Plered.',
        },
        {
          kicker: 'ARTISAN PROCESS',
          title: 'Tulis, Cap & Combination',
          desc: 'Every waxing, dyeing, and finishing step is handled in-house by 12 dedicated local batik artisans.',
        },
        {
          kicker: 'FLEXIBLE SERVICE',
          title: 'Retail, Custom & Wholesale',
          desc: 'From single pieces and custom family uniforms to bulk B2B distribution and 50% down payment options.',
        },
      ]
    : [
        {
          kicker: 'CORAK PESISIRAN',
          title: 'Motif Otentik Cirebon',
          desc: 'Mega Mendung, Singaan, dan Wadasan digores langsung di rumah produksi kami di Panembahan, Plered.',
        },
        {
          kicker: 'PROSES PENGRAJIN',
          title: 'Tulis, Cap, dan Kombinasi',
          desc: 'Mulai pencantingan, pengecapan tembaga, pewarnaan, hingga ngelorot dikerjakan 12 pengrajin lokal.',
        },
        {
          kicker: 'LAYANAN FLEKSIBEL',
          title: 'Ritel, Custom, hingga Grosir',
          desc: 'Melayani pembelian satuan, seragam keluarga, kemitraan grosir B2B, serta kemudahan DP 50%.',
        },
      ]

  return (
    <ShopLayout overlayHeader>
      <div ref={homeRef} className="landing-page">
        {/* Chapter 01: Full-Viewport Cinematic Hero Landing Opener */}
        <HeroCarousel lang={lang} slides={heroSlides} />

        {/* Kinetic Heritage Ticker */}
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

        {/* Chapter 02: Editorial Brand Manifesto & Animated Craft Numbers */}
        <section id="atelier-story" className="section landing-manifesto">
          <div className="landing-manifesto-head gsap-reveal">
            <span className="editorial-kicker">
              {isEn ? 'CHAPTER 01 · PANEMBAHAN, CIREBON' : 'BAB 01 · RUMAH BATIK PANEMBAHAN, CIREBON'}
            </span>
            <h2 className="landing-manifesto-quote">
              {isEn
                ? 'Every thread carries the spirit of coastal Cirebon, hand-drawn by our Panembahan artisans since the 2000s.'
                : 'Setiap helai membawa napas pesisir Cirebon, digores tangan pengrajin Panembahan sejak tahun 2000-an.'}
            </h2>
            <p className="landing-manifesto-sub">
              {isEn
                ? 'Batik Daffa bridges centuries-old Cirebonese canting artistry with timeless modern silhouettes, crafted in small weekly batches for daily wear, heirloom collections, and nationwide B2B partners.'
                : 'Batik Daffa mempertemukan ketekunan canting pesisiran Cirebon dengan siluet modern yang tenang dan bersahaja, diproduksi langsung setiap pekan untuk busana harian, koleksi eksklusif, hingga mitra grosir Nusantara.'}
            </p>
            <div className="landing-manifesto-links">
              <Link className="editorial-link-upper" href="/katalog">
                {isEn ? 'Browse Full Catalog' : 'Lihat Katalog Belanja'}
              </Link>
              <Link className="editorial-link-upper" href="/tentang">
                {isEn ? 'Read Our Full Story' : 'Baca Profil Usaha'}
              </Link>
            </div>
          </div>

          <div className="landing-metrics gsap-stagger-parent" aria-label={isEn ? 'Workshop heritage highlights' : 'Ringkasan rumah produksi'}>
            <div className="landing-metric gsap-stagger-item">
              <span className="landing-metric-value">
                <span className="gsap-counter" data-target="2000" data-suffix="-an">2000-an</span>
              </span>
              <span className="landing-metric-label">
                {isEn ? 'Established in Plered, Cirebon' : 'Berkarya di Plered, Cirebon'}
              </span>
            </div>
            <div className="landing-metric gsap-stagger-item">
              <span className="landing-metric-value">
                <span className="gsap-counter" data-target="12">12</span>
              </span>
              <span className="landing-metric-label">
                {isEn ? 'Dedicated Local Artisans' : 'Pengrajin Tulis, Cap & Warna'}
              </span>
            </div>
            <div className="landing-metric gsap-stagger-item">
              <span className="landing-metric-value">
                <span className="gsap-counter" data-target="50" data-prefix="30-">30-50</span>
              </span>
              <span className="landing-metric-label">
                {isEn ? 'Handcrafted Pieces Weekly' : 'Potong Diproduksi per Minggu'}
              </span>
            </div>
            <div className="landing-metric gsap-stagger-item">
              <span className="landing-metric-value">
                <span className="gsap-counter" data-target="4">4</span>
              </span>
              <span className="landing-metric-label">
                {isEn ? 'Signature Textiles (Viscose to ATBM)' : 'Bahan Pilihan (Viscose hingga ATBM)'}
              </span>
            </div>
          </div>
        </section>

        {/* Chapter 03: Interactive 3D Batik Silk Atelier Studio (Three.js + Motion) */}
        <section className="atelier-strip landing-atelier-band">
          <div className="container">
            <div className="atelier-3d-showcase landing-3d-stage gsap-reveal">
              <div className="atelier-3d-canvas-wrap landing-3d-frame">
                <Suspense
                  fallback={
                    <div className="fabric3d-loading" aria-hidden="true">
                      <span>{isEn ? 'Preparing 3D fabric…' : 'Memuat kain 3D…'}</span>
                    </div>
                  }
                >
                  <BatikFabric3D
                    motif={activePreset.motif}
                    c1={activePreset.c1}
                    c2={activePreset.c2}
                    aspect="atelier"
                    interactiveHint={
                      isEn ? 'Move cursor or touch to drape 3D cloth' : 'Gerakkan kursor atau sentuh untuk mengayun kain 3D'
                    }
                  />
                </Suspense>
              </div>

              <div className="atelier-3d-copy">
                <span className="editorial-kicker">
                  {isEn ? 'CHAPTER 02 · INTERACTIVE 3D TEXTILE STUDIO' : 'BAB 02 · STUDIO KAIN 3D INTERAKTIF'}
                </span>
                <h2>{isEn ? 'Feel the Drape Before You Wear It' : 'Rasakan Alur Motif & Jatuhnya Kain'}</h2>
                <p className="atelier-3d-desc">
                  {isEn ? activePreset.storyEn : activePreset.storyId}
                </p>

                <div className="atelier-preset-tabs" role="radiogroup" aria-label={isEn ? 'Select 3D batik motif' : 'Pilih motif batik 3D'}>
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
                        <span className="atelier-preset-label">{isEn ? preset.en : preset.id}</span>
                      </button>
                    )
                  })}
                </div>

                <p className="atelier-3d-meta">
                  {isEn ? activePreset.fabricEn : activePreset.fabricId}
                </p>

                <div className="atelier-3d-cta">
                  <Link className="button" href={`/katalog?motif=${activePreset.motif}`}>
                    <span>{isEn ? 'Explore This Motif in Catalog' : 'Lihat Motif Ini di Katalog'}</span>
                    <IconArrowRight />
                  </Link>
                </div>
              </div>
            </div>

            <div className="atelier-pillars gsap-stagger-parent">
              {craftPillars.map((item) => (
                <article key={item.title} className="atelier-pillar gsap-stagger-item">
                  <span className="atelier-pillar-kicker">{item.kicker}</span>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Chapter 04: Full-Bleed Signature Campaign Film-Frame (Admin-Controlled + GSAP Parallax) */}
        <section className="fullbleed-campaign landing-campaign-tall gsap-reveal" aria-label={banner.title}>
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

        {/* Chapter 05: Editorial Collections & Four Signature Materials */}
        <section className="section landing-collections">
          <div className="editorial-head-center gsap-reveal">
            <span className="editorial-kicker">
              {isEn ? 'CHAPTER 03 · CURATED WORLDS' : 'BAB 03 · RAGAM KOLEKSI'}
            </span>
            <h2>{t('browse_category')}</h2>
          </div>

          <div className={`category-lookbook gsap-stagger-parent${categories.length >= 4 ? ' cols-4' : ''}`}>
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat.slug}
                href={`/katalog?cat=${cat.slug}`}
                className="lookbook-card gsap-stagger-item"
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

          {/* 4-Material Interactive Editorial Index */}
          <div className="landing-materials-block">
            <div className="landing-materials-head gsap-reveal">
              <span className="editorial-kicker">
                {isEn ? 'FOUR SIGNATURE TEXTILES' : 'EMPAT MATERIAL UTAMA'}
              </span>
              <h3>
                {isEn
                  ? 'Select a fabric to filter directly in our catalog'
                  : 'Pilih karakter bahan untuk langsung menjelajahi katalog'}
              </h3>
            </div>

            <div className="landing-materials-grid gsap-stagger-parent">
              {craftMaterials.map((mat) => (
                <Link
                  key={mat.slug}
                  href={`/katalog?bahan=${mat.slug}`}
                  className="landing-material-row gsap-stagger-item"
                >
                  <div className="landing-material-top">
                    <span className="landing-material-code">{mat.code}</span>
                    <span className="landing-material-tag">{mat.tag}</span>
                  </div>
                  <h4>{mat.name}</h4>
                  <p>{mat.desc}</p>
                  <span className="landing-material-go">
                    <span>{isEn ? 'View in Catalog' : 'Lihat di Katalog'}</span>
                    <IconArrowRight />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Chapter 06: Curated Signature Preview (4-Piece Teaser Bridging Directly to /katalog) */}
        {curatedPieces.length > 0 && (
          <section className="section landing-curated-band">
            <div className="editorial-head-split gsap-reveal">
              <div>
                <span className="editorial-kicker">
                  {isEn ? 'CHAPTER 04 · CURATED PREVIEW' : 'BAB 04 · CUPLIKAN KARYA'}
                </span>
                <h2>{isEn ? 'Signature Pieces from Our Workshop' : 'Karya Pilihan dari Workshop'}</h2>
                <p className="section-sub">
                  {isEn
                    ? 'A glimpse into our collection. Open the full catalog to filter by motif, material, gender, and price.'
                    : 'Sekilas pilihan unggulan Batik Daffa. Buka katalog lengkap untuk menyaring berdasarkan motif, bahan, model, dan harga.'}
                </p>
              </div>
              <div className="landing-curated-links">
                <Link className="editorial-link-upper" href="/katalog?sort=best">
                  {t('featured')}
                </Link>
                <Link className="editorial-link-upper" href="/katalog?sort=new">
                  {t('newest')}
                </Link>
              </div>
            </div>

            <div className="bestsellers-mosaic gsap-stagger-parent">
              {curatedPieces.map((p, idx) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  t={t}
                  addToCart={addToCart}
                  index={idx}
                />
              ))}
            </div>

            <div className="landing-catalog-bridge gsap-reveal">
              <Link className="button button-lg landing-catalog-btn" href="/katalog">
                <span>
                  {isEn
                    ? `Open Full Shopping Catalog${totalCatalogCount > 0 ? ` (${totalCatalogCount} Pieces)` : ''}`
                    : `Lanjut ke Katalog Belanja${totalCatalogCount > 0 ? ` (${totalCatalogCount} Koleksi)` : ''}`}
                </span>
                <IconArrowRight />
              </Link>
            </div>
          </section>
        )}

        {/* Chapter 07: Grand Finale Charcoal Editorial Invitation (Shop + Custom/B2B) */}
        <section className="landing-finale">
          <div className="container">
            <div className="landing-finale-inner gsap-reveal">
              <span className="editorial-kicker editorial-kicker-light">
                {isEn ? 'BATIK DAFFA · CIREBON' : 'BATIK DAFFA · PANEMBAHAN, CIREBON'}
              </span>
              <h2>
                {isEn
                  ? 'Ready to Discover Your Next Batik Daffa Piece?'
                  : 'Siap Menemukan Karya Batik Daffa untuk Momen Istimewa Anda?'}
              </h2>
              <p>
                {isEn
                  ? 'Shop ready-to-wear apparel and coastal fabrics in our catalog, or talk directly with our Cirebon workshop for custom uniforms, personal sizing, and wholesale partnerships.'
                  : 'Jelajahi koleksi siap pakai dan kain pesisiran lengkap di katalog kami, atau hubungi langsung workshop Cirebon untuk pesanan custom, seragam keluarga, dan kemitraan grosir B2B.'}
              </p>

              <div className="landing-finale-actions">
                <Link className="button button-lg landing-finale-primary" href="/katalog">
                  <span>{isEn ? 'Enter Shopping Catalog' : 'Masuk ke Katalog Belanja'}</span>
                  <IconArrowRight />
                </Link>
                <a
                  className="landing-finale-secondary"
                  href={waLink(
                    'Halo Admin Batik Daffa, saya ingin bertanya mengenai pesanan batik custom, seragam, atau penawaran grosir. Bisa dibantu informasinya?',
                    storeWhatsapp
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  {isEn ? 'Custom & Wholesale on WhatsApp' : 'Custom & Grosir via WhatsApp'}
                </a>
              </div>

              <div className="landing-finale-foot">
                <Link href="/tentang">{isEn ? 'Workshop Profile & B2B' : 'Profil Workshop & Grosir B2B'}</Link>
                <span aria-hidden="true">·</span>
                <Link href="/bantuan/cara-belanja">{isEn ? 'How to Order' : 'Cara Berbelanja'}</Link>
                <span aria-hidden="true">·</span>
                <Link href="/bantuan/garansi">{isEn ? 'Size & Quality Warranty' : 'Garansi Mutu & Ukuran'}</Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </ShopLayout>
  )
}
