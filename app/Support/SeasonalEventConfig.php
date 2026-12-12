<?php

namespace App\Support;

use App\Models\HeroSlide;
use App\Models\SiteSetting;

class SeasonalEventConfig
{
    public const SETTING_KEYS = [
        'event_enabled',
        'event_preset',
        'event_particles',
        'event_ribbon',
        'event_modal',
        'event_modal_image',
        'event_intensity',
        'event_label_id',
        'event_label_en',
        'event_title_id',
        'event_title_en',
        'event_desc_id',
        'event_desc_en',
        'event_cta_id',
        'event_cta_en',
        'event_cta_url',
    ];

    /**
     * @return array<string, array<string, string>>
     */
    public static function presets(): array
    {
        return [
            'ramadan' => [
                'name' => 'Ramadan Kareem',
                'label_id' => 'Ramadan Kareem',
                'label_en' => 'Ramadan Kareem',
                'title_id' => 'Koleksi Spesial Ramadan Batik Daffa',
                'title_en' => 'Batik Daffa Ramadan Collection',
                'desc_id' => 'Tampil santun dan anggun selama bulan suci dengan pilihan busana serta kain batik pesisiran Cirebon.',
                'desc_en' => 'Graceful coastal Cirebonese batik apparel and textiles curated for the holy month.',
                'cta_id' => 'Lihat Koleksi Ramadan',
                'cta_en' => 'Explore Ramadan Edit',
                'cta_url' => '/katalog',
            ],
            'idul_fitri' => [
                'name' => 'Hari Raya Idul Fitri (Lebaran)',
                'label_id' => 'Idul Fitri',
                'label_en' => 'Eid Mubarak',
                'title_id' => 'Selamat Hari Raya Idul Fitri',
                'title_en' => 'Wishing You a Joyous Eid al-Fitr',
                'desc_id' => 'Rayakan momen silaturahmi bersama keluarga dengan seragam dan busana batik pilihan dari Batik Daffa.',
                'desc_en' => 'Celebrate togetherness with tailored batik apparel and matching family pieces from Batik Daffa.',
                'cta_id' => 'Belanja Busana Lebaran',
                'cta_en' => 'Shop Eid Collection',
                'cta_url' => '/katalog?cat=pakaian',
            ],
            'natal' => [
                'name' => 'Natal (Christmas)',
                'label_id' => 'Spesial Natal',
                'label_en' => 'Merry Christmas',
                'title_id' => 'Selamat Hari Natal dan Damai Sejahtera',
                'title_en' => "Season's Greetings from Batik Daffa",
                'desc_id' => 'Hadirkan kehangatan perayaan Natal dengan kain batik tulis dan busana elegan untuk bingkisan maupun acara keluarga.',
                'desc_en' => 'Celebrate Christmas with heirloom hand-drawn batik textiles and refined gifts for loved ones.',
                'cta_id' => 'Lihat Pilihan Kado Natal',
                'cta_en' => 'Explore Festive Gifts',
                'cta_url' => '/katalog',
            ],
            'tahun_baru' => [
                'name' => 'Tahun Baru (New Year)',
                'label_id' => 'Tahun Baru',
                'label_en' => 'New Year',
                'title_id' => 'Selamat Tahun Baru dari Batik Daffa',
                'title_en' => 'Happy New Year from Batik Daffa',
                'desc_id' => 'Awali tahun baru dengan koleksi batik pesisiran terbaru karya pengrajin Panembahan, Cirebon.',
                'desc_en' => 'Begin the new year with freshly crafted coastal batik arrivals from Panembahan, Cirebon.',
                'cta_id' => 'Lihat Koleksi Terbaru',
                'cta_en' => 'Shop New Arrivals',
                'cta_url' => '/katalog?sort=new',
            ],
            'imlek' => [
                'name' => 'Tahun Baru Imlek (Lunar New Year)',
                'label_id' => 'Gong Xi Fa Cai',
                'label_en' => 'Lunar New Year',
                'title_id' => 'Selamat Tahun Baru Imlek',
                'title_en' => 'Gong Xi Fa Cai from Batik Daffa',
                'desc_id' => 'Rayakan kemakmuran dan kebersamaan dengan koleksi batik pesisiran bernuansa merah dan emas khas Cirebon.',
                'desc_en' => 'Celebrate prosperity and renewal with vibrant coastal Cirebonese batik crafted for festive gatherings.',
                'cta_id' => 'Jelajahi Koleksi Imlek',
                'cta_en' => 'Explore Lunar Edit',
                'cta_url' => '/katalog',
            ],
            'kemerdekaan' => [
                'name' => 'HUT RI 17 Agustus (Kemerdekaan)',
                'label_id' => 'Dirgahayu RI',
                'label_en' => 'Independence Day',
                'title_id' => 'Semangat Kemerdekaan dalam Karya Batik',
                'title_en' => 'Celebrating Indonesian Batik Heritage',
                'desc_id' => 'Rayakan Hari Kemerdekaan Indonesia dengan bangga mengenakan batik pesisiran asli karya pengrajin lokal.',
                'desc_en' => "Honor Indonesia's Independence Day in authentic handcrafted Cirebonese batik by local artisans.",
                'cta_id' => 'Belanja Koleksi Nusantara',
                'cta_en' => 'Explore Heritage',
                'cta_url' => '/katalog',
            ],
            'hari_batik' => [
                'name' => 'Hari Batik Nasional (2 Oktober)',
                'label_id' => 'Hari Batik Nasional',
                'label_en' => 'National Batik Day',
                'title_id' => 'Bangga Berbatik Bersama Batik Daffa',
                'title_en' => 'Celebrating Indonesian National Batik Day',
                'desc_id' => 'Peringati Hari Batik Nasional dengan karya batik tulis, cap, dan kombinasi Mega Mendung serta Singaan.',
                'desc_en' => "Honor Indonesia's living heritage with hand-drawn and stamped Mega Mendung and Singaan textiles.",
                'cta_id' => 'Jelajahi Karya Pengrajin',
                'cta_en' => 'Explore Artisan Works',
                'cta_url' => '/katalog',
            ],
            'pameran' => [
                'name' => 'Pameran / Inacraft / Promo Khusus',
                'label_id' => 'Event dan Pameran',
                'label_en' => 'Exhibition & Event',
                'title_id' => 'Kunjungi Batik Daffa di Pameran dan Promo Spesial',
                'title_en' => 'Discover Batik Daffa Special Showcase',
                'desc_id' => 'Nikmati kurasi koleksi eksklusif pameran serta penawaran khusus untuk pemesanan ritel maupun grosir.',
                'desc_en' => 'Explore curated exhibition pieces alongside retail and wholesale highlights directly from our workshop.',
                'cta_id' => 'Lihat Koleksi Pilihan',
                'cta_en' => 'View Curated Edit',
                'cta_url' => '/katalog?sort=best',
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public static function selectOptions(): array
    {
        $options = [];
        foreach (self::presets() as $key => $preset) {
            $options[$key] = $preset['name'];
        }

        return $options;
    }

    public static function sanitizeUrl(?string $url, string $fallback = '/katalog'): string
    {
        $raw = trim((string) $url);
        if ($raw === '') {
            return $fallback;
        }
        if (preg_match('#^(/[^/\\\\].*|/|https://[^\s<>"\']+)$#i', $raw) === 1) {
            return $raw;
        }

        return $fallback;
    }

    /**
     * @return array<string, mixed>
     */
    public static function current(): array
    {
        $rows = SiteSetting::query()
            ->whereIn('key', self::SETTING_KEYS)
            ->pluck('value', 'key');

        $val = static function (string $key, string $default = '') use ($rows): string {
            $v = $rows->get($key);

            return ($v !== null && $v !== '') ? (string) $v : $default;
        };

        $presets = self::presets();
        $presetKey = $val('event_preset', 'ramadan');
        if (! array_key_exists($presetKey, $presets)) {
            $presetKey = 'ramadan';
        }
        $preset = $presets[$presetKey];

        $enabled = $val('event_enabled', '0') === '1';
        $intensity = in_array($val('event_intensity', 'subtle'), ['subtle', 'medium'], true)
            ? $val('event_intensity', 'subtle')
            : 'subtle';

        $rawModalImage = $val('event_modal_image', '');
        $modalImage = $rawModalImage !== ''
            ? HeroSlide::resolveMediaUrl($rawModalImage, '')
            : '';

        return [
            'enabled' => $enabled,
            'preset' => $presetKey,
            'particles' => $val('event_particles', '1') === '1',
            'ribbon' => $val('event_ribbon', '1') === '1',
            'modal' => $val('event_modal', '1') === '1',
            'modal_image' => $modalImage,
            'intensity' => $intensity,
            'label_id' => $val('event_label_id', $preset['label_id']),
            'label_en' => $val('event_label_en', $preset['label_en']),
            'title_id' => $val('event_title_id', $preset['title_id']),
            'title_en' => $val('event_title_en', $preset['title_en']),
            'desc_id' => $val('event_desc_id', $preset['desc_id']),
            'desc_en' => $val('event_desc_en', $preset['desc_en']),
            'cta_id' => $val('event_cta_id', $preset['cta_id']),
            'cta_en' => $val('event_cta_en', $preset['cta_en']),
            'cta_url' => self::sanitizeUrl($val('event_cta_url', $preset['cta_url'])),
        ];
    }
}
