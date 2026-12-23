import { Link, router } from '@inertiajs/react'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import ShopLayout from '../../Layouts/ShopLayout.jsx'
import ProductCard from '../../Components/ProductCard.jsx'
import { useGsapChoreography } from '../../Hooks/useGsapChoreography.js'
import { addToCart } from '../../Lib/cart.js'
import { makeT, readLang } from '../../Lib/i18n.js'

const MOTIFS = [
  { key: 'all', labelKey: 'motif_all' },
  { key: 'mega', id: 'Mega Mendung', en: 'Mega Mendung' },
  { key: 'singaan', id: 'Singaan', en: 'Singaan' },
  { key: 'wadasan', id: 'Wadasan', en: 'Wadasan' },
  { key: 'truntum', id: 'Truntum', en: 'Truntum' },
  { key: 'kawung', id: 'Kawung', en: 'Kawung' },
]

const GENDERS = [
  { key: 'all', labelKey: 'gender_all' },
  { key: 'pria', id: 'Pria', en: 'Men' },
  { key: 'wanita', id: 'Wanita', en: 'Women' },
  { key: 'unisex', id: 'Unisex / Kain', en: 'Unisex / Fabrics' },
]

const BAHANS = [
  { key: 'all', labelKey: 'bahan_all' },
  { key: 'viscose', id: 'Viscose', en: 'Viscose' },
  { key: 'doby', id: 'Doby', en: 'Doby' },
  { key: 'atbm', id: 'ATBM', en: 'ATBM (Handloom)' },
  { key: 'katun', id: 'Katun', en: 'Cotton' },
]

const TEKNIKS = [
  { key: 'all', labelKey: 'teknik_all' },
  { key: 'tulis', id: 'Batik Tulis Murni', en: 'Pure Hand-Drawn Batik' },
  { key: 'cap', id: 'Batik Cap', en: 'Stamped Batik' },
  { key: 'kombinasi', id: 'Kombinasi Cap & Tulis', en: 'Stamped & Hand-Drawn' },
]

const PRICE_RANGES = [
  { key: 'all', labelKey: 'price_all' },
  { key: 'under-200', labelKey: 'price_under_200' },
  { key: '200-500', labelKey: 'price_200_500' },
  { key: '500-2000', labelKey: 'price_500_2000' },
  { key: 'above-2000', labelKey: 'price_above_2000' },
]

const IconFilter = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 6h16M7 12h10M10 18h4" />
  </svg>
)

const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.8-3.8" />
  </svg>
)

const IconClose = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
)

function formatPageLabel(label, lang = 'id') {
  const raw = String(label)
    .replace(/&laquo;/g, '‹')
    .replace(/&raquo;/g, '›')
    .replace(/&amp;/g, '&')
    .trim()

  if (/pagination\.previous|previous|sebelum/i.test(raw)) {
    return lang === 'en' ? '‹ Previous' : '‹ Sebelum'
  }
  if (/pagination\.next|next|berikut|selanjut/i.test(raw)) {
    return lang === 'en' ? 'Next ›' : 'Selanjutnya ›'
  }
  return raw
}

function optionLabel(item, lang, t) {
  if (item.labelKey) return t(item.labelKey)
  return lang === 'en' ? item.en : item.id
}

function categoryName(c, lang, t) {
  if (!c) return ''
  return lang === 'en' && ['kain', 'pakaian', 'aksesoris'].includes(c.slug) ? t(c.slug) : c.nama
}

function FilterGroups({ categories, cat, motif, bahan, teknik, gender, price, stock, setParam, t, lang }) {
  return (
    <div className="filter-groups">
      <div className="filter-group">
        <h3>{t('footer_category')}</h3>
        <div className="filter-options" role="group" aria-label={t('footer_category')}>
          <button
            type="button"
            className={`filter-opt${cat === 'all' ? ' active' : ''}`}
            aria-pressed={cat === 'all'}
            onClick={() => setParam('cat', 'all')}
          >
            <span>{t('all')}</span>
          </button>
          {categories.map((c) => (
            <button
              type="button"
              key={c.slug}
              className={`filter-opt${cat === c.slug ? ' active' : ''}`}
              aria-pressed={cat === c.slug}
              onClick={() => setParam('cat', c.slug)}
            >
              <span>{categoryName(c, lang, t)}</span>
              {typeof c.products_count === 'number' && (
                <span className="filter-opt-count">{c.products_count}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Gender filter placed prominently near the top right under Category */}
      <div className="filter-group">
        <h3>{t('filter_gender')}</h3>
        <div className="filter-options" role="group" aria-label={t('filter_gender')}>
          {GENDERS.map((g) => (
            <button
              type="button"
              key={g.key}
              className={`filter-opt${gender === g.key ? ' active' : ''}`}
              aria-pressed={gender === g.key}
              onClick={() => setParam('gender', g.key)}
            >
              <span>{optionLabel(g, lang, t)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h3>{t('filter_price')}</h3>
        <div className="filter-options" role="group" aria-label={t('filter_price')}>
          {PRICE_RANGES.map((p) => (
            <button
              type="button"
              key={p.key}
              className={`filter-opt${price === p.key ? ' active' : ''}`}
              aria-pressed={price === p.key}
              onClick={() => setParam('price', p.key)}
            >
              <span>{t(p.labelKey)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h3>{t('filter_motif')}</h3>
        <div className="filter-options" role="group" aria-label={t('filter_motif')}>
          {MOTIFS.map((m) => (
            <button
              type="button"
              key={m.key}
              className={`filter-opt${motif === m.key ? ' active' : ''}`}
              aria-pressed={motif === m.key}
              onClick={() => setParam('motif', m.key)}
            >
              <span>{optionLabel(m, lang, t)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h3>{t('filter_bahan')}</h3>
        <div className="filter-options" role="group" aria-label={t('filter_bahan')}>
          {BAHANS.map((b) => (
            <button
              type="button"
              key={b.key}
              className={`filter-opt${bahan === b.key ? ' active' : ''}`}
              aria-pressed={bahan === b.key}
              onClick={() => setParam('bahan', b.key)}
            >
              <span>{optionLabel(b, lang, t)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h3>{t('filter_teknik')}</h3>
        <div className="filter-options" role="group" aria-label={t('filter_teknik')}>
          {TEKNIKS.map((tk) => (
            <button
              type="button"
              key={tk.key}
              className={`filter-opt${teknik === tk.key ? ' active' : ''}`}
              aria-pressed={teknik === tk.key}
              onClick={() => setParam('teknik', tk.key)}
            >
              <span>{optionLabel(tk, lang, t)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h3>{t('filter_stock')}</h3>
        <label className="filter-check">
          <input
            type="checkbox"
            checked={stock === 'in_stock'}
            onChange={(e) => setParam('stock', e.target.checked ? 'in_stock' : 'all')}
          />
          <span>{t('stock_only')}</span>
        </label>
      </div>
    </div>
  )
}

export default function Catalog({ products, categories = [], filters = {} }) {
  const [lang, setLang] = useState(() => readLang())
  const t = makeT(lang)

  const cat = filters.cat || 'all'
  const motif = filters.motif || 'all'
  const bahan = filters.bahan || 'all'
  const teknik = filters.teknik || 'all'
  const gender = filters.gender || 'all'
  const price = filters.price || 'all'
  const stock = filters.stock || 'all'
  const term = filters.term || ''
  const sort = filters.sort || 'new'

  const [searchTerm, setSearchTerm] = useState(term)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const closeDrawerRef = useRef(null)
  const catalogRef = useRef(null)

  useEffect(() => setSearchTerm(term), [term])

  useEffect(() => {
    const onLang = () => setLang(readLang())
    window.addEventListener('lang:change', onLang)
    return () => window.removeEventListener('lang:change', onLang)
  }, [])

  useEffect(() => {
    if (!drawerOpen) return
    const prev = document.activeElement
    closeDrawerRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      if (prev && typeof prev.focus === 'function') prev.focus()
    }
  }, [drawerOpen])

  useGsapChoreography(catalogRef, [cat, term, sort, motif, bahan, teknik, gender, price, stock, products?.data])

  const setParam = (key, value) => {
    const next = {
      cat,
      motif,
      bahan,
      teknik,
      gender,
      price,
      stock,
      q: term,
      sort,
      [key]: value,
    }
    const params = new URLSearchParams()
    if (next.cat && next.cat !== 'all') params.set('cat', next.cat)
    if (next.motif && next.motif !== 'all') params.set('motif', next.motif)
    if (next.bahan && next.bahan !== 'all') params.set('bahan', next.bahan)
    if (next.teknik && next.teknik !== 'all') params.set('teknik', next.teknik)
    if (next.gender && next.gender !== 'all') params.set('gender', next.gender)
    if (next.price && next.price !== 'all') params.set('price', next.price)
    if (next.stock && next.stock !== 'all') params.set('stock', next.stock)
    if (next.q) params.set('q', next.q)
    if (next.sort && next.sort !== 'new') params.set('sort', next.sort)

    const qs = params.toString()
    router.visit(`/katalog${qs ? '?' + qs : ''}`, { preserveState: true, preserveScroll: true })
  }

  const submitSearch = (e) => {
    e.preventDefault()
    setParam('q', searchTerm.trim())
  }

  const resetAll = () => {
    setSearchTerm('')
    setDrawerOpen(false)
    router.visit('/katalog', { preserveState: true })
  }

  const activeFilterCount =
    (cat !== 'all' ? 1 : 0) +
    (motif !== 'all' ? 1 : 0) +
    (bahan !== 'all' ? 1 : 0) +
    (teknik !== 'all' ? 1 : 0) +
    (gender !== 'all' ? 1 : 0) +
    (price !== 'all' ? 1 : 0) +
    (stock !== 'all' ? 1 : 0) +
    (term !== '' ? 1 : 0)

  const activeCatObj = categories.find((c) => c.slug === cat)
  const activeCatName = activeCatObj ? categoryName(activeCatObj, lang, t) : cat
  const activeMotifObj = MOTIFS.find((m) => m.key === motif)
  const activeBahanObj = BAHANS.find((b) => b.key === bahan)
  const activeTeknikObj = TEKNIKS.find((tk) => tk.key === teknik)
  const activeGenderObj = GENDERS.find((g) => g.key === gender)
  const activePriceObj = PRICE_RANGES.find((p) => p.key === price)

  return (
    <ShopLayout title={t('nav_catalog')}>
      <div className="section" ref={catalogRef}>
        <div className="catalog-head">
          <div>
            <h1>{cat !== 'all' ? activeCatName : t('nav_catalog')}</h1>
            <p className="result-count">
              {term ? (
                <>
                  {t('search_result')} “<b>{term}</b>” · <b>{products?.total ?? 0}</b> {t('products_count')}
                </>
              ) : (
                <>
                  <b>{products?.total ?? 0}</b> {t('products_count')}
                </>
              )}
            </p>
          </div>

          <div className="catalog-head-controls">
            <form className="catalog-search" onSubmit={submitSearch} role="search">
              <IconSearch />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t('search_ph')}
                aria-label={t('search')}
              />
              {searchTerm && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => {
                    setSearchTerm('')
                    if (term) setParam('q', '')
                  }}
                  aria-label={lang === 'en' ? 'Clear search' : 'Hapus kata pencarian'}
                >
                  <IconClose />
                </button>
              )}
            </form>

            <button
              type="button"
              className="button ghost mobile-filter-btn"
              onClick={() => setDrawerOpen(true)}
            >
              <IconFilter />
              <span>{t('filter_title')}</span>
              {activeFilterCount > 0 && <span className="filter-badge">{activeFilterCount}</span>}
            </button>

            <div className="sort-wrap">
              <label htmlFor="sort" className="sr-only">{t('sort_label')}</label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => setParam('sort', e.target.value)}
                aria-label={t('sort_label')}
              >
                <option value="new">{t('sort_new')}</option>
                <option value="best">{t('sort_best')}</option>
                <option value="cheap">{t('sort_cheap')}</option>
                <option value="pricey">{t('sort_pricey')}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="catalog-shell">
          <aside className="catalog-sidebar" aria-label={t('filter_title')}>
            <div className="catalog-sidebar-head">
              <h2>{t('filter_title')}</h2>
              {activeFilterCount > 0 && (
                <button type="button" className="text-link inline-btn" onClick={resetAll}>
                  {t('reset_filter')}
                </button>
              )}
            </div>
            <FilterGroups
              categories={categories}
              cat={cat}
              motif={motif}
              bahan={bahan}
              teknik={teknik}
              gender={gender}
              price={price}
              stock={stock}
              setParam={setParam}
              t={t}
              lang={lang}
            />
          </aside>

          <div className="catalog-main">
            {activeFilterCount > 0 && (
              <div className="active-chips" role="region" aria-label={lang === 'en' ? 'Active filters' : 'Filter aktif'}>
                {cat !== 'all' && (
                  <button type="button" className="active-chip" onClick={() => setParam('cat', 'all')}>
                    <span>{activeCatName}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                )}
                {gender !== 'all' && activeGenderObj && (
                  <button type="button" className="active-chip" onClick={() => setParam('gender', 'all')}>
                    <span>{optionLabel(activeGenderObj, lang, t)}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                )}
                {price !== 'all' && activePriceObj && (
                  <button type="button" className="active-chip" onClick={() => setParam('price', 'all')}>
                    <span>{t(activePriceObj.labelKey)}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                )}
                {motif !== 'all' && activeMotifObj && (
                  <button type="button" className="active-chip" onClick={() => setParam('motif', 'all')}>
                    <span>{optionLabel(activeMotifObj, lang, t)}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                )}
                {bahan !== 'all' && activeBahanObj && (
                  <button type="button" className="active-chip" onClick={() => setParam('bahan', 'all')}>
                    <span>{optionLabel(activeBahanObj, lang, t)}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                )}
                {teknik !== 'all' && activeTeknikObj && (
                  <button type="button" className="active-chip" onClick={() => setParam('teknik', 'all')}>
                    <span>{optionLabel(activeTeknikObj, lang, t)}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                )}
                {stock === 'in_stock' && (
                  <button type="button" className="active-chip" onClick={() => setParam('stock', 'all')}>
                    <span>{t('stock_only')}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                )}
                {term !== '' && (
                  <button type="button" className="active-chip" onClick={() => setParam('q', '')}>
                    <span>“{term}”</span>
                    <span aria-hidden="true">×</span>
                  </button>
                )}
                <button type="button" className="text-link inline-btn" onClick={resetAll}>
                  {t('reset_filter')}
                </button>
              </div>
            )}

            {!products?.data?.length ? (
              <div className="empty">
                <p>{t('no_result')}</p>
                <button type="button" className="button" onClick={resetAll}>{t('reset_filter')}</button>
              </div>
            ) : (
              <>
                <div className="grid catalog-grid gsap-stagger-parent">
                  {products.data.map((p, idx) => (
                    <ProductCard key={p.id} product={p} t={t} addToCart={addToCart} index={idx} />
                  ))}
                </div>

                {products.last_page > 1 && (
                  <nav className="pagination" aria-label={lang === 'en' ? 'Catalog pagination' : 'Halaman katalog'}>
                    {products.links.map((l, i) =>
                      l.url === null ? (
                        <span key={i} className="page-item disabled">{formatPageLabel(l.label, lang)}</span>
                      ) : (
                        <Link key={i} href={l.url} className={l.active ? 'page-item active' : 'page-item'}>
                          {formatPageLabel(l.label, lang)}
                        </Link>
                      )
                    )}
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            className="drawer-backdrop"
            onClick={() => setDrawerOpen(false)}
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.aside
              className="drawer-panel filter-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="filter-drawer-title"
              onClick={(e) => e.stopPropagation()}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            >
              <div className="drawer-head">
                <div>
                  <h2 id="filter-drawer-title">{t('filter_title')}</h2>
                  <span className="drawer-sub">{products?.total ?? 0} {t('products_count')}</span>
                </div>
                <button
                  ref={closeDrawerRef}
                  type="button"
                  className="drawer-close"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={lang === 'en' ? 'Close filters' : 'Tutup filter'}
                >
                  <IconClose />
                </button>
              </div>

              <div className="drawer-body">
                <FilterGroups
                  categories={categories}
                  cat={cat}
                  motif={motif}
                  bahan={bahan}
                  teknik={teknik}
                  gender={gender}
                  price={price}
                  stock={stock}
                  setParam={setParam}
                  t={t}
                  lang={lang}
                />
              </div>

              <div className="drawer-foot">
                <div className="drawer-actions">
                  <button type="button" className="button" onClick={() => setDrawerOpen(false)}>
                    {lang === 'en' ? 'Show' : 'Tampilkan'} {products?.total ?? 0} {t('products_count')}
                  </button>
                  {activeFilterCount > 0 && (
                    <button type="button" className="button ghost" onClick={resetAll}>
                      {t('reset_filter')}
                    </button>
                  )}
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </ShopLayout>
  )
}
