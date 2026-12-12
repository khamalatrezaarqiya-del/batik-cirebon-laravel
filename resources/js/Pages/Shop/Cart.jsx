import { Link } from '@inertiajs/react'
import { useEffect, useMemo, useState } from 'react'
import ShopLayout from '../../Layouts/ShopLayout.jsx'
import { ProductImage } from '../../Components/Motif.jsx'
import SectionTitle from '../../Components/SectionTitle.jsx'
import CheckoutSteps from '../../Components/CheckoutSteps.jsx'
import {
  changeQty,
  MAX_QTY,
  readCart,
  removeItem,
  resolveLinePrice,
  resolveVariantDisplay,
  resolveVariantStock,
  setQty,
} from '../../Lib/cart.js'
import { formatRupiah } from '../../Lib/format.js'
import { makeT, readLang } from '../../Lib/i18n.js'

const IconCartEmpty = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
    <path d="M3 6h18" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
)

export default function Cart({ products = [] }) {
  const [lang, setLang] = useState(() => readLang())
  const t = makeT(lang)
  const [cart, setCart] = useState(() => readCart())

  useEffect(() => {
    const sync = () => setCart(readCart())
    const onStorage = (e) => {
      if (!e.key || e.key === 'batik_cart') sync()
    }
    window.addEventListener('cart:change', sync)
    window.addEventListener('storage', onStorage)
    const onLang = () => setLang(readLang())
    window.addEventListener('lang:change', onLang)
    return () => {
      window.removeEventListener('cart:change', sync)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('lang:change', onLang)
    }
  }, [])

  const byId = useMemo(() => Object.fromEntries(products.map((p) => [String(p.id), p])), [products])
  const items = cart
    .map((i) => {
      const p = byId[String(i.id)]
      if (!p) return null
      const unitPrice = resolveLinePrice(p, i.variant)
      const display = resolveVariantDisplay(p, i.variant)
      const availableStock = resolveVariantStock(p, i.variant)
      return {
        ...p,
        ...display,
        key: i.k,
        size: i.size,
        variant: i.variant || '',
        qty: i.qty,
        availableStock,
        stockInsufficient: availableStock <= 0 || i.qty > availableStock,
        unitPrice,
        lineTotal: unitPrice * i.qty,
      }
    })
    .filter(Boolean)

  const stockIssues = items.filter((i) => i.stockInsufficient)

  const total = items.reduce((s, i) => s + i.lineTotal, 0)
  const totalQty = items.reduce((s, i) => s + i.qty, 0)

  if (!items.length) {
    return (
      <ShopLayout title={t('nav_cart')}>
        <div className="section">
          <SectionTitle>{t('nav_cart')}</SectionTitle>
          <div className="empty">
            <div className="empty-icon"><IconCartEmpty /></div>
            <p>{t('cart_empty')}</p>
            <Link className="button" href="/katalog">{t('continue_shopping')}</Link>
          </div>
        </div>
      </ShopLayout>
    )
  }

  const isEn = lang === 'en'

  return (
    <ShopLayout title={t('nav_cart')}>
      <div className="section">
        <CheckoutSteps current={1} lang={lang} />
        <SectionTitle
          subtitle={
            isEn
              ? `${totalQty} item${totalQty > 1 ? 's' : ''} ready for confirmation.`
              : `${totalQty} item siap untuk dikonfirmasi.`
          }
        >
          {t('nav_cart')}
        </SectionTitle>

        <div className="checkout-layout">
          <div className="cart-list">
            {items.map((item) => {
              const itemHref = item.variant
                ? `/produk/${item.slug}?varian=${encodeURIComponent(item.variant)}`
                : `/produk/${item.slug}`
              return (
                <div className="cart-item" key={item.key}>
                  <Link href={itemHref} className="cart-item-thumb">
                    <ProductImage product={item} />
                  </Link>
                  <div className="grow">
                    <Link href={itemHref} className="cart-item-title">
                      <strong>{item.nama}</strong>
                    </Link>
                    <div className="cart-item-sub">
                      {item.variant && <span className="drawer-pill">{item.variant}</span>}
                      {item.size && <span className="drawer-pill">{t('size_label')} {item.size}</span>}
                      <span className="muted-text">{formatRupiah(item.unitPrice)} / pcs</span>
                    </div>
                    {item.stockInsufficient && (
                      <div className="cart-stock-alert" role="alert">
                        <span>
                          {item.availableStock <= 0
                            ? (isEn ? 'This motif is out of stock.' : 'Stok motif ini sedang habis.')
                            : (isEn
                                ? `Insufficient stock (only ${item.availableStock} pcs left).`
                                : `Stok tidak mencukupi (tersisa ${item.availableStock} pcs).`)}
                        </span>
                        {item.availableStock > 0 ? (
                          <button
                            type="button"
                            className="text-link inline-btn"
                            onClick={() => setCart(setQty(item.key, item.availableStock))}
                          >
                            {isEn ? `Set to ${item.availableStock} pcs` : `Sesuaikan ke ${item.availableStock} pcs`}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="text-link inline-btn"
                            onClick={() => setCart(removeItem(item.key))}
                          >
                            {t('remove')}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="cart-item-controls">
                    <div className="quantity">
                      <button type="button" onClick={() => setCart(changeQty(item.key, -1))} aria-label="Kurangi">−</button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => setCart(changeQty(item.key, 1))}
                        aria-label="Tambah"
                        disabled={item.qty >= Math.min(MAX_QTY, item.availableStock)}
                      >
                        +
                      </button>
                    </div>
                    <strong className="price">{formatRupiah(item.lineTotal)}</strong>
                    <button type="button" className="remove" onClick={() => setCart(removeItem(item.key))}>{t('remove')}</button>
                  </div>
                  {!item.stockInsufficient && item.qty >= Math.min(MAX_QTY, item.availableStock) && (
                    <span className="qty-note">
                      {item.availableStock < MAX_QTY
                        ? (isEn ? `Max available: ${item.availableStock} pcs` : `Maks. stok tersisa: ${item.availableStock} pcs`)
                        : t('qty_max')}
                    </span>
                  )}
                </div>
              )
            })}
          </div>

          <aside className="summary">
            <h2>{t('order_summary')}</h2>
            <p>
              <span>{t('subtotal')} ({totalQty} item)</span>
              <strong>{formatRupiah(total)}</strong>
            </p>
            <p>
              <span>{t('shipping_label')}</span>
              <span className="muted-text">{isEn ? 'Confirmed by admin' : 'Dikonfirmasi admin'}</span>
            </p>
            <hr />
            <p className="total-row">
              <span>{t('cart_total')}</span>
              <strong>{formatRupiah(total)}</strong>
            </p>
            <small>{t('shipping_note')}</small>
            {stockIssues.length > 0 && (
              <div className="error" role="alert" style={{ marginTop: 8, marginBottom: 4 }}>
                {isEn
                  ? 'Please adjust or remove out-of-stock items before checking out.'
                  : 'Sesuaikan jumlah atau hapus item yang stoknya habis/tidak mencukupi sebelum checkout.'}
              </div>
            )}
            {stockIssues.length > 0 ? (
              <button type="button" className="button button-lg" disabled style={{ marginTop: 8 }}>
                {t('checkout')}
              </button>
            ) : (
              <Link className="button button-lg" href="/checkout" style={{ marginTop: 8 }}>{t('checkout')}</Link>
            )}
            <Link className="button ghost" href="/katalog">{t('continue_shopping')}</Link>
          </aside>
        </div>
      </div>
    </ShopLayout>
  )
}
