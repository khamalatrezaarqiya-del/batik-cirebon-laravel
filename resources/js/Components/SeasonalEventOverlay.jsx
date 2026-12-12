import { useEffect, useState } from 'react'
import { Link } from '@inertiajs/react'

const PRESET_THEMES = {
  natal: {
    barBg: 'linear-gradient(90deg, #0B3B5E 0%, #14532D 100%)',
    solidBg: '#0E444D',
    btnBg: '#0E444D',
    btnHover: '#14532D',
    accent: '#7DD3FC',
    badgeBg: '#E0F2FE',
    badgeColor: '#0369A1',
    colors: ['#0284C7', '#15803D', '#DC2626', '#38BDF8', '#D97706'],
  },
  ramadan: {
    barBg: 'linear-gradient(90deg, #064E3B 0%, #0F5132 100%)',
    solidBg: '#065F46',
    btnBg: '#065F46',
    btnHover: '#047857',
    accent: '#FCD34D',
    badgeBg: '#FEF3C7',
    badgeColor: '#B45309',
    colors: ['#D97706', '#059669', '#F59E0B', '#0F766E', '#B45309'],
  },
  idul_fitri: {
    barBg: 'linear-gradient(90deg, #14532D 0%, #166534 100%)',
    solidBg: '#15803D',
    btnBg: '#15803D',
    btnHover: '#166534',
    accent: '#FDE047',
    badgeBg: '#DCFCE7',
    badgeColor: '#166534',
    colors: ['#15803D', '#D97706', '#16A34A', '#F59E0B', '#047857'],
  },
  tahun_baru: {
    barBg: 'linear-gradient(90deg, #1E1B4B 0%, #312E81 100%)',
    solidBg: '#312E81',
    btnBg: '#1E1B4B',
    btnHover: '#312E81',
    accent: '#FCD34D',
    badgeBg: '#EEF2FF',
    badgeColor: '#3730A3',
    colors: ['#D97706', '#2563EB', '#E11D48', '#F59E0B', '#0284C7'],
  },
  imlek: {
    barBg: 'linear-gradient(90deg, #991B1B 0%, #B91C1C 100%)',
    solidBg: '#B91C1C',
    btnBg: '#B91C1C',
    btnHover: '#991B1B',
    accent: '#FDE047',
    badgeBg: '#FEE2E2',
    badgeColor: '#B91C1C',
    colors: ['#DC2626', '#D97706', '#EC4899', '#B91C1C', '#F59E0B'],
  },
  kemerdekaan: {
    barBg: 'linear-gradient(90deg, #991B1B 0%, #DC2626 100%)',
    solidBg: '#B91C1C',
    btnBg: '#B91C1C',
    btnHover: '#991B1B',
    accent: '#FDE68A',
    badgeBg: '#FEE2E2',
    badgeColor: '#B91C1C',
    colors: ['#DC2626', '#D97706', '#B91C1C', '#E11D48', '#991B1B'],
  },
  hari_batik: {
    barBg: 'linear-gradient(90deg, #1E3A8A 0%, #78350F 100%)',
    solidBg: '#1E3A8A',
    btnBg: '#1E3A8A',
    btnHover: '#1E40AF',
    accent: '#FCD34D',
    badgeBg: '#EFF6FF',
    badgeColor: '#1E40AF',
    colors: ['#1D4ED8', '#B45309', '#D97706', '#1E40AF', '#92400E'],
  },
  pameran: {
    barBg: 'linear-gradient(90deg, #1E293B 0%, #334155 100%)',
    solidBg: '#1E293B',
    btnBg: '#1E293B',
    btnHover: '#0F172A',
    accent: '#FBBF24',
    badgeBg: '#FEF3C7',
    badgeColor: '#B45309',
    colors: ['#D97706', '#EA580C', '#0284C7', '#F59E0B', '#334155'],
  },
}

// 14 normal slots + 6 extra festive slots for 'medium' (meriah) mode; 10 mobile-friendly slots
const PARTICLE_SLOTS = [
  { left: '3%', size: 22, dur: 14, delay: -1, drift: 22, shape: 0, colorIdx: 0, mobile: true },
  { left: '9%', size: 19, dur: 17, delay: -8, drift: -18, shape: 1, colorIdx: 1, mobile: true },
  { left: '16%', size: 17, dur: 15, delay: -4, drift: 24, shape: 2, colorIdx: 2, mobile: false },
  { left: '23%', size: 21, dur: 18, delay: -11, drift: -20, shape: 0, colorIdx: 3, mobile: true },
  { left: '31%', size: 16, dur: 16, delay: -6, drift: 18, shape: 1, colorIdx: 4, mobile: false },
  { left: '39%', size: 18, dur: 19, delay: -13, drift: -16, shape: 2, colorIdx: 0, mobile: true },
  { left: '47%', size: 20, dur: 15, delay: -3, drift: 20, shape: 0, colorIdx: 1, mobile: false },
  { left: '55%', size: 17, dur: 17, delay: -9, drift: -22, shape: 1, colorIdx: 2, mobile: true },
  { left: '63%', size: 22, dur: 14, delay: -5, drift: 18, shape: 0, colorIdx: 3, mobile: true },
  { left: '71%', size: 16, dur: 18, delay: -12, drift: -18, shape: 2, colorIdx: 4, mobile: false },
  { left: '78%', size: 20, dur: 15, delay: -2, drift: 20, shape: 1, colorIdx: 0, mobile: true },
  { left: '85%', size: 23, dur: 16, delay: -7, drift: -24, shape: 0, colorIdx: 1, mobile: true },
  { left: '91%', size: 18, dur: 18, delay: -10, drift: 16, shape: 2, colorIdx: 2, mobile: true },
  { left: '96%', size: 16, dur: 15, delay: -4, drift: -14, shape: 0, colorIdx: 3, mobile: true },
  // Extra festive particles when intensity === 'medium'
  { left: '6%', size: 18, dur: 13, delay: -6, drift: 18, shape: 2, colorIdx: 4, mobile: false, extra: true },
  { left: '19%', size: 20, dur: 15, delay: -1, drift: -20, shape: 1, colorIdx: 0, mobile: false, extra: true },
  { left: '43%', size: 17, dur: 14, delay: -8, drift: 22, shape: 0, colorIdx: 2, mobile: false, extra: true },
  { left: '59%', size: 21, dur: 16, delay: -12, drift: -18, shape: 2, colorIdx: 3, mobile: false, extra: true },
  { left: '74%', size: 19, dur: 13, delay: -3, drift: 16, shape: 0, colorIdx: 1, mobile: false, extra: true },
  { left: '88%', size: 20, dur: 14, delay: -10, drift: -20, shape: 1, colorIdx: 4, mobile: false, extra: true },
]

function FestiveParticleSvg({ preset, variant = 0, size = 20 }) {
  if (preset === 'natal') {
    if (variant === 0) {
      // Detailed Ice-Blue Snowflake
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
          <path d="M14 2v24M3.6 8l20.8 12M24.4 8 3.6 20" />
          <path d="M11 4.5 14 7.5l3-3M11 23.5l3-3 3 3M5.5 11.5l3.8-.5-1.2-3.6M22.5 16.5l-3.8.5 1.2 3.6M22.5 11.5l-3.8-.5 1.2-3.6M5.5 16.5l3.8.5-1.2 3.6" />
          <circle cx="14" cy="14" r="2.2" fill="currentColor" />
        </svg>
      )
    }
    if (variant === 1) {
      // Mini Christmas Tree with Golden Star & Ornaments
      return (
        <svg width={size + 2} height={size + 2} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <polygon points="14,1.8 15.1,4.3 17.8,4.6 15.8,6.3 16.4,9 14,7.6 11.6,9 12.2,6.3 10.2,4.6 12.9,4.3" fill="#F59E0B" />
          <polygon points="14,6.8 8.2,14 19.8,14" fill="#15803D" />
          <polygon points="14,11.2 6.2,19.4 21.8,19.4" fill="#166534" />
          <polygon points="14,15.6 4.6,23.4 23.4,23.4" fill="#14532D" />
          <rect x="12.2" y="23.4" width="3.6" height="3.2" rx="0.6" fill="#78350F" />
          <circle cx="12.5" cy="13.4" r="1.2" fill="#DC2626" />
          <circle cx="16.4" cy="17.2" r="1.2" fill="#38BDF8" />
          <circle cx="11.2" cy="20.8" r="1.2" fill="#FBBF24" />
          <circle cx="16.8" cy="21.4" r="1.2" fill="#DC2626" />
        </svg>
      )
    }
    // Festive Christmas Bauble / Ice Frost Star
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M10 3h4v2.5h-4z" fill="#D97706" />
        <circle cx="12" cy="13.5" r="7.2" fill="currentColor" opacity="0.92" />
        <path d="M6.2 13.5h11.6" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="2 2" />
        <circle cx="9.6" cy="10.4" r="1.4" fill="#FFFFFF" opacity="0.55" />
      </svg>
    )
  }

  if (preset === 'ramadan') {
    if (variant === 0) {
      // Glowing Golden Crescent Moon
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.2 14.8A8.2 8.2 0 0 1 9.2 3.8a8.4 8.4 0 1 0 11 11Z" />
        </svg>
      )
    }
    if (variant === 1) {
      // Ramadan Hanging Lantern (Fanoos)
      return (
        <svg width={size} height={size + 2} viewBox="0 0 24 28" fill="none" aria-hidden="true">
          <path d="M12 1v4" stroke="#B45309" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M8.5 8.5Q12 4.5 15.5 8.5Z" fill="#B45309" />
          <path d="M7.5 8.5h9l-1.5 11.5h-6L7.5 8.5Z" fill="#059669" stroke="#D97706" strokeWidth="1.4" />
          <ellipse cx="12" cy="14" rx="2.1" ry="3.2" fill="#FDE047" />
          <path d="M8 20h8l-1.5 2.5h-5L8 20Z" fill="#B45309" />
        </svg>
      )
    }
    // 8-Point Islamic Star
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2 14.8 9.2 22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8Z" />
      </svg>
    )
  }

  if (preset === 'idul_fitri') {
    if (variant === 0) {
      // Woven Green & Gold Ketupat
      return (
        <svg width={size + 2} height={size + 2} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M14 2v3" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
          <polygon points="14,5 23,14 14,23 5,14" fill="#15803D" stroke="#FBBF24" strokeWidth="1.5" />
          <path d="M9.5 9.5 18.5 18.5M18.5 9.5 9.5 18.5" stroke="#86EFAC" strokeWidth="1.4" />
          <path d="M12 23 9.5 27M16 23l2.5 4" stroke="#15803D" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
    }
    if (variant === 1) {
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.2 14.8A8.2 8.2 0 0 1 9.2 3.8a8.4 8.4 0 1 0 11 11Z" />
        </svg>
      )
    }
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2 14.6 9.4 22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z" />
      </svg>
    )
  }

  if (preset === 'imlek') {
    if (variant === 0) {
      // Red & Gold Chinese Lantern (Lampion)
      return (
        <svg width={size + 2} height={size + 4} viewBox="0 0 26 30" fill="none" aria-hidden="true">
          <path d="M13 1v3.5" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="9.5" y="4.5" width="7" height="2.4" rx="1" fill="#F59E0B" />
          <ellipse cx="13" cy="13.5" rx="8" ry="6.8" fill="#DC2626" stroke="#F59E0B" strokeWidth="1.2" />
          <path d="M13 6.8c2.8 2 2.8 11.4 0 13.4M13 6.8c-2.8 2-2.8 11.4 0 13.4" stroke="#FCD34D" strokeWidth="1.1" />
          <rect x="9.5" y="20.2" width="7" height="2.2" rx="1" fill="#F59E0B" />
          <path d="M11.5 22.4v5M13 22.4v6.2M14.5 22.4v5" stroke="#D97706" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )
    }
    if (variant === 1) {
      // Pink Mei Hwa Plum Blossom
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="6.5" r="3.2" fill="#EC4899" />
          <circle cx="17.2" cy="10.4" r="3.2" fill="#F472B6" />
          <circle cx="15.2" cy="16.5" r="3.2" fill="#EC4899" />
          <circle cx="8.8" cy="16.5" r="3.2" fill="#F472B6" />
          <circle cx="6.8" cy="10.4" r="3.2" fill="#EC4899" />
          <circle cx="12" cy="12" r="2.2" fill="#FBBF24" />
        </svg>
      )
    }
    // Auspicious Gold Coin
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" fill="#F59E0B" stroke="#B45309" strokeWidth="1.6" />
        <rect x="9" y="9" width="6" height="6" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.2" />
      </svg>
    )
  }

  if (preset === 'kemerdekaan') {
    if (variant === 0) {
      // Merah-Putih Waving Flag Badge
      return (
        <svg width={size + 2} height={size} viewBox="0 0 28 22" fill="none" aria-hidden="true">
          <path d="M3 4c5-2.5 10 2.5 16 0 2-.8 4-.8 6 0v7c-2-.8-4-.8-6 0-6 2.5-11-2.5-16 0V4Z" fill="#DC2626" />
          <path d="M3 11c5-2.5 10 2.5 16 0 2-.8 4-.8 6 0v7c-2-.8-4-.8-6 0-6 2.5-11-2.5-16 0v-7Z" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.2" />
        </svg>
      )
    }
    if (variant === 1) {
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="#D97706" aria-hidden="true">
          <polygon points="12 2.5 14.9 8.7 21.6 9.5 16.6 14 18 20.6 12 17.2 6 20.6 7.4 14 2.4 9.5 9.1 8.7" />
        </svg>
      )
    }
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 8c4-3 8 3 12 0 1.8-1.2 3-1 4 0" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
        <path d="M4 15c4-3 8 3 12 0 1.8-1.2 3-1 4 0" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    )
  }

  if (preset === 'hari_batik') {
    if (variant === 0) {
      // Vivid Layered Cirebonese Mega Mendung Cloud
      return (
        <svg width={size + 6} height={size} viewBox="0 0 34 22" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
          <path d="M3 16.5c0-5 5-5 5 0 0-7 9-7 9 0 0-7 9-7 9 0 0-5 5-5 5 0" strokeWidth="2.4" />
          <path d="M7.5 14.5c2-4 6.5-4 9.5 0 3-4 7.5-4 9.5 0" strokeWidth="1.8" opacity="0.7" />
        </svg>
      )
    }
    if (variant === 1) {
      // Kawung Geometric Blossom
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <ellipse cx="12" cy="6.5" rx="2.6" ry="4" />
          <ellipse cx="12" cy="17.5" rx="2.6" ry="4" />
          <ellipse cx="6.5" cy="12" rx="4" ry="2.6" />
          <ellipse cx="17.5" cy="12" rx="4" ry="2.6" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </svg>
      )
    }
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.5 14.5 9.5 21.5 12l-7 2.5L12 21.5l-2.5-7L2.5 12l7-2.5Z" />
      </svg>
    )
  }

  // Tahun Baru & Pameran (Bursting Fireworks, Stars & Confetti)
  if (variant === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
        <path d="M12 2v5M12 17v5M2 12h5M17 12h5M4.9 4.9l3.6 3.6M15.5 15.5l3.6 3.6M19.1 4.9l-3.6 3.6M8.5 15.5l-3.6 3.6" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    )
  }
  if (variant === 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2 14.6 9.4 22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z" />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="6" y="4" width="5" height="14" rx="2.5" fill="currentColor" transform="rotate(28 12 12)" />
    </svg>
  )
}

/** Rich bottom-corner festive ornament frame (non-blocking, responsive) */
function FestiveCornerDecor({ preset }) {
  if (preset === 'natal') {
    return (
      <svg viewBox="0 0 140 120" fill="none" aria-hidden="true">
        {/* Background Frosted Pine */}
        <polygon points="96,26 68,84 124,84" fill="#166534" opacity="0.88" />
        <polygon points="96,46 62,106 130,106" fill="#14532D" opacity="0.92" />
        <polygon points="96,22 98,27 103,27.5 99,31 100,36 96,33.5 92,36 93,31 89,27.5 94,27" fill="#F59E0B" />
        {/* Main Christmas Tree */}
        <polygon points="48,14 22,58 74,58" fill="#15803D" />
        <polygon points="48,38 14,88 82,88" fill="#166534" />
        <polygon points="48,62 6,114 90,114" fill="#14532D" />
        <polygon points="48,6 50.6,12 57,12.6 52,16.8 53.5,23 48,19.6 42.5,23 44,16.8 39,12.6 45.4,12" fill="#FBBF24" />
        {/* Ornaments & Blue Ice Snowflakes */}
        <circle cx="38" cy="52" r="4" fill="#DC2626" />
        <circle cx="58" cy="70" r="4.2" fill="#38BDF8" />
        <circle cx="34" cy="84" r="4.2" fill="#FBBF24" />
        <circle cx="62" cy="96" r="4.5" fill="#DC2626" />
        <circle cx="48" cy="100" r="3.6" fill="#7DD3FC" />
        <circle cx="96" cy="72" r="3.5" fill="#38BDF8" />
        <circle cx="106" cy="92" r="3.5" fill="#DC2626" />
        {/* Ice-blue snow crust */}
        <path d="M0 116 Q35 104 70 114 T140 112 L140 120 L0 120 Z" fill="#BAE6FD" opacity="0.85" />
        <path d="M18 30v14M11 37h14M13 32l10 10M23 32 13 42" stroke="#0284C7" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M118 42v12M112 48h12M114 44l8 8M122 44l-8 8" stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    )
  }

  if (preset === 'ramadan') {
    return (
      <svg viewBox="0 0 130 120" fill="none" aria-hidden="true">
        <path d="M0 120 Q38 82 76 106 Q104 86 130 120 Z" fill="#065F46" opacity="0.2" />
        <path d="M40 0v32" stroke="#D97706" strokeWidth="2" />
        <path d="M28 42 Q40 28 52 42 Z" fill="#B45309" />
        <path d="M26 42h28l-4 32H30l-4-32Z" fill="#059669" stroke="#D97706" strokeWidth="2" />
        <ellipse cx="40" cy="58" rx="6" ry="9" fill="#FDE047" />
        <path d="M29 74h22l-4 7H33l-4-7Z" fill="#B45309" />
        <path d="M98 30 A18 18 0 1 1 80 12 A14 14 0 1 0 98 30 Z" fill="#D97706" />
        <path d="M84 62l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#F59E0B" />
      </svg>
    )
  }

  if (preset === 'idul_fitri') {
    return (
      <svg viewBox="0 0 130 120" fill="none" aria-hidden="true">
        <path d="M44 10v16" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
        <polygon points="44,26 70,52 44,78 18,52" fill="#15803D" stroke="#FBBF24" strokeWidth="2.2" />
        <path d="M31 39 57 65M57 39 31 65" stroke="#86EFAC" strokeWidth="2" />
        <path d="M38 78 30 96M50 78l8 18" stroke="#15803D" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M92 38v12" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
        <polygon points="92,50 110,68 92,86 74,68" fill="#16A34A" stroke="#FBBF24" strokeWidth="2" />
        <path d="M83 59 101 77M101 59 83 77" stroke="#DCFCE7" strokeWidth="1.6" />
        <path d="M88 86 83 99M96 86l5 13" stroke="#16A34A" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    )
  }

  if (preset === 'imlek') {
    return (
      <svg viewBox="0 0 130 120" fill="none" aria-hidden="true">
        <path d="M44 4v14" stroke="#D97706" strokeWidth="2.2" />
        <rect x="33" y="18" width="22" height="6" rx="2" fill="#F59E0B" />
        <ellipse cx="44" cy="46" rx="24" ry="22" fill="#DC2626" stroke="#F59E0B" strokeWidth="2" />
        <path d="M44 24c9 6 9 38 0 44M44 24c-9 6-9 38 0 44" stroke="#FDE047" strokeWidth="1.6" />
        <rect x="33" y="68" width="22" height="6" rx="2" fill="#F59E0B" />
        <path d="M39 74v18M44 74v24M49 74v18" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
        <circle cx="96" cy="54" r="6" fill="#EC4899" />
        <circle cx="106" cy="60" r="6" fill="#F472B6" />
        <circle cx="102" cy="71" r="6" fill="#EC4899" />
        <circle cx="90" cy="71" r="6" fill="#F472B6" />
        <circle cx="86" cy="60" r="6" fill="#EC4899" />
        <circle cx="96" cy="64" r="4" fill="#FBBF24" />
      </svg>
    )
  }

  if (preset === 'hari_batik') {
    return (
      <svg viewBox="0 0 140 100" fill="none" aria-hidden="true">
        <path d="M6 88c0-20 20-20 20 0 0-28 36-28 36 0 0-28 36-28 36 0 0-20 20-20 20 0" stroke="#1D4ED8" strokeWidth="5" strokeLinecap="round" opacity="0.72" />
        <path d="M18 82c0-15 16-15 16 0 0-22 28-22 28 0 0-22 28-22 28 0" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" opacity="0.82" />
        <path d="M32 76c8-12 20-12 28 0 8-12 20-12 28 0" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    )
  }

  if (preset === 'kemerdekaan') {
    return (
      <svg viewBox="0 0 140 100" fill="none" aria-hidden="true">
        <path d="M0 78 Q35 50 70 74 T140 62 L140 84 Q105 96 70 86 T0 94 Z" fill="#DC2626" opacity="0.85" />
        <path d="M0 94 Q35 80 70 92 T140 84 L140 100 L0 100 Z" fill="#F4F4F5" stroke="#E4E4E7" />
        <polygon points="34,30 37.5,38 46,39 39.5,44.5 41.2,53 34,48.5 26.8,53 28.5,44.5 22,39 30.5,38" fill="#D97706" />
      </svg>
    )
  }

  // Tahun Baru & Pameran Firework / Starburst Corner
  return (
    <svg viewBox="0 0 130 110" fill="none" aria-hidden="true">
      <g stroke="#D97706" strokeWidth="2.2" strokeLinecap="round">
        <path d="M46 22v14M46 66v14M18 51h14M60 51h14M26 31l10 10M56 61l10 10M66 31L56 41M36 61 26 71" />
      </g>
      <circle cx="46" cy="51" r="4" fill="#F59E0B" />
      <g stroke="#2563EB" strokeWidth="1.8" strokeLinecap="round">
        <path d="M96 48v10M96 78v10M76 68h10M106 68h10M82 54l7 7M103 75l7 7M110 54l-7 7M89 75l-7 7" />
      </g>
      <circle cx="96" cy="68" r="3" fill="#38BDF8" />
    </svg>
  )
}

/** Rich Bespoke Built-In Popup Artwork per Holiday/Event (used when admin hasn't uploaded a manual photo) */
function EventPopupScene({ preset }) {
  if (preset === 'natal') {
    return (
      <svg className="event-modal-scene" viewBox="0 0 560 270" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="natalSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#08203E" />
            <stop offset="55%" stopColor="#0E4466" />
            <stop offset="100%" stopColor="#134E4A" />
          </linearGradient>
          <radialGradient id="natalGlow" cx="50%" cy="42%" r="46%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#08203E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="560" height="270" fill="url(#natalSky)" />
        <rect width="560" height="270" fill="url(#natalGlow)" />

        {/* Ice-blue falling snow dots & snowflakes */}
        <g fill="#BAE6FD" opacity="0.85">
          <circle cx="52" cy="36" r="3" />
          <circle cx="118" cy="72" r="2.2" />
          <circle cx="186" cy="32" r="2.6" />
          <circle cx="378" cy="40" r="2.8" />
          <circle cx="448" cy="68" r="2.2" />
          <circle cx="512" cy="42" r="3" />
          <circle cx="76" cy="140" r="2.4" />
          <circle cx="492" cy="134" r="2.6" />
        </g>
        {/* Crisp Ice-Blue Snowflakes */}
        <g stroke="#7DD3FC" strokeWidth="2" strokeLinecap="round">
          <g transform="translate(88 64)">
            <path d="M0-14v28M-12-7l24 14M12-7-12 7" />
            <circle cx="0" cy="0" r="2.5" fill="#E0F2FE" />
          </g>
          <g transform="translate(468 74)">
            <path d="M0-15v30M-13-7.5l26 15M13-7.5-13 7.5" />
            <circle cx="0" cy="0" r="2.5" fill="#E0F2FE" />
          </g>
          <g transform="translate(154 114)" opacity="0.85">
            <path d="M0-10v20M-9-5l18 10M9-5-9 5" />
          </g>
          <g transform="translate(402 108)" opacity="0.85">
            <path d="M0-10v20M-9-5l18 10M9-5-9 5" />
          </g>
        </g>

        {/* Snow hills */}
        <path d="M0 226 Q140 198 280 222 T560 214 L560 270 L0 270 Z" fill="#E0F2FE" opacity="0.92" />
        <path d="M0 242 Q180 224 360 244 T560 236 L560 270 L0 270 Z" fill="#F0F9FF" />

        {/* Side Christmas Trees */}
        <g transform="translate(178 96)">
          <polygon points="0,0 -26,48 26,48" fill="#15803D" />
          <polygon points="0,28 -34,86 34,86" fill="#166534" />
          <polygon points="0,58 -42,126 42,126" fill="#14532D" />
          <rect x="-7" y="126" width="14" height="16" fill="#78350F" />
          <polygon points="0,-10 3,-3 10,-2 4.5,2.5 6,9 0,5.5 -6,9 -4.5,2.5 -10,-2 -3,-3" fill="#FBBF24" />
          <circle cx="-12" cy="54" r="4" fill="#38BDF8" />
          <circle cx="14" cy="74" r="4.5" fill="#EF4444" />
          <circle cx="-18" cy="102" r="4.2" fill="#FDE047" />
          <circle cx="18" cy="112" r="4" fill="#7DD3FC" />
        </g>
        <g transform="translate(382 102)">
          <polygon points="0,0 -24,44 24,44" fill="#15803D" />
          <polygon points="0,26 -32,80 32,80" fill="#166534" />
          <polygon points="0,54 -40,120 40,120" fill="#14532D" />
          <rect x="-6" y="120" width="12" height="16" fill="#78350F" />
          <polygon points="0,-10 3,-3 10,-2 4.5,2.5 6,9 0,5.5 -6,9 -4.5,2.5 -10,-2 -3,-3" fill="#FBBF24" />
          <circle cx="11" cy="50" r="4" fill="#EF4444" />
          <circle cx="-14" cy="72" r="4.5" fill="#7DD3FC" />
          <circle cx="16" cy="98" r="4.2" fill="#FDE047" />
          <circle cx="-16" cy="106" r="4" fill="#EF4444" />
        </g>

        {/* Center Grand Christmas Tree */}
        <g transform="translate(280 56)">
          <polygon points="0,0 -34,58 34,58" fill="#16A34A" />
          <polygon points="0,34 -48,104 48,104" fill="#15803D" />
          <polygon points="0,74 -62,158 62,158" fill="#14532D" />
          <rect x="-10" y="158" width="20" height="22" rx="2" fill="#78350F" />
          {/* Glowing Golden Star */}
          <circle cx="0" cy="-2" r="18" fill="#FDE047" opacity="0.25" />
          <polygon points="0,-16 4.4,-6 15,-4.8 7,2.4 9.2,13 0,7.8 -9.2,13 -7,2.4 -15,-4.8 -4.4,-6" fill="#FACC15" />
          {/* Ice-blue tinsel garland */}
          <path d="M-24 52 Q0 66 26 48" stroke="#7DD3FC" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M-38 96 Q0 114 40 90" stroke="#BAE6FD" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M-50 144 Q0 164 52 138" stroke="#7DD3FC" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          {/* Ornaments */}
          <circle cx="-14" cy="40" r="5" fill="#EF4444" />
          <circle cx="16" cy="46" r="4.5" fill="#38BDF8" />
          <circle cx="-22" cy="84" r="5.2" fill="#FACC15" />
          <circle cx="4" cy="76" r="5" fill="#EF4444" />
          <circle cx="28" cy="88" r="5" fill="#38BDF8" />
          <circle cx="-30" cy="130" r="5.5" fill="#EF4444" />
          <circle cx="-4" cy="126" r="5" fill="#7DD3FC" />
          <circle cx="26" cy="134" r="5.5" fill="#FACC15" />
          {/* Gift Boxes */}
          <rect x="-54" y="162" width="26" height="20" rx="2" fill="#DC2626" />
          <rect x="-43" y="162" width="4" height="20" fill="#FDE047" />
          <rect x="28" y="160" width="28" height="22" rx="2" fill="#0284C7" />
          <rect x="40" y="160" width="4" height="22" fill="#E0F2FE" />
        </g>
      </svg>
    )
  }

  if (preset === 'ramadan') {
    return (
      <svg className="event-modal-scene" viewBox="0 0 560 270" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="ramadanSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#042F2E" />
            <stop offset="55%" stopColor="#064E3B" />
            <stop offset="100%" stopColor="#0F5132" />
          </linearGradient>
          <radialGradient id="ramadanMoonGlow" cx="50%" cy="38%" r="42%">
            <stop offset="0%" stopColor="#FCD34D" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#064E3B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="560" height="270" fill="url(#ramadanSky)" />
        <rect width="560" height="270" fill="url(#ramadanMoonGlow)" />
        {/* Mosque silhouette */}
        <path d="M0 270 V218 H72 Q96 176 120 218 H186 Q280 128 374 218 H440 Q464 176 488 218 H560 V270 Z" fill="#022C22" opacity="0.62" />
        {/* Glowing Golden Crescent */}
        <path d="M312 106 A48 48 0 1 1 258 46 A38 38 0 1 0 312 106 Z" fill="#FCD34D" />
        {/* Hanging Lanterns */}
        <g transform="translate(124 0)">
          <line x1="0" y1="0" x2="0" y2="54" stroke="#FBBF24" strokeWidth="2.2" />
          <path d="M-16 68 Q0 46 16 68 Z" fill="#D97706" />
          <path d="M-18 68 h36 l-6 44 h-24 l-6-44 Z" fill="#047857" stroke="#FCD34D" strokeWidth="2" />
          <ellipse cx="0" cy="90" rx="8" ry="12" fill="#FEF08A" />
          <path d="M-13 112 h26 l-5 10 h-16 l-5-10 Z" fill="#D97706" />
        </g>
        <g transform="translate(436 0)">
          <line x1="0" y1="0" x2="0" y2="40" stroke="#FBBF24" strokeWidth="2.2" />
          <path d="M-16 54 Q0 32 16 54 Z" fill="#D97706" />
          <path d="M-18 54 h36 l-6 44 h-24 l-6-44 Z" fill="#047857" stroke="#FCD34D" strokeWidth="2" />
          <ellipse cx="0" cy="76" rx="8" ry="12" fill="#FEF08A" />
          <path d="M-13 98 h26 l-5 10 h-16 l-5-10 Z" fill="#D97706" />
        </g>
        {/* Stars */}
        <g fill="#FDE047">
          <path d="M200 58l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" />
          <path d="M358 64l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5Z" />
          <circle cx="64" cy="48" r="2.5" />
          <circle cx="496" cy="54" r="2.5" />
          <circle cx="332" cy="126" r="2.2" />
        </g>
      </svg>
    )
  }

  if (preset === 'idul_fitri') {
    return (
      <svg className="event-modal-scene" viewBox="0 0 560 270" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="eidSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#052E16" />
            <stop offset="55%" stopColor="#14532D" />
            <stop offset="100%" stopColor="#166534" />
          </linearGradient>
        </defs>
        <rect width="560" height="270" fill="url(#eidSky)" />
        {/* Arch pattern */}
        <path d="M80 270 Q280 20 480 270" stroke="#FDE047" strokeWidth="1.5" opacity="0.28" />
        {/* Left & Right Hanging Ketupat */}
        <g transform="translate(216 0)">
          <line x1="0" y1="0" x2="0" y2="62" stroke="#FCD34D" strokeWidth="2.4" />
          <polygon points="0,62 48,110 0,158 -48,110" fill="#16A34A" stroke="#FDE047" strokeWidth="3" />
          <path d="M-24 86 24 134M24 86 -24 134M-36 98 12 146M-12 74 36 122" stroke="#BBF7D0" strokeWidth="2.2" />
          <path d="M-12 158 -24 190M12 158 24 190" stroke="#4ADE80" strokeWidth="3.5" strokeLinecap="round" />
        </g>
        <g transform="translate(344 0)">
          <line x1="0" y1="0" x2="0" y2="86" stroke="#FCD34D" strokeWidth="2.4" />
          <polygon points="0,86 42,128 0,170 -42,128" fill="#15803D" stroke="#FDE047" strokeWidth="3" />
          <path d="M-21 107 21 149M21 107 -21 149M-31 117 11 159M-11 97 31 139" stroke="#86EFAC" strokeWidth="2" />
          <path d="M-10 170 -20 198M10 170 20 198" stroke="#4ADE80" strokeWidth="3.2" strokeLinecap="round" />
        </g>
        {/* Stars & Crescent */}
        <path d="M108 86 A26 26 0 1 1 82 56 A20 20 0 1 0 108 86 Z" fill="#FDE047" />
        <g fill="#FDE047">
          <path d="M456 68l3.5 9.5 9.5 3.5-9.5 3.5-3.5 9.5-3.5-9.5-9.5-3.5 9.5-3.5Z" />
          <path d="M280 42l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5Z" />
        </g>
      </svg>
    )
  }

  if (preset === 'imlek') {
    return (
      <svg className="event-modal-scene" viewBox="0 0 560 270" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="imlekSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7F1D1D" />
            <stop offset="55%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
        </defs>
        <rect width="560" height="270" fill="url(#imlekSky)" />
        {/* Auspicious Golden Clouds */}
        <path d="M24 224c0-18 18-18 18 0 0-24 30-24 30 0 0-24 30-24 30 0" stroke="#FDE047" strokeWidth="2.4" opacity="0.4" strokeLinecap="round" />
        <path d="M430 220c0-18 18-18 18 0 0-24 30-24 30 0 0-24 30-24 30 0" stroke="#FDE047" strokeWidth="2.4" opacity="0.4" strokeLinecap="round" />
        {/* Twin Glowing Red-Gold Lanterns */}
        <g transform="translate(200 0)">
          <line x1="0" y1="0" x2="0" y2="48" stroke="#FDE047" strokeWidth="2.6" />
          <rect x="-22" y="48" width="44" height="10" rx="3" fill="#F59E0B" />
          <ellipse cx="0" cy="108" rx="52" ry="50" fill="#DC2626" stroke="#FDE047" strokeWidth="3" />
          <path d="M0 58 c22 14 22 86 0 100 M0 58 c-22 14-22 86 0 100" stroke="#FDE047" strokeWidth="2" />
          <rect x="-22" y="158" width="44" height="10" rx="3" fill="#F59E0B" />
          <path d="M-10 168v34M0 168v44M10 168v34" stroke="#FDE047" strokeWidth="2.8" strokeLinecap="round" />
        </g>
        <g transform="translate(360 0)">
          <line x1="0" y1="0" x2="0" y2="68" stroke="#FDE047" strokeWidth="2.4" />
          <rect x="-18" y="68" width="36" height="9" rx="3" fill="#F59E0B" />
          <ellipse cx="0" cy="118" rx="44" ry="42" fill="#EF4444" stroke="#FDE047" strokeWidth="2.8" />
          <path d="M0 76 c18 12 18 72 0 84 M0 76 c-18 12-18 72 0 84" stroke="#FDE047" strokeWidth="1.8" />
          <rect x="-18" y="160" width="36" height="9" rx="3" fill="#F59E0B" />
          <path d="M-8 169v28M0 169v38M8 169v28" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
        </g>
        {/* Plum Blossoms */}
        <g transform="translate(88 92)">
          <circle cx="0" cy="-10" r="7" fill="#F9A8D4" />
          <circle cx="10" cy="-3" r="7" fill="#F472B6" />
          <circle cx="6" cy="9" r="7" fill="#F9A8D4" />
          <circle cx="-6" cy="9" r="7" fill="#F472B6" />
          <circle cx="-10" cy="-3" r="7" fill="#F9A8D4" />
          <circle cx="0" cy="0" r="4.5" fill="#FDE047" />
        </g>
        <g transform="translate(476 96)">
          <circle cx="0" cy="-10" r="7" fill="#F9A8D4" />
          <circle cx="10" cy="-3" r="7" fill="#F472B6" />
          <circle cx="6" cy="9" r="7" fill="#F9A8D4" />
          <circle cx="-6" cy="9" r="7" fill="#F472B6" />
          <circle cx="-10" cy="-3" r="7" fill="#F9A8D4" />
          <circle cx="0" cy="0" r="4.5" fill="#FDE047" />
        </g>
      </svg>
    )
  }

  if (preset === 'kemerdekaan') {
    return (
      <svg className="event-modal-scene" viewBox="0 0 560 270" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="merdekaBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#991B1B" />
            <stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
        </defs>
        <rect width="560" height="270" fill="url(#merdekaBg)" />
        {/* Waving Merah-Putih Flowing Ribbons */}
        <path d="M0 165 Q140 110 280 160 T560 142 L560 270 L0 270 Z" fill="#FFFFFF" />
        <path d="M0 198 Q140 156 280 196 T560 184 L560 270 L0 270 Z" fill="#F4F4F5" />
        {/* Golden Starburst Emblem */}
        <circle cx="280" cy="112" r="54" fill="#FDE047" opacity="0.16" />
        <polygon points="280,58 293,95 332,96 301,119 312,156 280,134 248,156 259,119 228,96 267,95" fill="#FDE047" />
        <g fill="#FDE68A" opacity="0.85">
          <circle cx="116" cy="64" r="4" />
          <circle cx="446" cy="72" r="4.5" />
          <circle cx="164" cy="112" r="3" />
          <circle cx="396" cy="108" r="3" />
        </g>
      </svg>
    )
  }

  if (preset === 'hari_batik') {
    return (
      <svg className="event-modal-scene" viewBox="0 0 560 270" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="batikBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#172554" />
            <stop offset="58%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
        </defs>
        <rect width="560" height="270" fill="url(#batikBg)" />
        {/* Layered Cirebonese Mega Mendung Clouds */}
        <g strokeLinecap="round" fill="none">
          <path d="M-20 190c0-46 46-46 46 0 0-64 82-64 82 0 0-64 82-64 82 0 0-64 82-64 82 0 0-64 82-64 82 0 0-64 82-64 82 0" stroke="#60A5FA" strokeWidth="10" opacity="0.35" />
          <path d="M14 202c0-38 38-38 38 0 0-54 70-54 70 0 0-54 70-54 70 0 0-54 70-54 70 0 0-54 70-54 70 0" stroke="#FBBF24" strokeWidth="6" opacity="0.68" />
          <path d="M54 214c0-28 30-28 30 0 0-40 54-40 54 0 0-40 54-40 54 0 0-40 54-40 54 0" stroke="#FDE68A" strokeWidth="3.2" opacity="0.9" />
        </g>
        {/* Golden Canting & Sparkles */}
        <g transform="translate(280 94)">
          <circle cx="0" cy="0" r="46" fill="#F59E0B" opacity="0.16" />
          <path d="M-34 24 L26 -18" stroke="#FDE68A" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="-32" cy="22" rx="16" ry="11" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2.4" transform="rotate(-18 -32 22)" />
          <path d="M-46 28 Q-58 34 -56 42" stroke="#FEF3C7" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
    )
  }

  // Tahun Baru & Pameran Celebration Fireworks / Spotlight
  return (
    <svg className="event-modal-scene" viewBox="0 0 560 270" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="nySky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="55%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
      </defs>
      <rect width="560" height="270" fill="url(#nySky)" />
      {/* Center Gold Firework Burst */}
      <g transform="translate(280 124)" stroke="#FCD34D" strokeWidth="3" strokeLinecap="round">
        <path d="M0-68v24M0 44v24M-68 0h24M44 0h24M-48-48l18 18M30 30l18 18M48-48l-18 18M-30 30l-18 18" />
        <circle cx="0" cy="0" r="10" fill="#FDE047" />
      </g>
      {/* Left Ice-Blue Firework */}
      <g transform="translate(132 106)" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round">
        <path d="M0-42v16M0 26v16M-42 0h16M26 0h16M-30-30l11 11M19 19l11 11M30-30l-11 11M-19 19l-11 11" />
        <circle cx="0" cy="0" r="6" fill="#7DD3FC" />
      </g>
      {/* Right Rose Firework */}
      <g transform="translate(432 114)" stroke="#FB7185" strokeWidth="2.4" strokeLinecap="round">
        <path d="M0-44v16M0 28v16M-44 0h16M28 0h16M-31-31l12 12M19 19l12 12M31-31l-12 12M-19 19l-12 12" />
        <circle cx="0" cy="0" r="6" fill="#FDA4AF" />
      </g>
      {/* Floating Confetti Dots */}
      <g fill="#FDE047" opacity="0.9">
        <circle cx="72" cy="52" r="3" />
        <circle cx="212" cy="58" r="3.5" />
        <circle cx="352" cy="54" r="3" />
        <circle cx="496" cy="64" r="3.5" />
        <circle cx="214" cy="216" r="3" />
        <circle cx="356" cy="212" r="3" />
      </g>
    </svg>
  )
}

const IconCloseSm = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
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
            <FestiveParticleSvg preset={event.preset} variant={0} size={15} />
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
  const signature = event ? `${event.preset}:${event.title_id}:${event.modal_image || ''}` : ''
  const modalKey = `bd_event_modal_${signature}`
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    if (!event?.enabled || !event?.modal || !signature) {
      setModalOpen(false)
      return
    }
    if (readDismissed(modalKey)) return
    const timer = window.setTimeout(() => setModalOpen(true), 480)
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
  const hasCustomPhoto = Boolean(event.modal_image)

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
        <>
          <div
            className={`event-particles event-intensity-${event.intensity || 'subtle'}`}
            aria-hidden="true"
          >
            {particles.map((p, idx) => (
              <span
                key={`${event.preset}-${idx}`}
                className={`event-particle${p.mobile ? '' : ' event-p-desktop-only'}`}
                style={{
                  left: p.left,
                  color: theme.colors[p.colorIdx % theme.colors.length],
                  '--p-dur': `${p.dur}s`,
                  '--p-delay': `${p.delay}s`,
                  '--p-drift': `${p.drift}px`,
                }}
              >
                <FestiveParticleSvg preset={event.preset} variant={p.shape} size={p.size} />
              </span>
            ))}
          </div>

          {/* Non-blocking festive corner ornaments (e.g. Christmas Trees + Ice Snow, Lanterns, Ketupat, Mega Mendung) */}
          <div className="event-corner-decor event-corner-left" aria-hidden="true">
            <FestiveCornerDecor preset={event.preset} />
          </div>
          <div className="event-corner-decor event-corner-right" aria-hidden="true">
            <FestiveCornerDecor preset={event.preset} />
          </div>
        </>
      )}

      {modalOpen && (
        <div className="modal-backdrop event-modal-backdrop" onClick={closeModal} role="presentation">
          <div
            className="event-modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="seasonal-event-title"
            style={{
              '--event-bar-bg': theme.barBg,
              '--event-solid': theme.solidBg,
              '--event-btn-bg': theme.btnBg,
              '--event-btn-hover': theme.btnHover,
              '--event-accent': theme.accent,
              '--event-badge-bg': theme.badgeBg,
              '--event-badge-color': theme.badgeColor,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="event-modal-hero">
              {hasCustomPhoto ? (
                <img src={event.modal_image} alt={title} className="event-modal-photo" />
              ) : (
                <EventPopupScene preset={event.preset} />
              )}

              <span className="event-modal-badge">
                <FestiveParticleSvg preset={event.preset} variant={0} size={14} />
                <span>{label}</span>
              </span>

              <button
                type="button"
                className="event-modal-close"
                onClick={closeModal}
                aria-label={isEn ? 'Close greeting' : 'Tutup sambutan'}
              >
                <IconCloseSm />
              </button>
            </div>

            <div className="event-modal-body">
              <h2 id="seasonal-event-title">{title}</h2>
              <p className="event-modal-desc">{desc}</p>

              <div className="event-modal-actions">
                {isExternalUrl(href) ? (
                  <a
                    className="button button-lg event-modal-cta"
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    onClick={closeModal}
                  >
                    {cta}
                  </a>
                ) : (
                  <Link className="button button-lg event-modal-cta" href={href} onClick={closeModal}>
                    {cta}
                  </Link>
                )}
                <button type="button" className="button ghost" onClick={closeModal}>
                  {isEn ? 'Continue Browsing' : 'Lanjut Melihat Web'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
