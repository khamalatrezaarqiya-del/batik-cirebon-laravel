import { Link, usePage } from '@inertiajs/react'
import { useEffect, useMemo, useState } from 'react'
import ShopLayout from '../../Layouts/ShopLayout.jsx'
import HeroCarousel from '../../Components/HeroCarousel.jsx'
import ProductCard from '../../Components/ProductCard.jsx'
import { useReveal } from '../../Hooks/useReveal.js'
import { addToCart } from '../../Lib/cart.js'
import { makeT, readLang } from '../../Lib/i18n.js'
import { waLink } from '../../Lib/whatsapp.js'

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
  const t = makeT(lang)

  useReveal([bestPage])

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

        <div className={`category-lookbook${categories.length >= 4 ? ' cols-4' : ''}`}>
          {categories.slice(0, 6).map((cat, idx) => (
            <Link
              key={cat.slug}
              href={`/katalog?cat=${cat.slug}`}
              className="lookbook-card reveal"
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

      {/* Section 3: Full-Width Signature Campaign Banner (Admin Controlled) */}
      <section className="fullbleed-campaign reveal" aria-label={banner.title}>
        <div className="fullbleed-campaign-media">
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
        <div className="dual-lookbook">
          <Link href="/katalog?cat=pakaian" className="dual-lookbook-tile reveal">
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

          <Link href="/katalog?cat=kain" className="dual-lookbook-tile reveal" style={{ '--stagger': '80ms' }}>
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

          <div className="bestsellers-mosaic" key={`best-page-${safeBestPage}`}>
            {activeBestItems.map((p, idx) => (
              <ProductCard
                key={p.id}
                product={p}
                t={t}
                addToCart={addToCart}
                index={idx}
              />
            ))}
          </div>
        </section>
      )}

      {/* Section 6: The Essence of Batik Daffa (Alternating Crisp Surface Atelier Strip) */}
      <section className="atelier-strip">
        <div className="container">
          <div className="editorial-head-center">
            <span className="editorial-kicker">
              {lang === 'en' ? 'PANEMBAHAN, CIREBON' : 'PANEMBAHAN, PLERED, CIREBON'}
            </span>
            <h2>{lang === 'en' ? 'The Essence of Our Craft' : 'Esensi Karya Batik Daffa'}</h2>
          </div>

          <div className="atelier-pillars">
            {craftPillars.map((item, idx) => (
              <article key={item.title} className="atelier-pillar reveal" style={{ '--stagger': `${idx * 65}ms` }}>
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

        <div className="newest-mosaic">
          {newest.map((p, idx) => (
            <ProductCard key={p.id} product={p} t={t} addToCart={addToCart} index={idx} />
          ))}
        </div>
      </section>

      {/* Section 8: Neutral Full-Width Custom & Wholesale Consultation Band */}
      <section className="custom-band">
        <div className="container">
          <div className="custom-highlight reveal">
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
    </ShopLayout>
  )
}
