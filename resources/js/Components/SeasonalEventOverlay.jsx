import { useEffect, useState } from 'react'
import { Link } from '@inertiajs/react'

const PRESET_THEMES = {
  ramadan: { barBg: '#1F362C', accent: '#C9B17C', particle: '#8B7D5B' },
  idul_fitri: { barBg: '#233A2E', accent: '#C6B484', particle: '#7C8A74' },
  natal: { barBg: '#1D2D25', accent: '#D4CFC5', particle: '#9EA8A4' },
  tahun_baru: { barBg: '#171717', accent: '#D6C79C', particle: '#8E846C' },
  imlek: { barBg: '#6B1F23', accent: '#E2C68F', particle: '#A64246' },
  kemerdekaan: { barBg: '#7A1F23', accent: '#F2F2F0', particle: '#A9383C' },
  hari_batik: { barBg: '#1F2430', accent: '#D4C3A3', particle: '#6E7482' },
  pameran: { barBg: '#171717', accent: '#D8D4CC', particle: '#7A7874' },
}

// Deterministic lightweight particle tracks (half desktop-only for crisp 60fps mobile)
const PARTICLE_SLOTS = [
  { left: '5%', size: 15, dur: 16, delay: -2, drift: 18, shape: 0, mobile: true },
  { left: '14%', size: 11, dur: 19, delay: -9, drift: -16, shape: 1, mobile: false },
  { left: '24%', size: 14, dur: 15, delay: -5, drift: 22, shape: 0, mobile: true },
  { left: '36%', size: 10, dur: 21, delay: -12, drift: -14, shape: 1, mobile: false },
  { left: '49%', size: 12, dur: 18, delay: -7, drift: 15, shape: 1, mobile: false },
  { left: '63%', size: 14, dur: 17, delay: -3, drift: -20, shape: 0, mobile: true },
  { left: '75%', size: 11, dur: 20, delay: -14, drift: 16, shape: 1, mobile: false },
  { left: '84%', size: 16, dur: 15, delay: -6, drift: -18, shape: 0, mobile: true },
  { left: '92%', size: 12, dur: 18, delay: -11, drift: 14, shape: 1, mobile: true },
  { left: '97%', size: 10, dur: 22, delay: -4, drift: -12, shape: 0, mobile: false },
  // Extra slots only active when intensity === 'medium'
  { left: '10%', size: 13, dur: 14, delay: -8, drift: 20, shape: 1, mobile: false, extra: true },
  { left: '30%', size: 12, dur: 16, delay: -1, drift: -16, shape: 0, mobile: false, extra: true },
  { left: '56%', size: 13, dur: 19, delay: -13, drift: 18, shape: 0, mobile: true, extra: true },
  { left: '70%', size: 10, dur: 15, delay: -10, drift: -15, shape: 1, mobile: false, extra: true },
  { left: '88%', size: 14, dur: 17, delay: -3, drift: 12, shape: 0, mobile: false, extra: true },
]

function EventGlyph({ preset, variant = 0, size = 16 }) {
  if (preset === 'ramadan') {
    return variant === 0 ? (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" />
      </svg>
    ) : (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M12 3 14.3 9.7 21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3Z" />
      </svg>
    )
  }

  if (preset === 'idul_fitri') {
    return variant === 0 ? (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3 20 12 12 21 4 12Z" />
        <path d="M8 8 16 16M16 8 8 16" opacity="0.6" />
      </svg>
    ) : (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M12 3 14.3 9.7 21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3Z" />
      </svg>
    )
  }

  if (preset === 'natal') {
    return variant === 0 ? (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1" />
        <circle cx="12" cy="12" r="2.2" />
      </svg>
    ) : (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
      </svg>
    )
  }

  if (preset === 'imlek') {
    return variant === 0 ? (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d="M12 2v3M9 5h6M9 17h6M12 17v5" />
        <ellipse cx="12" cy="11" rx="6" ry="6" />
        <path d="M12 5c2.2 2 2.2 10 0 12M12 5c-2.2 2-2.2 10 0 12" opacity="0.6" />
      </svg>
    ) : (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <circle cx="12" cy="7" r="2.2" />
        <circle cx="17" cy="11" r="2.2" />
        <circle cx="15" cy="16.5" r="2.2" />
        <circle cx="9" cy="16.5" r="2.2" />
        <circle cx="7" cy="11" r="2.2" />
      </svg>
    )
  }

  if (preset === 'kemerdekaan') {
    return variant === 0 ? (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
        <polygon points="12 3 14.6 8.8 21 9.5 16.2 13.7 17.6 20 12 16.7 6.4 20 7.8 13.7 3 9.5 9.4 8.8 12 3" />
      </svg>
    ) : (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <path d="M4 9c3.5-2.5 6.5-2.5 8 0s4.5 2.5 8 0M4 15c3.5-2.5 6.5-2.5 8 0s4.5 2.5 8 0" />
      </svg>
    )
  }

  if (preset === 'hari_batik') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d="M3 14c0-4 4.2-4 4.2 0 0-5.4 6.8-5.4 6.8 0 0-5.4 6.8-5.4 6.8 0 0-4 4.2-4 4.2 0" />
        <path d="M6.5 11.5c1.5-3 5-3 7.5 0 2.5-3 6-3 7.5 0" opacity="0.55" />
      </svg>
    )
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M12 2.5 14.2 9.8 21.5 12l-7.3 2.2L12 21.5l-2.2-7.3L2.5 12l7.3-2.2Z" />
    </svg>
  )
}

const IconCloseSm = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
)

function readDismissed(storageKey) {
  try {
    return sessionStorage.getItem(storageKey) === '1'
  } catch {
    return false
  }
}

function writeDismissed(storageKey) {
  try {
    sessionStorage.setItem(storageKey, '1')
  } catch {
    /* ignore */
  }
}

function isExternalUrl(url) {
  return /^https?:\/\//i.test(String(url || ''))
}

export function SeasonalEventRibbon({ event, lang = 'id' }) {
  const signature = event ? `${event.preset}:${event.title_id}` : ''
  const dismissKey = `bd_event_ribbon_${signature}`
  const [dismissed, setDismissed] = useState(() => (signature ? readDismissed(dismissKey) : false))

  useEffect(() => {
    setDismissed(signature ? readDismissed(dismissKey) : false)
  }, [dismissKey, signature])

  if (!event?.enabled || !event?.ribbon || dismissed) return null

  const theme = PRESET_THEMES[event.preset] || PRESET_THEMES.pameran
  const isEn = lang === 'en'
  const label = isEn ? event.label_en : event.label_id
  const title = isEn ? event.title_en : event.title_id
  const cta = isEn ? event.cta_en : event.cta_id
  const href = event.cta_url || '/katalog'

  const close = () => {
    writeDismissed(dismissKey)
    setDismissed(true)
  }

  return (
    <div
      className="event-ribbon"
      role="region"
      aria-label={label}
      style={{ '--event-bar-bg': theme.barBg, '--event-accent': theme.accent }}
    >
      <div className="container event-ribbon-inner">
        <div className="event-ribbon-copy">
          <span className="event-ribbon-icon">
            <EventGlyph preset={event.preset} variant={0} size={14} />
          </span>
          <span className="event-ribbon-label">{label}</span>
          <span className="event-ribbon-sep" aria-hidden="true">·</span>
          <span className="event-ribbon-title">{title}</span>
          {cta && (
            isExternalUrl(href) ? (
              <a className="event-ribbon-cta" href={href} target="_blank" rel="noreferrer">
                {cta}
              </a>
            ) : (
              <Link className="event-ribbon-cta" href={href}>
                {cta}
              </Link>
            )
          )}
        </div>
        <button
          type="button"
          className="event-ribbon-close"
          onClick={close}
          aria-label={isEn ? 'Dismiss event notice' : 'Tutup pengumuman event'}
        >
          <IconCloseSm />
        </button>
      </div>
    </div>
  )
}

export function SeasonalEventAtmosphere({ event, lang = 'id' }) {
  const signature = event ? `${event.preset}:${event.title_id}` : ''
  const modalKey = `bd_event_modal_${signature}`
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    if (!event?.enabled || !event?.modal || !signature) {
      setModalOpen(false)
      return
    }
    if (readDismissed(modalKey)) return
    const timer = window.setTimeout(() => setModalOpen(true), 520)
    return () => window.clearTimeout(timer)
  }, [event?.enabled, event?.modal, modalKey, signature])

  useEffect(() => {
    if (!modalOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        writeDismissed(modalKey)
        setModalOpen(false)
      }
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [modalOpen, modalKey])

  if (!event?.enabled) return null

  const theme = PRESET_THEMES[event.preset] || PRESET_THEMES.pameran
  const isEn = lang === 'en'
  const label = isEn ? event.label_en : event.label_id
  const title = isEn ? event.title_en : event.title_id
  const desc = isEn ? event.desc_en : event.desc_id
  const cta = isEn ? event.cta_en : event.cta_id
  const href = event.cta_url || '/katalog'

  const particles = event.intensity === 'medium'
    ? PARTICLE_SLOTS
    : PARTICLE_SLOTS.filter((p) => !p.extra)

  const closeModal = () => {
    writeDismissed(modalKey)
    setModalOpen(false)
  }

  return (
    <>
      {event.particles && (
        <div
          className={`event-particles event-intensity-${event.intensity || 'subtle'}`}
          style={{ '--event-particle': theme.particle }}
          aria-hidden="true"
        >
          {particles.map((p, idx) => (
            <span
              key={`${event.preset}-${idx}`}
              className={`event-particle${p.mobile ? '' : ' event-p-desktop-only'}`}
              style={{
                left: p.left,
                '--p-dur': `${p.dur}s`,
                '--p-delay': `${p.delay}s`,
                '--p-drift': `${p.drift}px`,
              }}
            >
              <EventGlyph preset={event.preset} variant={p.shape} size={p.size} />
            </span>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop event-modal-backdrop" onClick={closeModal} role="presentation">
          <div
            className="event-modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="seasonal-event-title"
            style={{ '--event-bar-bg': theme.barBg, '--event-accent': theme.accent }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="event-modal-accent-bar" aria-hidden="true" />
            <button
              type="button"
              className="event-modal-close"
              onClick={closeModal}
              aria-label={isEn ? 'Close greeting' : 'Tutup sambutan'}
            >
              <IconCloseSm />
            </button>

            <div className="event-modal-crest" aria-hidden="true">
              <EventGlyph preset={event.preset} variant={0} size={26} />
            </div>

            <span className="editorial-kicker">{label}</span>
            <h2 id="seasonal-event-title">{title}</h2>
            <p className="event-modal-desc">{desc}</p>

            <div className="event-modal-actions">
              {isExternalUrl(href) ? (
                <a className="button button-lg" href={href} target="_blank" rel="noreferrer" onClick={closeModal}>
                  {cta}
                </a>
              ) : (
                <Link className="button button-lg" href={href} onClick={closeModal}>
                  {cta}
                </Link>
              )}
              <button type="button" className="button ghost" onClick={closeModal}>
                {isEn ? 'Continue Browsing' : 'Lanjut Melihat Web'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
