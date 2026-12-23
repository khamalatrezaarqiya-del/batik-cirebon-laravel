import { Link, router, usePage } from '@inertiajs/react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import ShopLayout from '../../Layouts/ShopLayout.jsx'
import { ProductImage } from '../../Components/Motif.jsx'
import ProductCard from '../../Components/ProductCard.jsx'
import SectionTitle from '../../Components/SectionTitle.jsx'
import SizeGuideModal from '../../Components/SizeGuideModal.jsx'
import { addToCart, lineKey, MAX_QTY, readCart } from '../../Lib/cart.js'
import { formatRupiah } from '../../Lib/format.js'
import { makeT, readLang } from '../../Lib/i18n.js'
import { waLink } from '../../Lib/whatsapp.js'

const BatikFabric3D = lazy(() => import('../../Components/BatikFabric3D.jsx'))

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

  const pickInitialVariant = (list) => {
    if (!list.length) return 0
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('varian')
      if (param) {
        const needle = param.toLowerCase()
        const found = list.findIndex(
          (v) =>
            String(v.full_name || '').toLowerCase() === needle ||
            String(v.name || '').toLowerCase() === needle
        )
        if (found >= 0) return found
      }
    }
    const firstInStock = list.findIndex((v) => typeof v.stok !== 'number' || v.stok > 0)
    return firstInStock >= 0 ? firstInStock : 0
  }

  const [variantIdx, setVariantIdx] = useState(() => pickInitialVariant(variants))
  const [viewMode, setViewMode] = useState('2d')
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  const [sizeModalOpen, setSizeModalOpen] = useState(false)
  const [sizeWarn, setSizeWarn] = useState(false)
  const [stockWarn, setStockWarn] = useState('')
  const [added, setAdded] = useState(false)
  const addedTimer = useRef(null)

  useEffect(() => () => clearTimeout(addedTimer.current), [])

  useEffect(() => {
    setVariantIdx(pickInitialVariant(variants))
    setStockWarn('')
  }, [product.id, variants])

  useEffect(() => {
    const onLang = () => setLang(readLang())
    window.addEventListener('lang:change', onLang)
    return () => window.removeEventListener('lang:change', onLang)
  }, [])

  const isEn = lang === 'en'

  // Kelompokkan varian berdasarkan Peruntukan / Paket Kain (bila ada minimal 1 varian dengan peruntukan)
  const packageGroups = useMemo(() => {
    const hasAnyTipe = variants.some((v) => Boolean(v.tipe))
    if (!hasAnyTipe) return []

    const map = new Map()
    variants.forEach((v, idx) => {
      const key = v.tipe ? v.tipe : '__default__'
      if (!map.has(key)) {
        map.set(key, {
          key,
          label: v.tipe || (isEn ? 'Standard Package' : 'Paket Utama'),
          items: [],
        })
      }
      map.get(key).items.push({ ...v, _idx: idx })
    })

    return Array.from(map.values()).map((g) => {
      const prices = g.items.map((v) =>
        typeof v.harga === 'number' && v.harga > 0 ? v.harga : product.harga
      )
      const availCount = g.items.filter((v) => typeof v.stok !== 'number' || v.stok > 0).length
      return {
        ...g,
        minPrice: Math.min(...prices),
        maxPrice: Math.max(...prices),
        availCount,
        allSoldOut: availCount === 0,
      }
    })
  }, [variants, product.harga, isEn])

  const hasMultiplePackages = packageGroups.length > 1
  const activeVariant = variants[variantIdx] || null
  const activePackageKey = activeVariant?.tipe ? activeVariant.tipe : '__default__'
  const activePackage = hasMultiplePackages
    ? packageGroups.find((g) => g.key === activePackageKey) || packageGroups[0]
    : null

  const visibleVariants = useMemo(() => {
    if (activePackage) return activePackage.items
    return variants.map((v, idx) => ({ ...v, _idx: idx }))
  }, [activePackage, variants])

  const hasVaryingPricesInVisible = useMemo(() => {
    if (visibleVariants.length < 2) return false
    const prices = new Set(
      visibleVariants.map((v) =>
        typeof v.harga === 'number' && v.harga > 0 ? v.harga : product.harga
      )
    )
    return prices.size > 1
  }, [visibleVariants, product.harga])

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
  const availableStock =
    activeVariant && typeof activeVariant.stok === 'number'
      ? Math.max(0, activeVariant.stok)
      : (typeof product.stok === 'number' ? Math.max(0, product.stok) : MAX_QTY)
  const maxAllowed = Math.max(1, Math.min(MAX_QTY, availableStock))
  const isOutOfStock = availableStock <= 0

  useEffect(() => {
    setQty((q) => Math.max(1, Math.min(q, maxAllowed)))
    setStockWarn('')
  }, [variantIdx, maxAllowed])
  const categoryLabel =
    isEn && ['kain', 'pakaian', 'aksesoris'].includes(product.kategori)
      ? t(product.kategori)
      : product.kategori_nama
  const showMotifSpec = Boolean(displayProduct.motif) && displayProduct.motif !== 'lainnya'
  const motifLabel = showMotifSpec ? (MOTIF_NAMES[displayProduct.motif] || displayProduct.motif) : null
  const bahanLabel = BAHAN_NAMES[displayProduct.bahan]?.[lang] || null
  const teknikLabel = TEKNIK_NAMES[displayProduct.teknik]?.[lang] || null
  const genderLabel = GENDER_NAMES[product.gender]?.[lang] || null
  const activeVariantLabel = activeVariant?.full_name || activeVariant?.name || ''

  const stepVariant = (delta) => {
    if (visibleVariants.length < 2) return
    const pos = visibleVariants.findIndex((v) => v._idx === variantIdx)
    const cur = pos >= 0 ? pos : 0
    const nextItem = visibleVariants[(cur + delta + visibleVariants.length) % visibleVariants.length]
    if (nextItem) setVariantIdx(nextItem._idx)
  }

  const activeVisiblePos = visibleVariants.findIndex((v) => v._idx === variantIdx)

  const handleAdd = (goCheckout = false) => {
    if (isOutOfStock) {
      setStockWarn(
        isEn
          ? 'Sorry, this motif is currently out of stock.'
          : 'Maaf, stok motif ini sedang habis.'
      )
      return
    }
    if (hasSizes && !size) {
      setSizeWarn(true)
      return
    }
    setSizeWarn(false)

    const existingCart = readCart()
    const targetKey = lineKey(product.id, hasSizes ? size : '', activeVariantLabel)
    const inCartQty = existingCart.find((i) => i.k === targetKey)?.qty || 0
    if (inCartQty + qty > availableStock) {
      setStockWarn(
        isEn
          ? `Only ${availableStock} pcs available (${inCartQty} pcs already in your cart).`
          : `Stok tersisa ${availableStock} pcs (${inCartQty} pcs sudah ada di keranjang Anda).`
      )
      return
    }

    setStockWarn('')
    addToCart(product.id, qty, hasSizes ? size : '', product, activeVariantLabel)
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
      activeVariantLabel ? `varian ${activeVariantLabel}` : '',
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
            <div className="detail-view-toggle" role="tablist" aria-label={isEn ? 'Preview mode' : 'Mode pratinjau'}>
              {[
                { key: '2d', label: isEn ? 'Photo' : 'Foto' },
                { key: '3d', label: isEn ? '3D Cloth' : 'Kain 3D' },
              ].map((m) => {
                const active = viewMode === m.key
                return (
                  <button
                    key={m.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`detail-view-btn${active ? ' active' : ''}`}
                    onClick={() => setViewMode(m.key)}
                  >
                    {active && (
                      <motion.span
                        layoutId="detail-view-pill"
                        className="detail-view-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="detail-view-label">{m.label}</span>
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              {viewMode === '3d' ? (
                <motion.div
                  key={`3d-${displayProduct.foto || displayProduct.motif}-${variantIdx}`}
                  className="detail-media-layer"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28 }}
                >
                  <Suspense
                    fallback={
                      <div className="fabric3d-loading">
                        <span>{isEn ? 'Loading 3D cloth…' : 'Memuat kain 3D…'}</span>
                      </div>
                    }
                  >
                    <BatikFabric3D
                      imageUrl={displayProduct.foto}
                      motif={displayProduct.motif || 'mega'}
                      c1={displayProduct.c1 || '#4a3222'}
                      c2={displayProduct.c2 || '#e2c49c'}
                      aspect="product"
                      interactiveHint={
                        isEn ? 'Drag or move cursor to ripple fabric' : 'Geser atau gerakkan kursor untuk mengayun kain'
                      }
                    />
                  </Suspense>
                </motion.div>
              ) : (
                <motion.div
                  key={`2d-${displayProduct.foto || displayProduct.motif}-${variantIdx}`}
                  className="detail-media-layer"
                  initial={{ opacity: 0.65 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.65 }}
                  transition={{ duration: 0.22 }}
                >
                  <ProductImage product={displayProduct} eager />
                </motion.div>
              )}
            </AnimatePresence>

            {visibleVariants.length > 1 && (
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
                  {(activeVisiblePos >= 0 ? activeVisiblePos : 0) + 1} / {visibleVariants.length}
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
                <span className="status status-batal">
                  {activeVariant
                    ? (isEn ? 'This motif is out of stock' : 'Stok motif ini habis')
                    : t('out_of_stock')}
                </span>
              ) : (
                <span className="stock-ok">
                  {t('in_stock')} · {availableStock} pcs
                </span>
              )}
            </p>

            <p className="description">
              {activeVariant?.deskripsi || product.deskripsi || t('product_desc')}
            </p>

            {/* Tahap 1: Pilihan Peruntukan / Paket Kain (muncul otomatis bila ada peruntukan berbeda) */}
            {hasMultiplePackages && (
              <div className="detail-option-block">
                <div className="detail-option-head">
                  <span className="option-label">
                    {isEn ? 'Fabric Package / Usage' : 'Peruntukan / Paket Kain'}
                  </span>
                </div>
                <div className="package-picker" role="radiogroup" aria-label={isEn ? 'Choose fabric package' : 'Pilih peruntukan kain'}>
                  {packageGroups.map((g) => {
                    const selected = activePackage?.key === g.key
                    const priceText =
                      g.maxPrice > g.minPrice
                        ? `${formatRupiah(g.minPrice)} - ${formatRupiah(g.maxPrice)}`
                        : formatRupiah(g.minPrice)
                    return (
                      <button
                        key={g.key}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`package-option${selected ? ' active' : ''}${g.allSoldOut ? ' is-sold' : ''}`}
                        onClick={() => {
                          if (!selected && g.items.length > 0) {
                            const firstAvail = g.items.find((it) => typeof it.stok !== 'number' || it.stok > 0)
                            setVariantIdx((firstAvail || g.items[0])._idx)
                          }
                        }}
                      >
                        <span className="package-option-title">{g.label}</span>
                        <span className="package-option-meta">
                          {g.allSoldOut
                            ? `${priceText} · ${t('out_of_stock')}`
                            : `${priceText} · ${g.items.length} ${t('motif_options')}`}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Tahap 2: Galeri Pilihan Motif */}
            {visibleVariants.length > 0 && (
              <div className="detail-option-block">
                <div className="detail-option-head">
                  <span className="option-label">
                    {isEn ? 'Motif Choice' : 'Pilihan Motif'}:{' '}
                    <span className="option-selected-value">{activeVariant?.name}</span>
                  </span>
                  {visibleVariants.length > 1 && (
                    <span className="option-count-meta">
                      {visibleVariants.length} {isEn ? 'options' : 'pilihan'}
                    </span>
                  )}
                </div>

                <div
                  className={`variant-gallery${visibleVariants.length > 10 ? ' is-scrollable' : ''}`}
                  role="radiogroup"
                  aria-label={isEn ? 'Choose motif variant' : 'Pilih varian motif'}
                >
                  {visibleVariants.map((v) => {
                    const selected = v._idx === variantIdx
                    const vPrice = typeof v.harga === 'number' && v.harga > 0 ? v.harga : product.harga
                    const vHasOwnStock = typeof v.stok === 'number'
                    const vSoldOut = vHasOwnStock ? v.stok <= 0 : (typeof product.stok === 'number' && product.stok <= 0)
                    const previewProd = {
                      ...product,
                      motif: v.motif || product.motif,
                      c1: v.c1 || product.c1,
                      c2: v.c2 || product.c2,
                      foto: v.foto || (v._idx === 0 ? product.foto : null),
                    }
                    return (
                      <button
                        key={`${v.full_name || v.name}-${v._idx}`}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`variant-card${selected ? ' active' : ''}${vSoldOut ? ' is-sold' : ''}`}
                        onClick={() => setVariantIdx(v._idx)}
                      >
                        <span className="variant-card-media">
                          <ProductImage product={previewProd} />
                          {vSoldOut && <span className="variant-sold-badge">{t('out_of_stock')}</span>}
                        </span>
                        <span className="variant-card-body">
                          {!hasMultiplePackages && v.tipe && (
                            <span className="variant-card-type">{v.tipe}</span>
                          )}
                          <span className="variant-card-name">{v.name}</span>
                          {hasVaryingPricesInVisible && (
                            <span className="variant-card-price">{formatRupiah(vPrice)}</span>
                          )}
                          {vHasOwnStock && !vSoldOut && (
                            <span className="variant-card-stock">
                              {isEn ? `${v.stok} left` : `Stok ${v.stok}`}
                            </span>
                          )}
                        </span>
                      </button>
                    )
                  })}
                </div>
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
                <button type="button" onClick={() => { setQty((q) => Math.max(1, q - 1)); setStockWarn('') }} aria-label={isEn ? 'Decrease' : 'Kurangi'} disabled={isOutOfStock}>−</button>
                <span>{qty}</span>
                <button type="button" onClick={() => { setQty((q) => Math.min(maxAllowed, q + 1)); setStockWarn('') }} aria-label={isEn ? 'Increase' : 'Tambah'} disabled={isOutOfStock || qty >= maxAllowed}>+</button>
              </div>
              {!isOutOfStock && qty >= maxAllowed && (
                <span className="qty-note">
                  {availableStock < MAX_QTY
                    ? (isEn ? `Remaining stock: ${availableStock} pcs` : `Maks. sesuai stok tersisa (${availableStock} pcs)`)
                    : t('qty_max')}
                </span>
              )}
            </div>

            {stockWarn && (
              <p className="error" role="alert" style={{ marginBottom: 14 }}>
                {stockWarn}
              </p>
            )}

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
            {(activeVariant?.tipe || motifLabel || bahanLabel || teknikLabel) && (
              <dl className="detail-specs">
                {activeVariant?.tipe && (
                  <div className="spec-row">
                    <dt>{isEn ? 'Usage / Set' : 'Peruntukan'}</dt>
                    <dd>{activeVariant.tipe}</dd>
                  </div>
                )}
                {motifLabel && <div className="spec-row"><dt>Motif</dt><dd>{motifLabel}</dd></div>}
                {bahanLabel && <div className="spec-row"><dt>{isEn ? 'Material' : 'Bahan'}</dt><dd>{bahanLabel}</dd></div>}
                {teknikLabel && <div className="spec-row"><dt>{isEn ? 'Technique' : 'Teknik'}</dt><dd>{teknikLabel}</dd></div>}
              </dl>
            )}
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
