import { Link, usePage } from '@inertiajs/react'
import { useEffect, useState } from 'react'
import ShopLayout from '../../Layouts/ShopLayout.jsx'
import { readLang } from '../../Lib/i18n.js'
import { waLink } from '../../Lib/whatsapp.js'

const WORKSHOP_ADDRESS =
  'Jl. Raya Panembahan No. 52/468, Panembahan, Kec. Plered, Kabupaten Cirebon, Jawa Barat 45154'
const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Jl.+Raya+Panembahan+No.+52%2F468+Panembahan+Plered+Cirebon+45154'
const IG_URL = 'https://www.instagram.com/daffabatikcirebon/'

const MATERIALS = [
  {
    code: '01',
    name: 'Viscose',
    desc: 'Jatuh lembut, sejuk, dan berkilau halus. Favorit untuk selendang, blouse, dress, hingga busana kondangan.',
  },
  {
    code: '02',
    name: 'Doby',
    desc: 'Memiliki tekstur tenun timbul khas yang elegan dan berwibawa untuk kemeja formal maupun kain lembaran.',
  },
  {
    code: '03',
    name: 'ATBM (Alat Tenun Bukan Mesin)',
    desc: 'Tenunan tangan eksklusif untuk karya batik tulis murni kelas koleksi dengan karakter serat alami yang istimewa.',
  },
  {
    code: '04',
    name: 'Katun',
    desc: 'Nyaman, menyerap keringat, dan tahan lama. Ideal untuk pemakaian harian maupun seragam instansi.',
  },
]

const TECHNIQUES = [
  {
    code: '01',
    name: 'Batik Tulis Murni',
    desc: 'Digores langsung dengan canting tembaga secara manual untuk menghasilkan motif bernilai seni tinggi dan eksklusif.',
  },
  {
    code: '02',
    name: 'Batik Cap',
    desc: 'Menggunakan cap tembaga presisi dengan harga terjangkau, cocok untuk kebutuhan harian, selendang, maupun seragam.',
  },
  {
    code: '03',
    name: 'Kombinasi Cap & Tulis',
    desc: 'Memadukan kerangka motif cap dengan detail isen-isen canting tembaga untuk keseimbangan keindahan dan nilai.',
  },
]

const B2B_PILLARS = [
  {
    code: '01',
    title: 'Beli Putus dan Grosir Partai Besar',
    desc: 'Melayani pemesanan jumlah banyak hingga skala karungan (sekitar 200 potong per karung) dengan penawaran harga grosir langsung dari rumah produksi.',
  },
  {
    code: '02',
    title: 'Skema Titip Jual (Konsinyasi)',
    desc: 'Tersedia mekanisme kerja sama konsinyasi bagi mitra toko dan reseller sesuai kesepakatan bersama dengan pemilik Batik Daffa.',
  },
  {
    code: '03',
    title: 'Fleksibilitas DP 50% dan Garansi Mutu',
    desc: 'Pesanan bernominal besar maupun custom dapat dimulai dengan DP 50% melalui transfer bank. Pengiriman reguler via JNE, J&T, Tiki atau kargo, dilengkapi garansi tukar ukuran dan cacat produksi.',
  },
]

export default function About() {
  const { props } = usePage()
  const storeWhatsapp = props?.storeWhatsapp || ''
  const [lang, setLang] = useState(() => readLang())

  useEffect(() => {
    const onLang = () => setLang(readLang())
    window.addEventListener('lang:change', onLang)
    return () => window.removeEventListener('lang:change', onLang)
  }, [])

  return (
    <ShopLayout title={lang === 'en' ? 'About Batik Daffa' : 'Profil Usaha'}>
      <div className="about-page">
        {/* Centered Editorial Opening */}
        <header className="section about-hero">
          <span className="editorial-kicker">Profil Usaha · Panembahan, Cirebon</span>
          <h1>Rumah Batik Pesisiran Cirebon Sejak Tahun 2000-an</h1>
          <p className="about-lead">
            Batik Daffa adalah rumah produksi batik pesisiran di Kecamatan Plered, Kabupaten Cirebon yang melestarikan
            corak khas seperti Mega Mendung dan Singaan, memadukan ketekunan pengrajin lokal dengan kebutuhan pasar
            ritel maupun kemitraan grosir berskala nasional hingga mancanegara.
          </p>
        </header>

        {/* Hairline Architectural Facts Strip (Zero Boxes) */}
        <section className="section" aria-label="Ringkasan usaha Batik Daffa">
          <div className="about-stats">
            <div className="about-stat">
              <strong>Sejak 2000-an</strong>
              <span>Berdiri dan terus memproduksi langsung dari workshop keluarga di Panembahan, Plered.</span>
            </div>
            <div className="about-stat">
              <strong>12 Pengrajin Lokal</strong>
              <span>2 pengrajin cap, 7 sampai 8 pengrajin tulis dan isen-isen, serta 2 bagian pewarnaan dan ngelorot.</span>
            </div>
            <div className="about-stat">
              <strong>30-50 Potong / Minggu</strong>
              <span>Kapasitas produksi rutin di rumah produksi dengan kendali mutu langsung oleh pemilik.</span>
            </div>
            <div className="about-stat">
              <strong>Rp 55 rb hingga &gt; Rp 10 jt</strong>
              <span>Pilihan lengkap mulai selendang batik cap harian hingga kain batik tulis ATBM eksklusif.</span>
            </div>
          </div>
        </section>

        {/* Frameless Editorial Craftsmanship Split */}
        <section className="section about-story">
          <div className="about-story-media">
            <img
              src="/images/campaigns/hero-3.jpg"
              alt="Kain batik tulis dan cap karya pengrajin Batik Daffa Cirebon"
              loading="lazy"
            />
          </div>
          <div className="about-story-copy">
            <span className="editorial-kicker">Identitas dan Rekam Jejak</span>
            <h2>Corak Pesisiran Cirebon yang Otentik</h2>
            <p>
              Berbeda dari batik pedalaman, identitas Batik Daffa berakar pada corak pesisiran Cirebon yang ekspresif
              dan hangat, dengan andalan motif Mega Mendung, Singaan, dan Wadasan. Seluruh tahapan, mulai dari
              pengecapan, pencantingan isen-isen, pewarnaan, hingga ngelorot, dikerjakan langsung di workshop kami.
            </p>
            <p>
              Karya Batik Daffa aktif berpartisipasi dalam pameran kerajinan berskala nasional seperti Inacraft di JCC
              Jakarta, dipercaya oleh distributor dan tengkulak di Surabaya serta Jawa Tengah, hingga menembus pasar
              ekspor tidak langsung ke Malaysia dan Myanmar melalui jaringan mitra di Thamrin City.
            </p>
          </div>
        </section>

        {/* 4 Materials: Editorial Hairline Index List */}
        <section className="section about-spec-section">
          <div className="about-spec-head">
            <span className="editorial-kicker">Material Pilihan</span>
            <h2>Empat Jenis Bahan Utama</h2>
            <p>
              Setiap kain dipilih sesuai kenyamanan pakai, karakter jatuhnya bahan, serta ketajamannya dalam menyerap
              warna batik pesisiran.
            </p>
          </div>
          <ol className="about-spec-list">
            {MATERIALS.map((item) => (
              <li key={item.name} className="about-spec-row">
                <span className="about-spec-num">{item.code}</span>
                <div className="about-spec-content">
                  <h3>{item.name}</h3>
                  <p>{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* 3 Production Techniques: Editorial Hairline Index List */}
        <section className="section about-spec-section">
          <div className="about-spec-head">
            <span className="editorial-kicker">Proses Pengerjaan</span>
            <h2>Tiga Teknik Produksi</h2>
            <p>
              Dari batik cap harian yang presisi hingga batik tulis canting tembaga kelas koleksi, seluruh proses
              berlangsung di rumah produksi kami.
            </p>
          </div>
          <ol className="about-spec-list">
            {TECHNIQUES.map((item) => (
              <li key={item.name} className="about-spec-row">
                <span className="about-spec-num">{item.code}</span>
                <div className="about-spec-content">
                  <h3>{item.name}</h3>
                  <p>{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Full-Width Neutral Editorial Band: B2B, Grosir, Reseller & Konsinyasi */}
        <section id="grosir" className="about-b2b-band">
          <div className="container about-b2b-inner">
            <div className="about-b2b-head">
              <span className="editorial-kicker">Kemitraan B2B dan Grosir</span>
              <h2>Melayani Distributor, Reseller, Seragam, dan Konsinyasi</h2>
              <p>
                Selain melayani pembeli ritel perorangan, Batik Daffa terbuka untuk kerja sama bisnis jangka panjang
                dengan toko batik, distributor daerah, reseller, maupun pengadaan seragam instansi dan keluarga.
              </p>
            </div>

            <div className="about-b2b-grid">
              {B2B_PILLARS.map((item) => (
                <article key={item.title} className="about-b2b-item">
                  <span className="about-spec-num">{item.code}</span>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </article>
              ))}
            </div>

            <div className="about-b2b-actions">
              <a
                className="button button-lg"
                href={waLink(
                  'Halo Admin Batik Daffa, saya ingin berkonsultasi mengenai kemitraan B2B / pemesanan grosir / konsinyasi batik. Bisa dibantu infonya?',
                  storeWhatsapp
                )}
                target="_blank"
                rel="noreferrer"
              >
                Konsultasi Grosir dan B2B via WhatsApp
              </a>
              <Link className="button ghost button-lg" href="/katalog">
                Lihat Katalog Produk
              </Link>
            </div>
          </div>
        </section>

        {/* Open Frameless Workshop Location */}
        <section className="section">
          <div className="about-location">
            <div className="about-location-copy">
              <span className="editorial-kicker">Lokasi Workshop</span>
              <h2>Kunjungi Rumah Produksi Batik Daffa</h2>
              <p className="about-address">{WORKSHOP_ADDRESS}</p>
              <p className="muted-text">
                Terbuka untuk kunjungan pemilihan kain langsung, diskusi seragam, maupun temu kerja sama distributor.
              </p>
            </div>
            <div className="about-location-actions">
              <a className="button button-lg" href={MAPS_URL} target="_blank" rel="noreferrer">
                Buka di Google Maps
              </a>
              <a className="button ghost button-lg" href={IG_URL} target="_blank" rel="noreferrer">
                Instagram @daffabatikcirebon
              </a>
            </div>
          </div>
        </section>
      </div>
    </ShopLayout>
  )
}
