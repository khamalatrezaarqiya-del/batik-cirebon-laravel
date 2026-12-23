import { Link, usePage } from '@inertiajs/react'
import { useEffect, useRef, useState } from 'react'
import ShopLayout from '../../Layouts/ShopLayout.jsx'
import { useGsapChoreography } from '../../Hooks/useGsapChoreography.js'
import { readLang } from '../../Lib/i18n.js'
import { waLink } from '../../Lib/whatsapp.js'

const WORKSHOP_ADDRESS =
  'Jl. Raya Panembahan No. 52/468, Panembahan, Kec. Plered, Kabupaten Cirebon, Jawa Barat 45154'
const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Jl.+Raya+Panembahan+No.+52%2F468+Panembahan+Plered+Cirebon+45154'
const IG_URL = 'https://www.instagram.com/daffabatikcirebon/'

const COPY = {
  id: {
    pageTitle: 'Profil Usaha',
    heroKicker: 'Profil Usaha · Panembahan, Cirebon',
    heroTitle: 'Rumah Batik Pesisiran Cirebon Sejak Tahun 2000-an',
    heroLead:
      'Batik Daffa adalah rumah produksi batik pesisiran di Kecamatan Plered, Kabupaten Cirebon yang melestarikan corak khas seperti Mega Mendung dan Singaan, memadukan ketekunan pengrajin lokal dengan kebutuhan pasar ritel maupun kemitraan grosir berskala nasional hingga mancanegara.',
    statsAria: 'Ringkasan usaha Batik Daffa',
    stats: [
      {
        value: 'Sejak 2000-an',
        desc: 'Berdiri dan terus memproduksi langsung dari workshop keluarga di Panembahan, Plered.',
      },
      {
        value: '12 Pengrajin Lokal',
        desc: '2 pengrajin cap, 7 sampai 8 pengrajin tulis dan isen-isen, serta 2 bagian pewarnaan dan ngelorot.',
      },
      {
        value: '30-50 Potong / Minggu',
        desc: 'Kapasitas produksi rutin di rumah produksi dengan kendali mutu langsung oleh pemilik.',
      },
      {
        value: 'Rp 55 rb hingga > Rp 10 jt',
        desc: 'Pilihan lengkap mulai selendang batik cap harian hingga kain batik tulis ATBM eksklusif.',
      },
    ],
    storyAlt: 'Kain batik tulis dan cap karya pengrajin Batik Daffa Cirebon',
    storyKicker: 'Identitas dan Rekam Jejak',
    storyTitle: 'Corak Pesisiran Cirebon yang Otentik',
    storyP1:
      'Berbeda dari batik pedalaman, identitas Batik Daffa berakar pada corak pesisiran Cirebon yang ekspresif dan hangat, dengan andalan motif Mega Mendung, Singaan, dan Wadasan. Seluruh tahapan, mulai dari pengecapan, pencantingan isen-isen, pewarnaan, hingga ngelorot, dikerjakan langsung di workshop kami.',
    storyP2:
      'Karya Batik Daffa aktif berpartisipasi dalam pameran kerajinan berskala nasional seperti Inacraft di JCC Jakarta, dipercaya oleh distributor dan tengkulak di Surabaya serta Jawa Tengah, hingga menembus pasar ekspor tidak langsung ke Malaysia dan Myanmar melalui jaringan mitra di Thamrin City.',
    materialsKicker: 'Material Pilihan',
    materialsTitle: 'Empat Jenis Bahan Utama',
    materialsIntro:
      'Setiap kain dipilih sesuai kenyamanan pakai, karakter jatuhnya bahan, serta ketajamannya dalam menyerap warna batik pesisiran.',
    materials: [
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
    ],
    techniquesKicker: 'Proses Pengerjaan',
    techniquesTitle: 'Tiga Teknik Produksi',
    techniquesIntro:
      'Dari batik cap harian yang presisi hingga batik tulis canting tembaga kelas koleksi, seluruh proses berlangsung di rumah produksi kami.',
    techniques: [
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
    ],
    b2bKicker: 'Kemitraan B2B dan Grosir',
    b2bTitle: 'Melayani Distributor, Reseller, Seragam, dan Konsinyasi',
    b2bIntro:
      'Selain melayani pembeli ritel perorangan, Batik Daffa terbuka untuk kerja sama bisnis jangka panjang dengan toko batik, distributor daerah, reseller, maupun pengadaan seragam instansi dan keluarga.',
    b2bPillars: [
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
    ],
    b2bWaText:
      'Halo Admin Batik Daffa, saya ingin berkonsultasi mengenai kemitraan B2B / pemesanan grosir / konsinyasi batik. Bisa dibantu infonya?',
    b2bWaCta: 'Konsultasi Grosir dan B2B via WhatsApp',
    b2bCatalogCta: 'Lihat Katalog Produk',
    locKicker: 'Lokasi Workshop',
    locTitle: 'Kunjungi Rumah Produksi Batik Daffa',
    locNote:
      'Terbuka untuk kunjungan pemilihan kain langsung, diskusi seragam, maupun temu kerja sama distributor.',
    locMapsCta: 'Buka di Google Maps',
    locIgCta: 'Instagram @daffabatikcirebon',
  },
  en: {
    pageTitle: 'About Batik Daffa',
    heroKicker: 'Company Profile · Panembahan, Cirebon',
    heroTitle: 'Coastal Cirebon Batik House Since the 2000s',
    heroLead:
      'Batik Daffa is a family-run coastal batik workshop in Plered, Cirebon Regency preserving signature motifs such as Mega Mendung and Singaan, uniting local artisan craftsmanship with retail elegance and wholesale partnerships across Indonesia and abroad.',
    statsAria: 'Batik Daffa workshop overview',
    stats: [
      {
        value: 'Since the 2000s',
        desc: 'Established and continuously crafted directly at our family workshop in Panembahan, Plered.',
      },
      {
        value: '12 Local Artisans',
        desc: '2 copper-stamp artisans, 7 to 8 hand-drawn canting & detail artisans, and 2 dyeing & wax-removal specialists.',
      },
      {
        value: '30-50 Pieces / Week',
        desc: 'Steady weekly workshop output with direct quality inspection by the owner.',
      },
      {
        value: 'Rp 55k to > Rp 10M',
        desc: 'Complete range from everyday stamped shawls to collector-grade handwoven ATBM batik tulis.',
      },
    ],
    storyAlt: 'Hand-drawn and stamped coastal batik fabrics by Batik Daffa Cirebon artisans',
    storyKicker: 'Identity & Heritage',
    storyTitle: 'Authentic Coastal Cirebonese Motifs',
    storyP1:
      'Distinct from inland court batik, Batik Daffa is rooted in expressive coastal Cirebonese artistry led by Mega Mendung, Singaan, and Wadasan motifs. Every stage, from copper stamping and delicate canting detail to dyeing and wax removal, is completed in-house at our workshop.',
    storyP2:
      'Our collections regularly exhibit at major national craft showcases including Inacraft at JCC Jakarta, supply distributors across Surabaya and Central Java, and reach Malaysia and Myanmar through partner boutiques in Thamrin City.',
    materialsKicker: 'Selected Fabrics',
    materialsTitle: 'Four Signature Materials',
    materialsIntro:
      'Each textile is selected for breathable comfort, graceful drape, and crisp absorption of coastal Cirebonese batik dyes.',
    materials: [
      {
        code: '01',
        name: 'Viscose',
        desc: 'Soft fluid drape, cool on the skin, with a refined sheen. Beloved for shawls, blouses, dresses, and festive attire.',
      },
      {
        code: '02',
        name: 'Doby',
        desc: 'Distinctive woven jacquard texture that lends structured elegance to formal shirts and unstitched lengths.',
      },
      {
        code: '03',
        name: 'ATBM (Handloom Woven)',
        desc: 'Exclusive non-mechanized handwoven textile reserved for collector-grade hand-drawn batik tulis with natural character.',
      },
      {
        code: '04',
        name: 'Cotton',
        desc: 'Breathable, absorbent, and durable. Ideal for daily wear as well as institutional and family uniforms.',
      },
    ],
    techniquesKicker: 'Craftsmanship',
    techniquesTitle: 'Three Production Techniques',
    techniquesIntro:
      'From precise everyday copper-stamped pieces to collector-grade hand-drawn canting works, all stages take place in our own workshop.',
    techniques: [
      {
        code: '01',
        name: 'Pure Hand-Drawn Batik (Tulis)',
        desc: 'Drawn freehand with a copper canting to create one-of-a-kind artistic motifs of heirloom quality.',
      },
      {
        code: '02',
        name: 'Stamped Batik (Cap)',
        desc: 'Crafted with precision copper stamps at accessible pricing, ideal for daily wear, shawls, and uniforms.',
      },
      {
        code: '03',
        name: 'Stamped & Hand-Drawn Combination',
        desc: 'Combines crisp stamped outlines with hand-drawn canting infill details for balanced artistry and value.',
      },
    ],
    b2bKicker: 'B2B & Wholesale Partnerships',
    b2bTitle: 'Serving Distributors, Resellers, Uniforms & Consignment',
    b2bIntro:
      'Alongside individual retail orders, Batik Daffa welcomes long-term partnerships with batik boutiques, regional distributors, resellers, and corporate or family uniform programs.',
    b2bPillars: [
      {
        code: '01',
        title: 'Outright Bulk & Sack Wholesale',
        desc: 'Fulfilling large-scale orders up to multi-sack shipments (approx. 200 pieces per sack) with direct-from-workshop wholesale pricing.',
      },
      {
        code: '02',
        title: 'Consignment Partnerships',
        desc: 'Flexible consignment arrangements available for partner boutiques and resellers upon mutual agreement with Batik Daffa.',
      },
      {
        code: '03',
        title: '50% Down Payment & Quality Warranty',
        desc: 'Large and custom orders may begin with a 50% bank transfer deposit. Regular delivery via JNE, J&T, Tiki, or cargo, backed by size exchange and defect warranty.',
      },
    ],
    b2bWaText:
      'Hello Batik Daffa Admin, I would like to inquire about B2B partnerships, wholesale orders, or consignment terms. Could you please share more details?',
    b2bWaCta: 'Consult Wholesale & B2B on WhatsApp',
    b2bCatalogCta: 'Explore Product Catalog',
    locKicker: 'Workshop Location',
    locTitle: 'Visit the Batik Daffa Workshop',
    locNote:
      'Open for direct fabric selection visits, uniform consultations, and distributor partnership meetings.',
    locMapsCta: 'Open in Google Maps',
    locIgCta: 'Instagram @daffabatikcirebon',
  },
}

export default function About() {
  const { props } = usePage()
  const storeWhatsapp = props?.storeWhatsapp || ''
  const [lang, setLang] = useState(() => readLang())
  const aboutRef = useRef(null)

  useEffect(() => {
    const onLang = () => setLang(readLang())
    window.addEventListener('lang:change', onLang)
    return () => window.removeEventListener('lang:change', onLang)
  }, [])

  useGsapChoreography(aboutRef, [lang])

  const c = COPY[lang] || COPY.id

  return (
    <ShopLayout title={c.pageTitle}>
      <div className="about-page" ref={aboutRef}>
        {/* Centered Editorial Opening */}
        <header className="section about-hero gsap-reveal">
          <span className="editorial-kicker">{c.heroKicker}</span>
          <h1>{c.heroTitle}</h1>
          <p className="about-lead">{c.heroLead}</p>
        </header>

        {/* Hairline Architectural Facts Strip (Zero Boxes) */}
        <section className="section" aria-label={c.statsAria}>
          <div className="about-stats gsap-stagger-parent">
            {c.stats.map((item) => (
              <div key={item.value} className="about-stat gsap-stagger-item">
                <strong>{item.value}</strong>
                <span>{item.desc}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Frameless Editorial Craftsmanship Split */}
        <section className="section about-story">
          <div className="about-story-media gsap-reveal gsap-parallax-media">
            <img src="/images/campaigns/hero-3.jpg" alt={c.storyAlt} loading="lazy" />
          </div>
          <div className="about-story-copy gsap-reveal">
            <span className="editorial-kicker">{c.storyKicker}</span>
            <h2>{c.storyTitle}</h2>
            <p>{c.storyP1}</p>
            <p>{c.storyP2}</p>
          </div>
        </section>

        {/* 4 Materials: Editorial Hairline Index List */}
        <section className="section about-spec-section">
          <div className="about-spec-head gsap-reveal">
            <span className="editorial-kicker">{c.materialsKicker}</span>
            <h2>{c.materialsTitle}</h2>
            <p>{c.materialsIntro}</p>
          </div>
          <ol className="about-spec-list gsap-stagger-parent">
            {c.materials.map((item) => (
              <li key={item.name} className="about-spec-row gsap-stagger-item">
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
          <div className="about-spec-head gsap-reveal">
            <span className="editorial-kicker">{c.techniquesKicker}</span>
            <h2>{c.techniquesTitle}</h2>
            <p>{c.techniquesIntro}</p>
          </div>
          <ol className="about-spec-list gsap-stagger-parent">
            {c.techniques.map((item) => (
              <li key={item.name} className="about-spec-row gsap-stagger-item">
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
            <div className="about-b2b-head gsap-reveal">
              <span className="editorial-kicker">{c.b2bKicker}</span>
              <h2>{c.b2bTitle}</h2>
              <p>{c.b2bIntro}</p>
            </div>

            <div className="about-b2b-grid gsap-stagger-parent">
              {c.b2bPillars.map((item) => (
                <article key={item.title} className="about-b2b-item gsap-stagger-item">
                  <span className="about-spec-num">{item.code}</span>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </article>
              ))}
            </div>

            <div className="about-b2b-actions gsap-reveal">
              <a
                className="button button-lg"
                href={waLink(c.b2bWaText, storeWhatsapp)}
                target="_blank"
                rel="noreferrer"
              >
                {c.b2bWaCta}
              </a>
              <Link className="button ghost button-lg" href="/katalog">
                {c.b2bCatalogCta}
              </Link>
            </div>
          </div>
        </section>

        {/* Open Frameless Workshop Location */}
        <section className="section">
          <div className="about-location gsap-reveal">
            <div className="about-location-copy">
              <span className="editorial-kicker">{c.locKicker}</span>
              <h2>{c.locTitle}</h2>
              <p className="about-address">{WORKSHOP_ADDRESS}</p>
              <p className="muted-text">{c.locNote}</p>
            </div>
            <div className="about-location-actions">
              <a className="button button-lg" href={MAPS_URL} target="_blank" rel="noreferrer">
                {c.locMapsCta}
              </a>
              <a className="button ghost button-lg" href={IG_URL} target="_blank" rel="noreferrer">
                {c.locIgCta}
              </a>
            </div>
          </div>
        </section>
      </div>
    </ShopLayout>
  )
}
