import { Link, router, useForm, usePage } from '@inertiajs/react'
import { useEffect, useState } from 'react'
import ShopLayout from '../../Layouts/ShopLayout.jsx'
import SectionTitle from '../../Components/SectionTitle.jsx'
import CheckoutSteps from '../../Components/CheckoutSteps.jsx'
import PaymentInstructions from '../../Components/PaymentInstructions.jsx'
import { formatRupiah } from '../../Lib/format.js'
import { makeT, readLang } from '../../Lib/i18n.js'
import { waLink } from '../../Lib/whatsapp.js'

const IconCheck = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 13 4.5 4.5L19 7" />
  </svg>
)

const IconUpload = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" x2="12" y1="3" y2="15" />
  </svg>
)

const IconStar = ({ filled }) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="1.65"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
)

const TIMELINE = ['baru', 'diproses', 'dikirim', 'selesai']
const RATING_LABELS = {
  id: {
    1: 'Sangat Kurang',
    2: 'Kurang',
    3: 'Cukup',
    4: 'Puas',
    5: 'Sangat Puas',
  },
  en: {
    1: 'Very Poor',
    2: 'Poor',
    3: 'Fair',
    4: 'Satisfied',
    5: 'Very Satisfied',
  },
}

export default function OrderDetail({ order, paymentInfo = null, requiresVerification = false }) {
  const { props } = usePage()
  const flashSuccess = props?.flash?.success
  const pageErrors = props?.errors || {}
  const storeWhatsapp = props?.storeWhatsapp || ''
  const [lang, setLang] = useState(() => readLang())
  const [completing, setCompleting] = useState(false)
  const [hoverStar, setHoverStar] = useState(0)
  const [proofPreview, setProofPreview] = useState(null)
  const [replacingProof, setReplacingProof] = useState(false)
  const t = makeT(lang)

  useEffect(() => {
    const onLang = () => setLang(readLang())
    window.addEventListener('lang:change', onLang)
    return () => window.removeEventListener('lang:change', onLang)
  }, [])

  useEffect(() => {
    return () => {
      if (proofPreview) URL.revokeObjectURL(proofPreview)
    }
  }, [proofPreview])

  const isEn = lang === 'en'
  const payStatus = order.payment_status || 'pending'
  const isCod = order.payment_method === 'cod'
  const needsProofUpload =
    !requiresVerification &&
    !isCod &&
    order.status === 'baru' &&
    (payStatus === 'pending' || payStatus === 'failed')
  const isProofSubmitted =
    !requiresVerification &&
    !isCod &&
    order.status === 'baru' &&
    payStatus === 'submitted'
  const isNewParam = new URLSearchParams(window.location.search).get('new') === '1'

  // Hanya tampilkan banner hijau konfirmasi setelah pembayaran ter-submit atau COD;
  // saat belum bayar (pending non-COD), tampilkan instruksi langkah bayar yang jelas.
  const showSuccessBanner = Boolean(flashSuccess) && (!needsProofUpload || !isNewParam)
  const statusIdx = TIMELINE.indexOf(order.status)

  // BUG FIX: Konsumen HANYA dapat konfirmasi pesanan diterima setelah statusnya 'dikirim' (bukan saat masih 'diproses')
  const canConfirmComplete = !requiresVerification && order.status === 'dikirim'
  const existingReview = order.reviews?.[0] || null

  const verifyForm = useForm({
    phone: '',
  })

  const proofForm = useForm({
    proof: null,
  })

  const reviewForm = useForm({
    rating: 5,
    comment: '',
  })

  const submitVerify = (e) => {
    e.preventDefault()
    verifyForm.post(`/pesanan/${order.order_code}/verifikasi`, {
      preserveScroll: true,
    })
  }

  const onProofFileChange = (e) => {
    const file = e.target.files?.[0] || null
    proofForm.setData('proof', file)
    if (proofPreview) URL.revokeObjectURL(proofPreview)
    setProofPreview(file ? URL.createObjectURL(file) : null)
  }

  const submitProof = (e) => {
    e.preventDefault()
    if (!proofForm.data.proof) return
    proofForm.post(`/pesanan/${order.order_code}/bukti-bayar`, {
      forceFormData: true,
      preserveScroll: true,
      onSuccess: () => {
        proofForm.reset('proof')
        if (proofPreview) URL.revokeObjectURL(proofPreview)
        setProofPreview(null)
        setReplacingProof(false)
      },
    })
  }

  const confirmCompleted = () => {
    setCompleting(true)
    router.post(
      `/pesanan/${order.order_code}/selesai`,
      {},
      {
        preserveScroll: true,
        onFinish: () => setCompleting(false),
      }
    )
  }

  const submitReview = (e) => {
    e.preventDefault()
    reviewForm.post(`/pesanan/${order.order_code}/ulasan`, {
      preserveScroll: true,
    })
  }

  const ratingLabels = RATING_LABELS[lang] || RATING_LABELS.id
  const helpMessage = isEn
    ? `Hello Batik Daffa, I need assistance regarding order *${order.order_code}* under the name ${order.recipient_name}.`
    : `Halo Batik Daffa, saya membutuhkan bantuan terkait pesanan *${order.order_code}* atas nama ${order.recipient_name}.`

  const orderStatusText =
    order.status === 'baru' && !isCod && payStatus === 'pending'
      ? isEn
        ? 'Awaiting payment'
        : 'Menunggu pembayaran'
      : t('status_' + order.status) || order.status

  const payStatusClass =
    payStatus === 'paid'
      ? 'status-dikirim'
      : payStatus === 'submitted'
      ? 'status-diproses'
      : payStatus === 'failed' || payStatus === 'cancelled' || payStatus === 'expired'
      ? 'status-batal'
      : 'status-baru'

  return (
    <ShopLayout title={order.order_code}>
      <div className="section">
        {isNewParam && <CheckoutSteps current={3} lang={lang} />}
        <SectionTitle
          subtitle={
            isEn
              ? 'Save this order code to monitor payment verification and delivery status anytime.'
              : 'Simpan kode pesanan ini untuk memantau status verifikasi pembayaran dan pengiriman kapan saja.'
          }
        >
          {order.order_code}
        </SectionTitle>

        {showSuccessBanner && (
          <div className="success-banner" role="status">
            <IconCheck />
            <span>{flashSuccess}</span>
          </div>
        )}

        {needsProofUpload && (
          <div className="pay-action-banner" role="status">
            <strong>{isEn ? 'Step 1 of 2: Complete Payment & Upload Receipt' : 'Langkah Pembayaran: Lakukan Pembayaran & Unggah Bukti'}</strong>
            <p>
              {isEn
                ? 'Your order has been saved, but it has not entered the admin confirmation queue yet. Please transfer according to the instructions below and upload your payment receipt photo.'
                : 'Pesanan Anda sudah dicatat, namun belum masuk ke antrean konfirmasi admin. Lakukan transfer/QRIS sesuai instruksi di bawah lalu unggah foto bukti pembayaran Anda.'}
            </p>
          </div>
        )}

        {pageErrors.status && (
          <p className="error" role="alert" style={{ marginBottom: 16 }}>
            {pageErrors.status}
          </p>
        )}

        {order.status !== 'batal' && (
          <ol className="order-timeline" aria-label={isEn ? 'Order progress' : 'Progres pesanan'}>
            {TIMELINE.map((st, idx) => {
              const reached = statusIdx >= idx
              const label =
                st === 'baru' && !isCod && payStatus === 'pending'
                  ? isEn
                    ? 'Awaiting payment'
                    : 'Menunggu bayar'
                  : t('status_' + st)
              return (
                <li key={st} className={`timeline-step${reached ? ' reached' : ''}${statusIdx === idx ? ' current' : ''}`}>
                  <span className="timeline-dot" aria-hidden="true" />
                  <span>{label}</span>
                </li>
              )
            })}
          </ol>
        )}

        <div className="order-detail-card">
          <div className="order-meta-grid">
            <p><strong>{t('date_label')}</strong><span>{new Date(order.created_at).toLocaleString(lang === 'id' ? 'id-ID' : 'en-GB')}</span></p>
            <p><strong>{t('status_label')}</strong><span><span className={`status status-${order.status}`}>{orderStatusText}</span></span></p>
            <p><strong>{t('recipient_label')}</strong><span>{order.recipient_name} ({order.phone})</span></p>
            <p>
              <strong>{t('payment_label')}</strong>
              <span className="order-pay-meta">
                <span>{t('pay_' + order.payment_method)}</span>
                <span className={`status ${payStatusClass}`} style={{ marginTop: 4 }}>
                  {t('pay_status_' + payStatus)}
                </span>
              </span>
            </p>
            {order.shipping_address && (
              <p className="full-row"><strong>{t('address_label')}</strong><span>{order.shipping_address}</span></p>
            )}
            {order.note && <p className="full-row"><strong>{t('note')}</strong><span>{order.note}</span></p>}
          </div>

          {requiresVerification && (
            <form className="order-confirm-card" onSubmit={submitVerify} style={{ marginBottom: 24, display: 'block' }}>
              <div style={{ marginBottom: 12 }}>
                <strong>{isEn ? 'Verify Recipient Phone Number' : 'Verifikasi Nomor Telepon Penerima'}</strong>
                <p className="muted-text">
                  {isEn
                    ? 'To protect customer privacy, enter the WhatsApp or phone number used during checkout to view full address, payment details, and order confirmation.'
                    : 'Untuk melindungi privasi alamat pelanggan, masukkan nomor WhatsApp/HP penerima yang digunakan saat checkout untuk melihat alamat lengkap, instruksi pembayaran, dan konfirmasi pesanan.'}
                </p>
              </div>
              {verifyForm.errors.phone && (
                <p className="error" role="alert" style={{ marginBottom: 10 }}>{verifyForm.errors.phone}</p>
              )}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="tel"
                  value={verifyForm.data.phone}
                  onChange={(e) => verifyForm.setData('phone', e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  required
                  aria-label={isEn ? 'Recipient phone number' : 'Nomor telepon penerima'}
                  style={{ flex: '1 1 220px' }}
                />
                <button type="submit" className="button" disabled={verifyForm.processing}>
                  {verifyForm.processing
                    ? (isEn ? 'Verifying…' : 'Memverifikasi…')
                    : (isEn ? 'Verify Order' : 'Verifikasi Pesanan')}
                </button>
              </div>
            </form>
          )}

          <h3>{t('label_items')}</h3>
          <ul className="order-items-list">
            {order.items.map((i) => {
              const meta = [i.variant, i.size].filter(Boolean).join(', ')
              return (
                <li key={i.id}>
                  <span>{i.product?.nama || 'Produk'}{meta ? ` (${meta})` : ''} × {i.qty}</span>
                  <strong>{formatRupiah(i.line_total)}</strong>
                </li>
              )
            })}
          </ul>

          {order.shipping_cost > 0 && (
            <p className="order-sub-line">
              <span>{t('shipping_label')}</span>
              <strong>{formatRupiah(order.shipping_cost)}</strong>
            </p>
          )}

          <p className="order-total-line">
            <span>{t('cart_total')}</span>
            <strong>{formatRupiah(order.grand_total)}</strong>
          </p>

          {/* Instruksi Pembayaran saat belum lunas */}
          {!requiresVerification && order.status === 'baru' && payStatus !== 'paid' && paymentInfo && (
            <div style={{ marginTop: 24 }}>
              <PaymentInstructions
                method={order.payment_method}
                paymentInfo={paymentInfo}
                amount={order.grand_total}
                lang={lang}
              />
            </div>
          )}

          {/* Gate Upload Bukti Pembayaran (Wajib sebelum masuk antrean konfirmasi admin) */}
          {(needsProofUpload || (isProofSubmitted && replacingProof)) && (
            <form className="proof-upload-card" onSubmit={submitProof}>
              <div className="proof-upload-head">
                <strong>
                  {isEn
                    ? replacingProof ? 'Upload New Payment Receipt' : 'Upload Payment Proof to Request Verification'
                    : replacingProof ? 'Unggah Ulang Bukti Pembayaran' : 'Unggah Bukti Pembayaran untuk Konfirmasi Admin'}
                </strong>
                <p className="muted-text">
                  {isEn
                    ? 'After completing your transfer or QRIS payment, upload a clear screenshot/photo of the receipt (JPG, PNG, or WebP, max 4 MB). The submit button activates once a photo is attached.'
                    : 'Setelah melakukan transfer atau pembayaran QRIS, unggah foto/screenshot bukti bayar yang jelas (JPG, PNG, atau WebP, maks. 4 MB). Tombol kirim aktif setelah foto dilampirkan.'}
                </p>
              </div>

              {proofForm.errors.proof && (
                <p className="error" role="alert">{proofForm.errors.proof}</p>
              )}

              <label className="proof-dropzone">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={onProofFileChange}
                  required
                />
                <span className="proof-dropzone-icon"><IconUpload /></span>
                <span className="proof-dropzone-text">
                  {proofForm.data.proof
                    ? proofForm.data.proof.name
                    : isEn
                    ? 'Choose transfer / QRIS receipt photo…'
                    : 'Pilih foto / screenshot bukti transfer atau QRIS…'}
                </span>
              </label>

              {proofPreview && (
                <div className="proof-preview-wrap">
                  <img src={proofPreview} alt={isEn ? 'Payment proof preview' : 'Pratinjau bukti pembayaran'} />
                </div>
              )}

              <div className="proof-upload-actions">
                <button
                  type="submit"
                  className="button button-lg"
                  disabled={!proofForm.data.proof || proofForm.processing}
                  aria-busy={proofForm.processing}
                >
                  {proofForm.processing
                    ? (isEn ? 'Uploading Proof…' : 'Mengunggah Bukti…')
                    : (isEn ? 'Submit Payment Proof' : 'Kirim Bukti Pembayaran')}
                </button>
                {replacingProof && (
                  <button
                    type="button"
                    className="button ghost"
                    onClick={() => {
                      setReplacingProof(false)
                      proofForm.reset('proof')
                      if (proofPreview) URL.revokeObjectURL(proofPreview)
                      setProofPreview(null)
                    }}
                  >
                    {t('cancel')}
                  </button>
                )}
              </div>
            </form>
          )}

          {/* Status Bukti Pembayaran Terkirim (Menunggu Verifikasi Admin) */}
          {isProofSubmitted && !replacingProof && (
            <div className="proof-submitted-card">
              <div className="proof-submitted-copy">
                <div className="proof-submitted-title">
                  <IconCheck />
                  <strong>
                    {isEn
                      ? 'Payment Proof Received, Awaiting Admin Verification'
                      : 'Bukti Pembayaran Terkirim, Menunggu Verifikasi Admin'}
                  </strong>
                </div>
                <p className="muted-text">
                  {isEn
                    ? 'Thank you! Our admin team has received your payment proof and will verify it shortly before preparing your order.'
                    : 'Terima kasih! Tim admin Batik Daffa telah menerima bukti pembayaran Anda dan akan segera memverifikasinya sebelum pesanan diproses.'}
                </p>
                {order.payment_submitted_at && (
                  <span className="proof-submitted-time">
                    {isEn ? 'Submitted:' : 'Dikirim pada:'}{' '}
                    {new Date(order.payment_submitted_at).toLocaleString(lang === 'id' ? 'id-ID' : 'en-GB')}
                  </span>
                )}
                <div style={{ marginTop: 12 }}>
                  <button
                    type="button"
                    className="text-link inline-btn"
                    onClick={() => setReplacingProof(true)}
                  >
                    {isEn ? 'Wrong photo? Replace payment proof' : 'Salah foto? Ganti bukti pembayaran'}
                  </button>
                </div>
              </div>
              {order.payment_proof_url && (
                <a
                  href={order.payment_proof_url}
                  target="_blank"
                  rel="noreferrer"
                  className="proof-thumb-link"
                >
                  <img
                    src={order.payment_proof_url}
                    alt={isEn ? 'Uploaded payment proof' : 'Bukti pembayaran terunggah'}
                  />
                </a>
              )}
            </div>
          )}

          {/* Info saat status masih Diproses (Belum Dikirim -> Belum bisa konfirmasi diterima) */}
          {!requiresVerification && order.status === 'diproses' && (
            <div className="order-info-card">
              <strong>
                {isEn ? 'Order Is Being Prepared' : 'Pesanan Sedang Diproses di Workshop'}
              </strong>
              <p className="muted-text">
                {isEn
                  ? 'Your payment has been confirmed and our team is carefully packing your batik order. The delivery confirmation button will appear once your parcel status changes to Shipped.'
                  : 'Pesanan Anda sedang diproses dan dikemas oleh tim Batik Daffa. Tombol konfirmasi penerimaan paket akan muncul setelah status pesanan berubah menjadi Dikirim.'}
              </p>
            </div>
          )}

          {/* Konfirmasi Pesanan Selesai HANYA saat status sudah Dikirim */}
          {canConfirmComplete && (
            <div className="order-confirm-card">
              <div>
                <strong>{isEn ? 'Have you received your Batik Daffa parcel?' : 'Sudah menerima paket Batik Daffa Anda?'}</strong>
                <p className="muted-text">
                  {isEn
                    ? 'Confirm order completion once your parcel arrives safely to leave a star rating and review.'
                    : 'Klik konfirmasi selesai setelah pesanan diterima dengan baik untuk memberikan bintang dan ulasan.'}
                </p>
              </div>
              <button
                type="button"
                className="button button-lg"
                onClick={confirmCompleted}
                disabled={completing}
                aria-busy={completing}
              >
                {completing
                  ? (isEn ? 'Processing…' : 'Memproses…')
                  : (isEn ? 'Confirm Order Received' : 'Konfirmasi Pesanan Diterima')}
              </button>
            </div>
          )}

          {/* Rating Bintang & Ulasan setelah Pesanan Selesai */}
          {order.status === 'selesai' && (
            <div className="review-box">
              {existingReview ? (
                <div className="review-saved">
                  <div className="review-saved-head">
                    <strong>{isEn ? 'Your Review' : 'Ulasan Anda'}</strong>
                    <div className="stars-static" aria-label={isEn ? `Rated ${existingReview.rating} out of 5 stars` : `Rating ${existingReview.rating} dari 5 bintang`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span key={n} className={n <= existingReview.rating ? 'star-on' : 'star-off'}>
                          <IconStar filled={n <= existingReview.rating} />
                        </span>
                      ))}
                      <span className="review-rating-text">
                        {existingReview.rating}/5 · {ratingLabels[existingReview.rating]}
                      </span>
                    </div>
                  </div>
                  {existingReview.comment && (
                    <p className="review-comment-text">“{existingReview.comment}”</p>
                  )}
                </div>
              ) : (
                <form className="review-form" onSubmit={submitReview}>
                  <div>
                    <h3>{isEn ? 'Leave a Star Rating & Review' : 'Beri Bintang dan Ulasan'}</h3>
                    <p className="muted-text">
                      {isEn
                        ? 'Share your experience with the fabric quality, motifs, and Batik Daffa service.'
                        : 'Bagikan pengalaman Anda mengenai kualitas kain, motif, dan layanan Batik Daffa.'}
                    </p>
                  </div>

                  {reviewForm.errors.rating && (
                    <p className="error" role="alert">{reviewForm.errors.rating}</p>
                  )}

                  <div className="star-picker-row">
                    <div className="star-picker" role="radiogroup" aria-label={isEn ? 'Choose a star rating from 1 to 5' : 'Pilih rating bintang 1 sampai 5'}>
                      {[1, 2, 3, 4, 5].map((n) => {
                        const active = n <= (hoverStar || reviewForm.data.rating)
                        return (
                          <button
                            key={n}
                            type="button"
                            role="radio"
                            aria-checked={reviewForm.data.rating === n}
                            aria-label={`${n} ${isEn ? 'stars' : 'bintang'} (${ratingLabels[n]})`}
                            className={`star-btn${active ? ' active' : ''}`}
                            onMouseEnter={() => setHoverStar(n)}
                            onMouseLeave={() => setHoverStar(0)}
                            onClick={() => reviewForm.setData('rating', n)}
                          >
                            <IconStar filled={active} />
                          </button>
                        )
                      })}
                    </div>
                    <span className="review-rating-text">
                      {reviewForm.data.rating}/5 · {ratingLabels[reviewForm.data.rating]}
                    </span>
                  </div>

                  <label className="review-textarea-label">
                    <span>{isEn ? 'Review (optional)' : 'Ulasan (opsional)'}</span>
                    <textarea
                      rows="3"
                      value={reviewForm.data.comment}
                      onChange={(e) => reviewForm.setData('comment', e.target.value)}
                      placeholder={
                        isEn
                          ? 'Tell us about the fabric quality, batik motif, tailoring, or delivery…'
                          : 'Ceritakan kualitas bahan, motif batik, jahitan, atau pengiriman…'
                      }
                      maxLength={1000}
                    />
                  </label>

                  <div>
                    <button
                      type="submit"
                      className="button button-lg"
                      disabled={reviewForm.processing}
                      aria-busy={reviewForm.processing}
                    >
                      {reviewForm.processing
                        ? (isEn ? 'Submitting…' : 'Mengirim…')
                        : (isEn ? 'Submit Rating & Review' : 'Kirim Bintang dan Ulasan')}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          <div className="order-actions">
            <Link className="button ghost button-lg" href="/pesanan">{t('orders_title')}</Link>
            <Link className="button ghost button-lg" href="/katalog">{t('continue_shopping')}</Link>
          </div>

          <div className="order-help-box">
            <div>
              <strong>{isEn ? 'Need help with this order?' : 'Butuh bantuan terkait pesanan ini?'}</strong>
              <p className="muted-text">
                {isEn
                  ? 'Upload your payment proof directly on this page so our admin team can verify it promptly. Contact us via WhatsApp if you encounter any issues.'
                  : 'Unggah bukti pembayaran langsung di halaman ini agar segera diverifikasi admin. Jika ada kendala atau pertanyaan, silakan hubungi kami via WhatsApp.'}
              </p>
            </div>
            <a className="button ghost" href={waLink(helpMessage, storeWhatsapp)} target="_blank" rel="noreferrer">
              {t('need_help_wa')}
            </a>
          </div>
        </div>
      </div>
    </ShopLayout>
  )
}
