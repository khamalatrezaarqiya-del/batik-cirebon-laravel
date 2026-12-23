import { useEffect, useRef, useState } from 'react'
import { Link } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'

const TOAST_MS = 4000

const IconCheck = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path className="check-draw" d="m5 13 4 4L19 7" />
  </svg>
)

const IconClose = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
)

export default function Toast({ onOpenCart }) {
  const [toast, setToast] = useState(null)
  const timer = useRef(null)
  const seq = useRef(0)

  useEffect(() => {
    const onToast = (e) => {
      seq.current += 1
      setToast({ ...e.detail, _id: seq.current })
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setToast(null), TOAST_MS)
    }
    window.addEventListener('shop:toast', onToast)
    return () => {
      window.removeEventListener('shop:toast', onToast)
      clearTimeout(timer.current)
    }
  }, [])

  return (
    <div className="toast-wrap" role="status" aria-live="polite" aria-atomic="true">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            className="toast-card"
            key={toast._id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
          >
            <span className="toast-ico"><IconCheck /></span>
            <span className="toast-msg">{toast.message}</span>
            {toast.action && (
              toast.action.openDrawer && onOpenCart ? (
                <button
                  type="button"
                  className="toast-action"
                  onClick={() => {
                    setToast(null)
                    onOpenCart()
                  }}
                >
                  {toast.action.label}
                </button>
              ) : (
                <Link className="toast-action" href={toast.action.href} onClick={() => setToast(null)}>
                  {toast.action.label}
                </Link>
              )
            )}
            <button type="button" className="toast-close" onClick={() => setToast(null)} aria-label="Tutup notifikasi">
              <IconClose />
            </button>
            <span className="toast-progress" style={{ animationDuration: `${TOAST_MS}ms` }} aria-hidden="true" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
