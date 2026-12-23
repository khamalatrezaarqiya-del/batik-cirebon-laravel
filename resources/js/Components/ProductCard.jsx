import { useEffect, useRef, useState } from 'react'
import { Link, router } from '@inertiajs/react'
import { motion } from 'motion/react'
import { formatRupiah } from '../Lib/format.js'
import { ProductImage } from './Motif.jsx'

export default function ProductCard({
  product,
  t,
  addToCart,
  index = 0,
}) {
  const variants = Array.isArray(product.variants) ? product.variants : []
  const [done, setDone] = useState(false)
  const [activeIdx, setActiveIdx] = useState(() => {
    const firstAvail = variants.findIndex((v) => typeof v.stok !== 'number' || v.stok > 0)
    return firstAvail >= 0 ? firstAvail : 0
  })
  const [pickedVariant, setPickedVariant] = useState(false)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const hasMultipleVariants = variants.length > 1
  const hasVariantPhotos = variants.some((v) => Boolean(v.foto))
  const activeVariant = variants[activeIdx] || variants[0] || null

  const activeVariantStock =
    activeVariant && typeof activeVariant.stok === 'number'
      ? activeVariant.stok
      : (typeof product.stok === 'number' ? product.stok : 99)

  const allVariantsSoldOut =
    variants.length > 0 &&
    variants.every((v) => typeof v.stok === 'number' && v.stok <= 0)

  const displayProduct = activeVariant
    ? {
        ...product,
        motif: activeVariant.motif || product.motif,
        c1: activeVariant.c1 || product.c1,
        c2: activeVariant.c2 || product.c2,
        foto: activeVariant.foto || (activeIdx === 0 ? product.foto : null),
        harga:
          typeof activeVariant.harga === 'number' && activeVariant.harga > 0
            ? activeVariant.harga
            : product.harga,
      }
    : product

  const priceMin = typeof product.price_min === 'number' ? product.price_min : displayProduct.harga
  const priceMax = typeof product.price_max === 'number' ? product.price_max : displayProduct.harga
  const showPriceRange = hasMultipleVariants && !pickedVariant && priceMax > priceMin

  const activeVariantKey = activeVariant?.full_name || activeVariant?.name || ''
  const detailHref = activeVariantKey
    ? `/produk/${product.slug}?varian=${encodeURIComponent(activeVariantKey)}`
    : `/produk/${product.slug}`

  const isOutOfStock =
    allVariantsSoldOut ||
    (typeof product.stok === 'number' && product.stok <= 0) ||
    activeVariantStock <= 0
  const showBest = !isOutOfStock && Boolean(product.is_best_seller)
  const showNew = !isOutOfStock && Boolean(product.is_new)
  const needsSize =
    typeof product.has_sizes === 'boolean' ? product.has_sizes : product.kategori === 'pakaian'

  const quickAdd = () => {
    if (isOutOfStock) return
    if (needsSize) return router.visit(detailHref)
    addToCart(product.id, 1, '', product, activeVariantKey)
    setDone(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setDone(false), 1400)
  }

  return (
    <article
      className="card reveal gsap-stagger-item"
      style={{ '--stagger': `${Math.min(index, 7) * 40}ms` }}
    >
      <div className="card-media-wrap">
        <Link className="card-media" href={detailHref} aria-label={product.nama}>
          <ProductImage product={displayProduct} />

          {(isOutOfStock || showBest || showNew) && (
            <div className="card-badges">
              {isOutOfStock ? (
                <span className="card-badge sold">{t('out_of_stock')}</span>
              ) : (
                <>
                  {showBest && <span className="card-badge best">{t('badge_best')}</span>}
                  {showNew && <span className="card-badge new">{t('badge_new')}</span>}
                </>
              )}
            </div>
          )}
        </Link>

        <motion.button
          type="button"
          className={`card-add${done ? ' done' : ''}`}
          onClick={quickAdd}
          disabled={isOutOfStock}
          whileHover={isOutOfStock ? undefined : { scale: 1.08 }}
          whileTap={isOutOfStock ? undefined : { scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 460, damping: 24 }}
          aria-label={needsSize ? `${t('size_label')} ${product.nama}` : `${t('add_to_cart')} ${product.nama}`}
          title={isOutOfStock ? t('out_of_stock') : needsSize ? t('size_label') : t('add_to_cart')}
        >
          {done ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path className="check-draw" d="m5 13 4.5 4.5L19 7" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          )}
        </motion.button>
      </div>

      <div className="card-body">
        <Link className="card-title" href={detailHref}>{product.nama}</Link>
        <div className="card-price-row">
          <span className="price">
            {showPriceRange
              ? `${formatRupiah(priceMin)} - ${formatRupiah(priceMax)}`
              : formatRupiah(displayProduct.harga)}
          </span>
          {hasMultipleVariants && (
            <span className="card-variant-count">
              {variants.length} {t('motif_options')}
            </span>
          )}
        </div>

        {hasMultipleVariants && (
          <div className="card-swatches" role="group" aria-label={product.nama}>
            {variants.slice(0, 5).map((v, idx) => {
              const selected = idx === activeIdx
              const vSold = typeof v.stok === 'number' && v.stok <= 0
              const thumbSrc = v.foto || (idx === 0 ? product.foto : null)
              const usePhotoThumb = hasVariantPhotos && Boolean(thumbSrc)
              const swTitle = `${v.tipe ? `${v.tipe} · ` : ''}${v.name}${vSold ? ` (${t('out_of_stock')})` : ''}`
              return (
                <button
                  key={`${v.name}-${idx}`}
                  type="button"
                  className={`card-swatch${usePhotoThumb ? ' is-photo' : ''}${selected ? ' active' : ''}${vSold ? ' is-sold' : ''}`}
                  style={{
                    '--sw-c1': v.c1 || product.c1 || '#525252',
                    '--sw-c2': v.c2 || product.c2 || '#d4d4d1',
                  }}
                  title={swTitle}
                  aria-label={swTitle}
                  aria-pressed={selected}
                  onMouseEnter={() => {
                    setActiveIdx(idx)
                    setPickedVariant(true)
                  }}
                  onClick={() => {
                    setActiveIdx(idx)
                    setPickedVariant(true)
                  }}
                >
                  {usePhotoThumb && (
                    <img
                      src={thumbSrc}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                  )}
                </button>
              )
            })}
            {variants.length > 5 && (
              <Link href={detailHref} className="card-swatch-more" aria-label={`+${variants.length - 5} ${t('motif_options')}`}>
                +{variants.length - 5}
              </Link>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
