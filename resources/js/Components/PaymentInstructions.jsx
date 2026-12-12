import { useState } from 'react'
import { formatRupiah } from '../Lib/format.js'

const IconCopy = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
)

const IconCheck = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 13 4 4L19 7" />
  </svg>
)

export default function PaymentInstructions({ method, paymentInfo, amount = 0, lang = 'id' }) {
  const [copied, setCopied] = useState(false)
  const isEn = lang === 'en'

  if (!paymentInfo) return null

  const copyAccount = async (raw) => {
    const clean = String(raw || '').replace(/\s+/g, '')
    try {
      await navigator.clipboard.writeText(clean)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked */
    }
  }

  if (method === 'transfer' || method === 'dp50') {
    const bank = paymentInfo.bank || {}
    const isDp = method === 'dp50'
    const dpAmount = Math.ceil(amount / 2)
    const rawNote = isDp ? (paymentInfo.dp50?.note || bank.note) : bank.note
    const noteText = isEn
      ? isDp
        ? 'For large, uniform, or custom orders. Transfer the 50% deposit upfront; remaining balance is settled prior to shipping.'
        : 'Transfer via mobile banking matching your order total. Our admin team will verify your transfer and reach out with shipping details.'
      : rawNote

    return (
      <div className="pay-detail-card" role="region" aria-label={isEn ? (isDp ? '50% Down Payment Details' : 'Bank Transfer Details') : (isDp ? 'Detail Pembayaran DP 50%' : 'Detail Transfer Bank')}>
        <div className="pay-detail-head">
          <span className="pay-detail-badge">
            {isEn
              ? isDp ? '50% Deposit · Bank Transfer' : 'Bank Transfer'
              : isDp ? 'DP 50% · Transfer Bank' : 'Transfer Bank'}
          </span>
          <strong>{bank.name}</strong>
        </div>

        <div className="pay-account-box">
          <div>
            <span className="pay-field-label">{isEn ? 'Account Number' : 'Nomor Rekening'}</span>
            <strong className="pay-account-number">{bank.account}</strong>
            <span className="pay-field-sub">{isEn ? 'Account Holder:' : 'a.n.'} {bank.holder}</span>
          </div>
          <button
            type="button"
            className={`button ghost pay-copy-btn${copied ? ' copied' : ''}`}
            onClick={() => copyAccount(bank.account)}
          >
            {copied ? <IconCheck /> : <IconCopy />}
            <span>{copied ? (isEn ? 'Copied' : 'Tersalin') : (isEn ? 'Copy' : 'Salin')}</span>
          </button>
        </div>

        {amount > 0 && (
          isDp ? (
            <>
              <div className="pay-amount-row">
                <span>{isEn ? 'Order Total' : 'Total Pesanan'}</span>
                <strong>{formatRupiah(amount)}</strong>
              </div>
              <div className="pay-amount-row">
                <span>{isEn ? '50% Deposit Amount (Upfront)' : 'Nominal DP 50% (Bayar Awal)'}</span>
                <strong>{formatRupiah(dpAmount)}</strong>
              </div>
            </>
          ) : (
            <div className="pay-amount-row">
              <span>{isEn ? 'Amount Due' : 'Nominal Pembayaran'}</span>
              <strong>{formatRupiah(amount)}</strong>
            </div>
          )
        )}

        {noteText && <p className="pay-detail-note">{noteText}</p>}
      </div>
    )
  }

  if (method === 'ewallet') {
    const qris = paymentInfo.qris || {}
    return (
      <div className="pay-detail-card" role="region" aria-label={isEn ? 'QRIS Payment Details' : 'Detail Pembayaran QRIS'}>
        <div className="pay-detail-head">
          <span className="pay-detail-badge">QRIS / E-Wallet</span>
          <strong>{qris.merchant}</strong>
        </div>

        <div className="pay-qris-layout">
          <div className="pay-qris-frame">
            <img src={qris.image || '/images/qris-default.svg'} alt={`QRIS ${qris.merchant || 'Batik Daffa'}`} />
          </div>
          <div className="pay-qris-meta">
            {amount > 0 && (
              <div className="pay-amount-row">
                <span>{isEn ? 'Amount Due' : 'Nominal Pembayaran'}</span>
                <strong>{formatRupiah(amount)}</strong>
              </div>
            )}
            <p className="pay-detail-note">
              {isEn ? 'Scan QRIS via GoPay, OVO, DANA, ShopeePay, or mobile banking.' : qris.info}
            </p>
            <p className="pay-detail-note">
              {isEn
                ? 'Once paid, your order will be verified directly by the Batik Daffa admin team.'
                : 'Setelah pembayaran berhasil, pesanan Anda akan diverifikasi langsung oleh admin Batik Daffa.'}
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (method === 'cod') {
    const cod = paymentInfo.cod || {}
    return (
      <div className="pay-detail-card" role="region" aria-label={isEn ? 'COD Details' : 'Detail COD'}>
        <div className="pay-detail-head">
          <span className="pay-detail-badge">{isEn ? 'Cash on Delivery (COD)' : 'COD (Bayar di Tempat)'}</span>
        </div>
        {amount > 0 && (
          <div className="pay-amount-row">
            <span>{isEn ? 'Estimated Cash Due on Delivery' : 'Estimasi Pembayaran di Tempat'}</span>
            <strong>{formatRupiah(amount)}</strong>
          </div>
        )}
        <p className="pay-detail-note">
          {isEn
            ? 'Pay cash directly to the courier upon delivery. Our admin team will confirm with you before dispatch.'
            : cod.note}
        </p>
      </div>
    )
  }

  return null
}
