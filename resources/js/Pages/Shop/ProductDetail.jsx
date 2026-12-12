import { Link, router, usePage } from '@inertiajs/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import ShopLayout from '../../Layouts/ShopLayout.jsx'
import { ProductImage } from '../../Components/Motif.jsx'
import ProductCard from '../../Components/ProductCard.jsx'
import SectionTitle from '../../Components/SectionTitle.jsx'
import SizeGuideModal from '../../Components/SizeGuideModal.jsx'
import { addToCart, MAX_QTY } from '../../Lib/cart.js'
import { formatRupiah } from '../../Lib/format.js'
import { makeT, readLang } from '../../Lib/i18n.js'
import { waLink } from '../../Lib/whatsapp.js'

const SIZES = ['S', 'M', 'L', 'XL', 'XXL']

const MOTIF_NAMES = {
  mega: 'Mega Mendung',
  singaan: 'Singaan',
  wadasan: 'Wadasan',
  truntum: 'Truntum',
  kawung: 'Kawung',
  parang: 'Parang',
  lainnya: 'Pesisiran Cirebon',
}

const BAHAN_NAMES = {
  viscose: { id: 'Viscose', en: 'Viscose' },
  doby: { id: 'Doby', en: 'Doby' },
  atbm: { id: 'ATBM (Alat Tenun Bukan Mesin)', en: 'ATBM (Handloom Woven)' },
  katun: { id: 'Katun', en: 'Cotton' },
}

const TEKNIK_NAMES = {
  tulis: { id: 'Batik Tulis Murni', en: 'Pure Hand-Drawn Batik' },
  cap: { id: 'Batik Cap', en: 'Stamped Batik' },
  kombinasi: { id: 'Kombinasi Cap & Tulis', en: 'Stamped & Hand-Drawn Combination' },
}

const GENDER_NAMES = {
  pria: { id: 'Pria', en: 'Men' },
  wanita: { id: 'Wanita', en: 'Women' },
  unisex: { id: 'Unisex / Kain', en: 'Unisex / Fabrics' },
}

export default function ProductDetail({ product, related = [], reviews = [] }) {
  const { props } = usePage()
  const storeWhatsapp = props?.storeWhatsapp || ''
  const [lang, setLang] = useState(() => readLang())
  const t = makeT(lang)

  const variants = useMemo(
    () => (Array.isArray(product.variants) ? product.variants : []),
    [product.variants]
  )

  const [variantIdx, setVariantIdx] = useState(() => {
    if (!variants.length || typeof window === 'undefined') return 0
    const param = new URLSearchParams(window.location.search).get('varian')
    if (!param) return 0
    const found = variants.findIndex((v) => String(v.name).toLowerCase() === param.toLowerCase())
    return found >= 0 ? found : 0
  })
  const [selectedTipe, setSelectedTipe] = useState('all')
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  const [sizeModalOpen, setSizeModalOpen] = useState(false)
  const [sizeWarn, setSizeWarn] = useState(false)
  const [added, setAdded] = useState(false)
  const addedTimer = useRef(null)

  useEffect(() => () => clearTimeout(addedTimer.current), [])

  useEffect(() => {
    setSelectedTipe('all')
    setVariantIdx(() => {
      if (!variants.length || typeof window === 'undefined') return 0
      const param = new URLSearchParams(window.location.search).get('varian')
      if (!param) return 0
      const found = variants.findIndex((v) => String(v.name).toLowerCase() === param.toLowerCase())
      return found >= 0 ? found : 0
    })
  }, [product.id, variants])

  useEffect(() => {
    const onLang = () => setLang(readLang())
    window.addEventListener('lang:change', onLang)
    return () => window.removeEventListener('lang:change', onLang)
  }, [])

  const variantTipes = useMemo(() => {
    const seen = []
    for (const v of variants) {
      if (v.tipe && !seen.includes(v.tipe)) seen.push(v.tipe)
    }
    return seen
  }, [variants])

  const indexedVariants = useMemo(
    () =>
      variants
        .map((v, idx) => ({ ...v, _idx: idx }))
        .filter((v) => selectedTipe === 'all' || v.tipe === selectedTipe),
    [variants, selectedTipe]
  )

  const hasVaryingPrices = useMemo(() => {
    if (variants.length < 2) return false
    const prices = new Set(
      variants.map((v) => (typeof v.harga === 'number' && v.harga > 0 ? v.harga : product.harga))
    )
    return prices.size > 1
  }, [variants, product.harga])

  const activeVariant = variants[variantIdx] || null
  const displayProduct = activeVariant
    ? {
        ...product,
        motif: activeVariant.motif || product.motif,
        bahan: activeVariant.bahan || product.bahan,
        teknik: activeVariant.teknik || product.teknik,
        c1: activeVariant.c1 || product.c1,
        c2: activeVariant.c2 || product.c2,
        foto: activeVariant.foto || (variantIdx === 0 ? product.foto : null),
        harga:
          typeof activeVariant.harga === 'number' && activeVariant.harga > 0
            ? activeVariant.harga
            : product.harga,
      }
    : product

  const hasSizes =
    typeof product.has_sizes === 'boolean' ? product.has_sizes : product.kategori === 'pakaian'
  const availableStock = typeof product.stok === 'number' ? product.stok : MAX_QTY
  const maxAllowed = Math.max(1, Math.min(MAX_QTY, availableStock))
  const isOutOfStock = availableStock <= 0
  const isEn = lang === 'en'
  const categoryLabel =
    isEn && ['kain', 'pakaian', 'aksesoris'].includes(product.kategori)
      ? t(product.kategori)
      : product.kategori_nama
  const motifLabel = MOTIF_NAMES[displayProduct.motif] || displayProduct.motif
  const bahanLabel = BAHAN_NAMES[displayProduct.bahan]?.[lang] || null
  const teknikLabel = TEKNIK_NAMES[displayProduct.teknik]?.[lang] || null
  const genderLabel = GENDER_NAMES[product.gender]?.[lang] || null

  const stepVariant = (delta) => {
    if (variants.length < 2) return
    const nextIdx = (variantIdx + delta + variants.length) % variants.length
    setVariantIdx(nextIdx)
    if (selectedTipe !== 'all' && variants[nextIdx]?.tipe !== selectedTipe) {
      setSelectedTipe('all')
    }
  }

  const handleAdd = (goCheckout = false) => {
    if (isOutOfStock) return
    if (hasSizes && !size) {
      setSizeWarn(true)
      return
    }
    setSizeWarn(false)
    addToCart(product.id, qty, hasSizes ? size : '', product, activeVariant?.name || '')
    if (goCheckout) {
      router.visit('/checkout')
      return
    }
    setAdded(true)
    clearTimeout(addedTimer.current)
    addedTimer.current = setTimeout(() => setAdded(false), 1600)
  }

  const askOnWa = () => {
    const detailBits = [
      activeVariant ? `varian ${activeVariant.name}` : '',
      hasSizes && size ? `ukuran ${size}` : '',
    ]
      .filter(Boolean)
      .join(', ')

    return waLink(
      `Halo Batik Daffa, saya ingin bertanya mengenai produk *${product.nama}*${detailBits ? ` (${detailBits})` : ''} (jumlah ${qty}) atau penawaran harga grosir/seragam.`,
      storeWhatsapp
    )
  }

  return (
    <ShopLayout title={product.nama}>
      <div className="section">
        <nav className="crumb" aria-label="Breadcrumb">
          <Link href="/">{t('nav_home')}</Link>
          <span aria-hidden="true">/</span>
          <Link href="/katalog">{t('nav_catalog')}</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/katalog?cat=${product.kategori}`}>{categoryLabel}</Link>
          <span aria-hidden="true">/</span>
          <span className="crumb-current" aria-current="page">{product.nama}</span>
        </nav>

        <div className="detail">
          <div className="detail-media">
            <ProductImage product={displayProduct} />
            {variants.length > 1 && (
              <div className="detail-media-nav">
                <button
                  type="button"
                  className="detail-media-btn"
                  onClick={() => stepVariant(-1)}
                  aria-label={isEn ? 'Previous motif variant' : 'Varian motif sebelumnya'}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <span className="detail-media-counter">
                  {variantIdx + 1} / {variants.length}
                </span>
                <button
                  type="button"
                  className="detail-media-btn"
                  onClick={() => stepVariant(1)}
                  aria-label={isEn ? 'Next motif variant' : 'Varian motif selanjutnya'}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          <div className="detail-info">
            <p className="detail-category">
              {categoryLabel}
              {genderLabel && hasSizes ? ` · ${genderLabel}` : ''}
            </p>
            <h1>{product.nama}</h1>
            <div className="detail-price">{formatRupiah(displayProduct.harga)}</div>

            {product.reviews_count > 0 && (
              <p className="product-rating-summary">
                <span className="star-inline" aria-hidden="true">★</span>
                <strong>{product.rating_avg}</strong>
                <span>({product.reviews_count} {isEn ? 'customer reviews' : 'ulasan pembeli'})</span>
              </p>
            )}

            <p className="stock-line">
              {isOutOfStock ? (
                <span className="status status-batal">{t('out_of_stock')}</span>
              ) : (
                <span className="stock-ok">
                  {t('in_stock')} · {availableStock} pcs
                </span>
              )}
            </p>

            <p className="description">{product.deskripsi || t('product_desc')}</p>

            {/* Galeri Pilihan Tipe & Varian Motif dalam 1 Katalog Produk (misal: SARIMBIT) */}
            {variants.length > 0 && (
              <div className="detail-option-block">
                <div className="detail-option-head">
                  <span className="option-label">
                    {variantTipes.length > 0
                      ? (isEn ? 'Type & Motif' : 'Tipe & Motif')
                      : (isEn ? 'Motif Variant' : 'Pilihan Motif')}:{' '}
                    <span className="option-selected-value">
                      {activeVariant?.tipe ? `${activeVariant.tipe} · ` : ''}
                      {activeVariant?.name}
                    </span>
                  </span>
                  {variants.length > 1 && (
                    <span className="option-count-meta">
                      {variants.length} {isEn ? 'options' : 'pilihan'}
                    </span>
                  )}
                </div>

                {variantTipes.length > 1 && (
                  <div className="variant-type-tabs" role="tablist" aria-label={isEn ? 'Filter variant type' : 'Saring tipe varian'}>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={selectedTipe === 'all'}
                      className={`variant-type-tab${selectedTipe === 'all' ? ' active' : ''}`}
                      onClick={() => setSelectedTipe('all')}
                    >
                      {t('all')} ({variants.length})
                    </button>
                    {variantTipes.map((tp) => {
                      const count = variants.filter((v) => v.tipe === tp).length
                      return (
                        <button
                          key={tp}
                          type="button"
                          role="tab"
                          aria-selected={selectedTipe === tp}
                          className={`variant-type-tab${selectedTipe === tp ? ' active' : ''}`}
                          onClick={() => {
                            setSelectedTipe(tp)
                            const firstOfType = variants.findIndex((v) => v.tipe === tp)
                            if (firstOfType >= 0 && variants[variantIdx]?.tipe !== tp) {
                              setVariantIdx(firstOfType)
                            }
                          }}
                        >
                          {tp} ({count})
                        </button>
                      )
                    })}
                  </div>
                )}

                <div className="variant-gallery" role="radiogroup" aria-label={isEn ? 'Choose motif variant' : 'Pilih varian motif'}>
                  {indexedVariants.map((v) => {
                    const selected = v._idx === variantIdx
                    const vPrice = typeof v.harga === 'number' && v.harga > 0 ? v.harga : product.harga
                    const previewProd = {
                      ...product,
                      motif: v.motif || product.motif,
                      c1: v.c1 || product.c1,
                      c2: v.c2 || product.c2,
                      foto: v.foto || (v._idx === 0 ? product.foto : null),
                    }
                    return (
                      <button
                        key={`${v.name}-${v._idx}`}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`variant-card${selected ? ' active' : ''}`}
                        onClick={() => setVariantIdx(v._idx)}
                      >
                        <span className="variant-card-media">
                          <ProductImage product={previewProd} />
                        </span>
                        <span className="variant-card-body">
                          {v.tipe && <span className="variant-card-type">{v.tipe}</span>}
                          <span className="variant-card-name">{v.name}</span>
                          {hasVaryingPrices && (
                            <span className="variant-card-price">{formatRupiah(vPrice)}</span>
                          )}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {activeVariant?.deskripsi && (
                  <p className="variant-desc-note">{activeVariant.deskripsi}</p>
                )}
              </div>
            )}

            {hasSizes && (
              <div className="detail-option-block">
                <div className="detail-option-head">
                  <span className="option-label">
                    {t('size_label')}{genderLabel && product.gender !== 'unisex' ? ` (${genderLabel})` : ''}
                  </span>
                  <button type="button" className="text-link inline-btn" onClick={() => setSizeModalOpen(true)}>
                    {t('help_size')}
                  </button>
                </div>
                <div className="option-group" role="group" aria-label={t('size_label')}>
                  {SIZES.map((s) => (
                    <button
                      type="button"
                      key={s}
                      className={size === s ? 'chip active' : 'chip'}
                      onClick={() => {
                        setSize(s)
                        setSizeWarn(false)
                      }}
                      aria-pressed={size === s}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {sizeWarn && <p className="qty-note" role="alert" style={{ marginTop: 8 }}>{t('size_required')}</p>}
              </div>
            )}

            <div className="option-row">
              <span className="option-label">{t('qty')}</span>
              <div className="quantity">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label={isEn ? 'Decrease' : 'Kurangi'} disabled={isOutOfStock}>−</button>
                <span>{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(maxAllowed, q + 1))} aria-label={isEn ? 'Increase' : 'Tambah'} disabled={isOutOfStock || qty >= maxAllowed}>+</button>
              </div>
              {!isOutOfStock && qty >= maxAllowed && <span className="qty-note">{t('qty_max')}</span>}
            </div>

            <div className="detail-buy">
              <button
                type="button"
                className={`button button-lg${added ? ' is-added' : ''}`}
                onClick={() => handleAdd(false)}
                disabled={isOutOfStock}
              >
                {added ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path className="check-draw" d="m5 13 4.5 4.5L19 7" />
                    </svg>
                    <span>{isEn ? 'Added to Cart' : 'Ditambahkan ke Keranjang'}</span>
                  </>
                ) : (
                  isOutOfStock ? t('out_of_stock') : t('add_to_cart')
                )}
              </button>
              {!isOutOfStock && (
                <button type="button" className="button ghost button-lg" onClick={() => handleAdd(true)}>
                  {isEn ? 'Buy Now' : 'Beli Sekarang'}
                </button>
              )}
            </div>

            <p className="detail-wa-row">
              <a className="text-link" href={askOnWa()} target="_blank" rel="noreferrer">
                {isEn
                  ? 'Ask about this product or wholesale pricing (>10 pcs) on WhatsApp'
                  : 'Tanyakan produk atau harga grosir (>10 pcs) via WhatsApp'}
              </a>
            </p>

            {/* Ringkas: hanya spesifikasi inti produk tanpa teks berulang */}
            <dl className="detail-specs">
              <div className="spec-row"><dt>Motif</dt><dd>{motifLabel}</dd></div>
              {bahanLabel && <div className="spec-row"><dt>{isEn ? 'Material' : 'Bahan'}</dt><dd>{bahanLabel}</dd></div>}
              {teknikLabel && <div className="spec-row"><dt>{isEn ? 'Technique' : 'Teknik'}</dt><dd>{teknikLabel}</dd></div>}
            </dl>
          </div>
        </div>

        {reviews.length > 0 && (
          <section className="reviews-section">
            <SectionTitle
              subtitle={
                isEn
                  ? `Average ${product.rating_avg} out of 5 stars (${product.reviews_count} verified reviews).`
                  : `Rata-rata ${product.rating_avg} dari 5 bintang (${product.reviews_count} ulasan terverifikasi).`
              }
            >
              {isEn ? 'Customer Reviews' : 'Ulasan Pembeli'}
            </SectionTitle>
            <div className="reviews-grid">
              {reviews.map((rev) => (
                <article key={rev.id} className="review-card">
                  <div className="review-card-head">
                    <strong>{rev.reviewer_name}</strong>
                    <span className="review-card-stars" aria-label={isEn ? `${rev.rating} out of 5 stars` : `${rev.rating} dari 5 bintang`}>
                      {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                    </span>
                  </div>
                  {rev.comment && <p className="review-card-body">{rev.comment}</p>}
                  <span className="review-card-date">
                    {new Date(rev.created_at).toLocaleDateString(isEn ? 'en-US' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </article>
              ))}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className="detail-related">
            <SectionTitle action={<Link className="text-link" href={`/katalog?cat=${product.kategori}`}>{t('see_all')}</Link>}>
              {isEn ? `More ${categoryLabel}` : `${categoryLabel} Lainnya`}
            </SectionTitle>
            <div className="grid">
              {related.map((p, idx) => (
                <ProductCard key={p.id} product={p} t={t} addToCart={addToCart} index={idx} />
              ))}
            </div>
          </section>
        )}
      </div>

      <SizeGuideModal
        open={sizeModalOpen}
        onClose={() => setSizeModalOpen(false)}
        productName={product.nama}
        defaultTab={product.gender === 'wanita' ? 'wanita' : 'pria'}
        lang={lang}
      />
    </ShopLayout>
  )
}
