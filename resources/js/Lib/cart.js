// Keranjang lokal: { k: 'id#size#variant', id, size, variant?, qty, meta? }
const KEY = 'batik_cart'
export const MAX_QTY = 10

// Penghitung versi mutasi lokal agar respons async syncCartFromServer() yang terlambat
// tidak pernah menimpa item baru yang baru ditambahkan pengguna ("Beli Sekarang" / "+").
let cartMutationSeq = 0
let inFlightSync = null

export const lineKey = (id, size = '', variant = '') => {
  if (variant) return `${id}#${size || ''}#${variant}`
  return size ? `${id}#${size}` : String(id)
}

export function resolveVariantForProduct(product, variantName = '') {
  if (!product || !variantName || !Array.isArray(product.variants)) return null
  const needle = String(variantName).trim().toLowerCase()
  if (!needle) return null
  return (
    product.variants.find(
      (v) =>
        String(v?.full_name || '').trim().toLowerCase() === needle ||
        String(v?.name || '').trim().toLowerCase() === needle
    ) || null
  )
}

export function resolveVariantDisplay(product, variantName = '') {
  if (!product) return null
  const matched = resolveVariantForProduct(product, variantName)
  if (!matched) {
    return {
      motif: product.motif,
      c1: product.c1,
      c2: product.c2,
      foto: product.foto || null,
    }
  }
  const idx = Array.isArray(product.variants) ? product.variants.indexOf(matched) : -1
  return {
    motif: matched.motif || product.motif,
    c1: matched.c1 || product.c1,
    c2: matched.c2 || product.c2,
    foto: matched.foto || (idx === 0 ? (product.foto || null) : null),
  }
}

export function resolveLinePrice(product, variantName = '') {
  const matched = resolveVariantForProduct(product, variantName)
  if (matched && typeof matched.harga === 'number' && matched.harga > 0) {
    return matched.harga
  }
  return typeof product?.harga === 'number' ? product.harga : 0
}

export function resolveVariantStock(product, variantName = '') {
  if (!product) return MAX_QTY
  const matched = resolveVariantForProduct(product, variantName)
  if (matched && typeof matched.stok === 'number') {
    return Math.max(0, matched.stok)
  }
  return typeof product.stok === 'number' ? Math.max(0, product.stok) : MAX_QTY
}

export function readCart() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw
      ? JSON.parse(raw).map((i) => ({
          ...i,
          variant: i.variant || '',
          k: i.k || lineKey(i.id, i.size, i.variant || ''),
        }))
      : []
  } catch {
    return []
  }
}

export function writeCart(cart, { fromSync = false } = {}) {
  if (!fromSync) {
    cartMutationSeq += 1
  }
  try { localStorage.setItem(KEY, JSON.stringify(cart)) } catch { /* ignore */ }
  window.dispatchEvent(new Event('cart:change'))
  return cart
}

export function notifyToast(message, action = null) {
  window.dispatchEvent(new CustomEvent('shop:toast', { detail: { message, action } }))
}

export function addToCart(id, qty = 1, size = '', product = null, variant = '') {
  const cart = readCart()
  const cleanVariant = String(variant || '').trim()
  const k = lineKey(id, size, cleanVariant)
  const display = product ? resolveVariantDisplay(product, cleanVariant) : null
  const unitPrice = product ? resolveLinePrice(product, cleanVariant) : null
  const availableStock = product ? resolveVariantStock(product, cleanVariant) : MAX_QTY
  const maxForItem = Math.min(MAX_QTY, availableStock)

  let lang = 'id'
  try { lang = localStorage.getItem('batik_lang') || 'id' } catch { /* ignore */ }
  const isEn = lang === 'en'

  if (product && availableStock <= 0) {
    notifyToast(
      isEn
        ? `Sorry, ${product.nama}${cleanVariant ? ` (${cleanVariant})` : ''} is out of stock.`
        : `Maaf, stok ${product.nama}${cleanVariant ? ` (${cleanVariant})` : ''} sedang habis.`
    )
    return cart
  }

  const meta = product
    ? {
        nama: product.nama,
        slug: product.slug,
        harga: unitPrice,
        stok: availableStock,
        motif: display.motif,
        c1: display.c1,
        c2: display.c2,
        foto: display.foto,
        kategori_nama: product.kategori_nama || '',
      }
    : null

  const found = cart.find((i) => i.k === k)
  const existingQty = found ? found.qty : 0
  const cappedQty = Math.min(existingQty + qty, maxForItem)
  const hitStockCap = product && existingQty + qty > availableStock

  const next = found
    ? cart.map((i) => (i.k === k ? { ...i, qty: cappedQty, meta: meta || i.meta } : i))
    : [...cart, { k, id, size, variant: cleanVariant, qty: Math.min(qty, maxForItem), ...(meta ? { meta } : {}) }]

  writeCart(next)
  if (product?.nama) {
    const labelParts = [cleanVariant, size].filter(Boolean).join(', ')
    const suffix = labelParts ? ` (${labelParts})` : ''
    notifyToast(
      hitStockCap
        ? isEn
          ? `${product.nama}${suffix} adjusted to remaining stock (${availableStock} pcs).`
          : `Stok ${product.nama}${suffix} tersisa ${availableStock} pcs (jumlah disesuaikan).`
        : isEn
        ? `${product.nama}${suffix} added to your cart.`
        : `${product.nama}${suffix} ditambahkan ke keranjang.`,
      {
        label: isEn ? 'View Cart' : 'Lihat Keranjang',
        href: '/keranjang',
        openDrawer: true,
      }
    )
  }
  return next
}

export function changeQty(k, delta) {
  return writeCart(
    readCart()
      .map((i) => {
        if (i.k !== k) return i
        const stockCap = typeof i.meta?.stok === 'number' ? Math.min(MAX_QTY, Math.max(0, i.meta.stok)) : MAX_QTY
        const maxCap = delta > 0 ? Math.max(i.qty, stockCap) : MAX_QTY
        return { ...i, qty: Math.min(i.qty + delta, maxCap) }
      })
      .filter((i) => i.qty > 0),
  )
}

export function setQty(k, nextQty) {
  const safe = Math.min(MAX_QTY, Math.max(0, Math.floor(Number(nextQty) || 0)))
  return writeCart(
    readCart()
      .map((i) => (i.k === k ? { ...i, qty: safe } : i))
      .filter((i) => i.qty > 0),
  )
}

export function removeItem(k) { return writeCart(readCart().filter((i) => i.k !== k)) }
export function clearCart() { return writeCart([]) }

/** Ambil harga, nama, stok, varian, dan foto terbaru dari server tanpa menimpa mutasi lokal yang lebih baru. */
export async function syncCartFromServer() {
  if (inFlightSync) return inFlightSync

  const initial = readCart()
  if (!initial.length) return initial

  const ids = [...new Set(initial.map((i) => Number(i.id)).filter((id) => Number.isFinite(id) && id > 0))]
  if (!ids.length) return initial

  const seqAtStart = cartMutationSeq
  const queriedIds = new Set(ids.map(String))

  const task = (async () => {
    try {
      const res = await fetch(`/api/cart-sync?ids=${encodeURIComponent(ids.join(','))}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      })
      if (!res.ok) return readCart()
      const payload = await res.json()
      if (!payload || !Array.isArray(payload.products)) return readCart()

      const byId = Object.fromEntries(payload.products.map((p) => [String(p.id), p]))

      // Selalu baca ulang isi keranjang TERBARU dari localStorage setelah fetch selesai
      // agar item yang baru ditambahkan selama fetch berjalan tidak pernah terhapus.
      const latest = readCart()
      const mutatedDuringFetch = cartMutationSeq !== seqAtStart

      let changed = false
      const updated = []

      for (const item of latest) {
        const idStr = String(item.id)
        if (!queriedIds.has(idStr)) {
          // Item baru yang ditambahkan saat sync berlangsung: pertahankan utuh
          updated.push(item)
          continue
        }

        const fresh = byId[idStr]
        if (!fresh) {
          // Hanya buang produk terhapus/nonaktif jika tidak ada mutasi lokal yang tumpang tindih
          if (mutatedDuringFetch) {
            updated.push(item)
          } else {
            changed = true
          }
          continue
        }

        const matchedVariant = resolveVariantForProduct(fresh, item.variant || '')
        const canonicalVariant = matchedVariant
          ? (matchedVariant.full_name || matchedVariant.name || item.variant || '')
          : (item.variant || '')
        const nextKey = lineKey(item.id, item.size || '', canonicalVariant)

        const display = resolveVariantDisplay(fresh, canonicalVariant)
        const nextMeta = {
          nama: fresh.nama,
          slug: fresh.slug,
          harga: resolveLinePrice(fresh, canonicalVariant),
          stok: resolveVariantStock(fresh, canonicalVariant),
          motif: display.motif,
          c1: display.c1,
          c2: display.c2,
          foto: display.foto,
          kategori_nama: fresh.kategori_nama || '',
        }

        if (
          item.variant !== canonicalVariant ||
          item.k !== nextKey ||
          !item.meta ||
          item.meta.harga !== nextMeta.harga ||
          item.meta.stok !== nextMeta.stok ||
          item.meta.nama !== nextMeta.nama ||
          item.meta.slug !== nextMeta.slug ||
          item.meta.foto !== nextMeta.foto
        ) {
          changed = true
        }

        updated.push({ ...item, k: nextKey, variant: canonicalVariant, meta: nextMeta })
      }

      if (changed) {
        return writeCart(updated, { fromSync: true })
      }
      return latest
    } catch {
      return readCart()
    } finally {
      inFlightSync = null
    }
  })()

  inFlightSync = task
  return task
}
