// Keranjang lokal: { k: 'id#size#variant', id, size, variant?, qty, meta? }
const KEY = 'batik_cart'
export const MAX_QTY = 10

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

export function writeCart(cart) {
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

  const meta = product
    ? {
        nama: product.nama,
        slug: product.slug,
        harga: unitPrice,
        motif: display.motif,
        c1: display.c1,
        c2: display.c2,
        foto: display.foto,
        kategori_nama: product.kategori_nama || '',
      }
    : null

  const found = cart.find((i) => i.k === k)
  const next = found
    ? cart.map((i) => (i.k === k ? { ...i, qty: Math.min(i.qty + qty, MAX_QTY), meta: meta || i.meta } : i))
    : [...cart, { k, id, size, variant: cleanVariant, qty: Math.min(qty, MAX_QTY), ...(meta ? { meta } : {}) }]

  writeCart(next)
  if (product?.nama) {
    let lang = 'id'
    try { lang = localStorage.getItem('batik_lang') || 'id' } catch { /* ignore */ }
    const isEn = lang === 'en'
    const labelParts = [cleanVariant, size].filter(Boolean).join(', ')
    const suffix = labelParts ? ` (${labelParts})` : ''
    notifyToast(
      isEn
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
      .map((i) => (i.k === k ? { ...i, qty: Math.min(i.qty + delta, MAX_QTY) } : i))
      .filter((i) => i.qty > 0),
  )
}

export function removeItem(k) { return writeCart(readCart().filter((i) => i.k !== k)) }
export function clearCart() { return writeCart([]) }

/** Ambil harga, nama, stok, varian, dan foto terbaru dari server agar Mini Cart selalu sinkron dengan Admin. */
export async function syncCartFromServer() {
  const current = readCart()
  if (!current.length) return current

  const ids = [...new Set(current.map((i) => i.id).filter(Boolean))]
  if (!ids.length) return current

  try {
    const res = await fetch(`/api/cart-sync?ids=${encodeURIComponent(ids.join(','))}`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    })
    if (!res.ok) return current
    const payload = await res.json()
    const byId = Object.fromEntries((payload.products || []).map((p) => [p.id, p]))

    let changed = false
    const updated = []
    for (const item of current) {
      const fresh = byId[item.id]
      if (!fresh) {
        changed = true
        continue
      }
      const display = resolveVariantDisplay(fresh, item.variant || '')
      const nextMeta = {
        nama: fresh.nama,
        slug: fresh.slug,
        harga: resolveLinePrice(fresh, item.variant || ''),
        motif: display.motif,
        c1: display.c1,
        c2: display.c2,
        foto: display.foto,
        kategori_nama: fresh.kategori_nama || '',
      }
      if (
        !item.meta ||
        item.meta.harga !== nextMeta.harga ||
        item.meta.nama !== nextMeta.nama ||
        item.meta.slug !== nextMeta.slug ||
        item.meta.foto !== nextMeta.foto
      ) {
        changed = true
      }
      updated.push({ ...item, meta: nextMeta })
    }

    if (changed) {
      return writeCart(updated)
    }
    return current
  } catch {
    return current
  }
}
