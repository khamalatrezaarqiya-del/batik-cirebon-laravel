import { Link, router, useForm, usePage } from '@inertiajs/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import ShopLayout from '../../Layouts/ShopLayout.jsx'
import SectionTitle from '../../Components/SectionTitle.jsx'
import CheckoutSteps from '../../Components/CheckoutSteps.jsx'
import PaymentInstructions from '../../Components/PaymentInstructions.jsx'
import { clearCart, readCart, removeItem, resolveLinePrice, resolveVariantForProduct, resolveVariantStock, setQty } from '../../Lib/cart.js'
import { formatRupiah } from '../../Lib/format.js'
import { makeT, readLang } from '../../Lib/i18n.js'

const ALL_PAYMENTS = [
  {
    key: 'transfer',
    id: 'Nomor rekening langsung tampil di bawah setelah dipilih (m-Banking / BCA).',
    en: 'Bank account details appear immediately below once selected (m-Banking / BCA).',
  },
  {
    key: 'dp50',
    id: 'Bayar DP 50% terlebih dahulu untuk pesanan nominal besar, seragam, atau custom.',
    en: 'Pay a 50% deposit upfront for large orders, uniforms, or custom requests.',
  },
  {
    key: 'ewallet',
    id: 'Scan QRIS langsung (GoPay, OVO, DANA, ShopeePay, m-Banking).',
    en: 'Scan QRIS directly (GoPay, OVO, DANA, ShopeePay, or mobile banking).',
  },
  {
    key: 'cod',
    id: 'Bayar tunai langsung saat paket tiba di alamat tujuan.',
    en: 'Pay cash directly upon delivery at your shipping address.',
  },
]

export default function Checkout({ products = [], paymentInfo = null }) {
  const { props } = usePage()
  const user = props?.auth?.user || null
  const [lang, setLang] = useState(() => readLang())
  const t = makeT(lang)
  const [cart, setCart] = useState(() => readCart())

  const availablePayments = useMemo(() => {
    const enabled = paymentInfo?.enabled || { transfer: true, dp50: true, ewallet: false, cod: false }
    const filtered = ALL_PAYMENTS.filter((p) => enabled[p.key])
    return filtered.length ? filtered : [ALL_PAYMENTS[0]]
  }, [paymentInfo])

  const errorRef = useRef(null)
  const reloadedSigRef = useRef('')

  useEffect(() => {
    const syncCart = () => setCart(readCart())
    const onStorage = (e) => {
      if (!e.key || e.key === 'batik_cart') syncCart()
    }
    const onLang = () => setLang(readLang())
    window.addEventListener('cart:change', syncCart)
    window.addEventListener('storage', onStorage)
    window.addEventListener('lang:change', onLang)
    return () => {
      window.removeEventListener('cart:change', syncCart)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('lang:change', onLang)
    }
  }, [])

  const byId = useMemo(
    () => Object.fromEntries(products.map((p) => [String(p.id), p])),
    [products]
  )

  const items = cart
    .map((i) => {
      const p = byId[String(i.id)]
      if (!p) return null
      const matched = i.variant ? resolveVariantForProduct(p, i.variant) : null
      const hasVariants = Array.isArray(p.variants) && p.variants.length > 0
      const variantInvalid = hasVariants && Boolean(i.variant) && !matched
      const resolvedVariant = matched ? (matched.full_name || matched.name || i.variant) : (i.variant || '')
      const unitPrice = resolveLinePrice(p, resolvedVariant)
      const availableStock = resolveVariantStock(p, resolvedVariant)
      return {
        ...p,
        key: i.k,
        size: i.size,
        variant: resolvedVariant,
        variantInvalid,
        availableStock,
        stockInsufficient: availableStock <= 0 || i.qty > availableStock,
        qty: i.qty,
        unitPrice,
        lineTotal: unitPrice * i.qty,
      }
    })
    .filter(Boolean)

  // Jika keranjang lokal berisi produk baru yang belum ada di prop products (misal baru ditambah di tab lain),
  // muat ulang prop products secara aman tanpa menghapus isian form.
  useEffect(() => {
    if (!cart.length || items.length >= cart.length) return
    const missingSig = cart
      .filter((i) => !byId[String(i.id)])
      .map((i) => i.id)
      .sort()
      .join(',')
    if (!missingSig || reloadedSigRef.current === missingSig) return
    reloadedSigRef.current = missingSig
    router.reload({ only: ['products', 'paymentInfo'], preserveScroll: true, preserveState: true })
  }, [cart, items.length, byId])

  const staleVariantItems = items.filter((i) => i.variantInvalid)
  const stockIssueItems = items.filter((i) => i.stockInsufficient)
  const total = items.reduce((s, i) => s + i.lineTotal, 0)

  const [idempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `chk-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
  )

  const form = useForm({
    recipient_name: user?.name || '',
    phone: '',
    shipping_address: '',
    note: '',
    payment_method: availablePayments[0]?.key || 'transfer',
    items: [],
    idempotency_key: '',
  })

  useEffect(() => {
    if (!availablePayments.some((p) => p.key === form.data.payment_method)) {
      form.setData('payment_method', availablePayments[0]?.key || 'transfer')
    }
  }, [availablePayments])

  const submit = (e) => {
    e.preventDefault()
    if (!items.length || staleVariantItems.length > 0 || stockIssueItems.length > 0) {
      errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    form.transform((data) => ({
      ...data,
      idempotency_key: idempotencyKey,
      items: items.map((i) => ({
        product_id: i.id,
        size: i.size || null,
        variant: i.variant || null,
        qty: i.qty,
      })),
    }))
    form.post('/checkout', {
      preserveScroll: true,
      onSuccess: (page) => {
        // Hanya kosongkan keranjang jika pesanan benar-benar berhasil dibuat & dialihkan ke Detail Pesanan
        if (page?.component === 'Shop/OrderDetail') {
          clearCart()
          setCart([])
        }
      },
      onError: () => {
        window.requestAnimationFrame(() => {
          errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        })
      },
    })
  }

  if (!items.length) {
    return (
      <ShopLayout title={t('checkout_title')}>
        <div className="section">
          <SectionTitle>{t('checkout_title')}</SectionTitle>
          <div className="empty">
            <p>{t('cart_empty')}</p>
            <Link className="button" href="/katalog">{t('continue_shopping')}</Link>
          </div>
        </div>
      </ShopLayout>
    )
  }

  const errorList = Object.entries(form.errors)
  const isEn = lang === 'en'

  return (
    <ShopLayout title={t('checkout_title')}>
      <div className="section">
        <CheckoutSteps current={2} lang={lang} />
        <SectionTitle
          subtitle={
            isEn
              ? 'Complete your shipping address and choose a payment method. Our admin team will verify your order shortly.'
              : 'Lengkapi alamat dan pilih metode pembayaran. Admin kami akan mengonfirmasi dan menghubungi Anda setelah pesanan tercatat.'
          }
        >
          {t('checkout_title')}
        </SectionTitle>

        <div className="checkout-layout">
          <form className="form" onSubmit={submit}>
            <h2>{t('checkout_recipient')}</h2>

            {errorList.length > 0 && (
              <div ref={errorRef} className="error" role="alert">
                {errorList.map(([field, msg]) => (
                  <div key={field}>{msg}</div>
                ))}
              </div>
            )}

            {staleVariantItems.length > 0 && (
              <div ref={errorList.length ? undefined : errorRef} className="error" role="alert">
                {isEn
                  ? 'One or more motif variants in your cart were updated by the store. Please remove and re-select the motif before placing your order:'
                  : 'Sebagian varian motif di keranjang baru diperbarui oleh toko. Hapus lalu pilih ulang motifnya sebelum membuat pesanan:'}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                  {staleVariantItems.map((st) => (
                    <button
                      key={st.key}
                      type="button"
                      className="button ghost"
                      onClick={() => setCart(removeItem(st.key))}
                    >
                      {isEn ? `Remove ${st.nama}` : `Hapus ${st.nama}`} ({st.variant})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {stockIssueItems.length > 0 && (
              <div ref={errorList.length || staleVariantItems.length ? undefined : errorRef} className="error stock-checkout-alert" role="alert">
                <strong>
                  {isEn
                    ? 'Cannot place order: insufficient stock'
                    : 'Tidak dapat membuat pesanan: stok tidak mencukupi'}
                </strong>
                <ul className="stock-alert-list">
                  {stockIssueItems.map((st) => (
                    <li key={st.key}>
                      <span>
                        {st.nama}{st.variant ? ` (${st.variant})` : ''}:{' '}
                        {st.availableStock <= 0
                          ? (isEn ? 'out of stock.' : 'stok habis.')
                          : (isEn
                              ? `only ${st.availableStock} pcs left (you selected ${st.qty} pcs).`
                              : `tersisa ${st.availableStock} pcs (di keranjang ${st.qty} pcs).`)}
                      </span>
                      <div className="stock-alert-actions">
                        {st.availableStock > 0 ? (
                          <button
                            type="button"
                            className="button ghost"
                            onClick={() => setCart(setQty(st.key, st.availableStock))}
                          >
                            {isEn ? `Adjust to ${st.availableStock} pcs` : `Ubah ke ${st.availableStock} pcs`}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="button ghost"
                            onClick={() => setCart(removeItem(st.key))}
                          >
                            {isEn ? 'Remove item' : 'Hapus item'}
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <label>
              <span>{t('recipient_name')} <abbr className="req" title={isEn ? 'Required' : 'Wajib diisi'}>*</abbr></span>
              <input
                name="recipient_name"
                value={form.data.recipient_name}
                onChange={(e) => form.setData('recipient_name', e.target.value)}
                required
                autoComplete="name"
                aria-invalid={Boolean(form.errors.recipient_name)}
              />
            </label>
            <label>
              <span>{t('recipient_phone')} <abbr className="req" title={isEn ? 'Required' : 'Wajib diisi'}>*</abbr></span>
              <input
                name="phone"
                type="tel"
                value={form.data.phone}
                onChange={(e) => form.setData('phone', e.target.value)}
                placeholder="08xxxxxxxxxx"
                required
                autoComplete="tel"
                aria-invalid={Boolean(form.errors.phone)}
              />
              <span className="field-hint">
                {isEn
                  ? 'Batik Daffa admin will contact this number for shipping confirmation and tracking.'
                  : 'Admin Batik Daffa akan menghubungi nomor ini untuk konfirmasi pengiriman dan resi.'}
              </span>
            </label>
            <label>
              <span>{t('shipping_address')} <abbr className="req" title={isEn ? 'Required' : 'Wajib diisi'}>*</abbr></span>
              <textarea
                name="shipping_address"
                rows="3"
                value={form.data.shipping_address}
                onChange={(e) => form.setData('shipping_address', e.target.value)}
                placeholder={
                  isEn
                    ? 'Street, house number, district, city, postal code…'
                    : 'Jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota, kode pos…'
                }
                required
                autoComplete="street-address"
                aria-invalid={Boolean(form.errors.shipping_address)}
              />
            </label>
            <label>
              <span>{t('note')}</span>
              <textarea
                name="note"
                rows="2"
                value={form.data.note}
                onChange={(e) => form.setData('note', e.target.value)}
                placeholder={
                  isEn
                    ? 'Example: preferred courier JNE / J&T / Tiki, gift wrapping, etc.'
                    : 'Contoh: pilih ekspedisi JNE / J&T / Tiki, bungkus kado, dsb.'
                }
              />
            </label>

            <h3>{t('payment_method')}</h3>
            <div className="radio-group">
              {availablePayments.map((p) => (
                <label className={`radio-row${form.data.payment_method === p.key ? ' selected' : ''}`} key={p.key}>
                  <input
                    type="radio"
                    name="payment_method"
                    value={p.key}
                    checked={form.data.payment_method === p.key}
                    onChange={() => form.setData('payment_method', p.key)}
                  />
                  <span className="radio-body">
                    <strong>{t('pay_' + p.key)}</strong>
                    <small>{isEn ? p.en : p.id}</small>
                  </span>
                </label>
              ))}
            </div>

            <PaymentInstructions
              method={form.data.payment_method}
              paymentInfo={paymentInfo}
              amount={total}
              lang={lang}
            />

            <button
              className="button button-lg"
              type="submit"
              disabled={form.processing || stockIssueItems.length > 0 || staleVariantItems.length > 0}
              aria-busy={form.processing}
            >
              {form.processing
                ? (isEn ? 'Processing Order…' : 'Memproses Pesanan…')
                : stockIssueItems.length > 0
                ? (isEn ? 'Stock Insufficient' : 'Stok Tidak Mencukupi')
                : t('place_order')}
            </button>
          </form>

          <aside className="summary">
            <h2>{t('order_summary')}</h2>
            {items.map((i) => {
              const metaLabel = [i.variant, i.size].filter(Boolean).join(', ')
              return (
                <div key={i.key} className="summary-line-wrap">
                  <p>
                    <span>{i.nama}{metaLabel ? ` (${metaLabel})` : ''} ×{i.qty}</span>
                    <strong>{formatRupiah(i.lineTotal)}</strong>
                  </p>
                  {i.stockInsufficient && (
                    <span className="qty-note">
                      {i.availableStock <= 0
                        ? (isEn ? 'Out of stock' : 'Stok habis')
                        : (isEn ? `Only ${i.availableStock} pcs left` : `Stok tidak mencukupi (tersisa ${i.availableStock} pcs)`)}
                    </span>
                  )}
                </div>
              )
            })}
            <hr />
            <p className="total-row">
              <span>{t('cart_total')}</span>
              <strong>{formatRupiah(total)}</strong>
            </p>
            <small>{t('shipping_note')}</small>
            <Link className="text-link" href="/keranjang" style={{ marginTop: 4 }}>
              {isEn ? '← Edit Cart' : '← Ubah Keranjang'}
            </Link>
          </aside>
        </div>
      </div>
    </ShopLayout>
  )
}
