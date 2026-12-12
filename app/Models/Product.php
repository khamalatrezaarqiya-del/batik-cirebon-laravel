<?php

namespace App\Models;

use App\Support\PersistentMedia;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Product extends Model
{
    use HasFactory;

    public const MOTIF_OPTIONS = [
        'mega' => 'Mega Mendung',
        'singaan' => 'Singaan',
        'wadasan' => 'Wadasan',
        'truntum' => 'Truntum',
        'kawung' => 'Kawung',
        'lainnya' => 'Pesisiran Lainnya',
    ];

    public const BAHAN_OPTIONS = [
        'viscose' => 'Viscose',
        'doby' => 'Doby',
        'atbm' => 'ATBM (Tenun Bukan Mesin)',
        'katun' => 'Katun',
    ];

    public const TEKNIK_OPTIONS = [
        'tulis' => 'Batik Tulis Murni',
        'cap' => 'Batik Cap',
        'kombinasi' => 'Kombinasi Cap & Tulis',
    ];

    public const GENDER_OPTIONS = [
        'pria' => 'Pria',
        'wanita' => 'Wanita',
        'unisex' => 'Unisex / Kain',
    ];

    protected $fillable = [
        'category_id', 'nama', 'slug', 'harga', 'motif',
        'bahan', 'teknik', 'gender',
        'c1', 'c2', 'foto', 'variants', 'deskripsi', 'stok', 'is_active',
        'is_best_seller', 'is_new',
    ];

    protected $casts = [
        'harga' => 'integer',
        'stok' => 'integer',
        'variants' => 'array',
        'is_active' => 'boolean',
        'is_best_seller' => 'boolean',
        'is_new' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::saving(function (Product $product) {
            if (blank($product->slug) || preg_match('/\s/', (string) $product->slug)) {
                $source = filled($product->slug) ? (string) $product->slug : (string) $product->nama;
                $product->slug = static::uniqueSlug($source, $product->id);
            }
            if (blank($product->c1)) {
                $product->c1 = '#6b3d1f';
            }
            if (blank($product->c2)) {
                $product->c2 = '#e6b871';
            }

            // Jika semua varian memiliki stok masing-masing, sinkronkan stok total produk otomatis
            $norm = $product->normalizedVariants();
            if (count($norm) > 0 && collect($norm)->every(fn (array $v) => $v['stok'] !== null)) {
                $product->stok = (int) collect($norm)->sum('stok');
            }
        });

        static::saved(function (Product $product) {
            PersistentMedia::remember($product->foto);
            foreach ($product->normalizedVariants() as $v) {
                PersistentMedia::remember($v['foto'] ?? null);
            }
        });
    }

    public static function uniqueSlug(string $nama, ?int $ignoreId = null): string
    {
        $base = Str::slug($nama) ?: 'produk';
        $slug = $base;
        $i = 2;

        while (static::where('slug', $slug)->when($ignoreId, fn ($q) => $q->whereKeyNot($ignoreId))->exists()) {
            $slug = $base.'-'.$i++;
        }

        return $slug;
    }

    public const VARIANT_TIPE_SUGGESTIONS = [
        'Sarung, Selendang & Pola Kemeja',
        'Tanpa Pola Kemeja (Sarung & Selendang)',
        'Kain Lembaran',
        'Couple Set',
        'Kemeja Pria',
        'Gamis Wanita',
        'Tunik Wanita',
        'Sarimbit Keluarga',
    ];

    /**
     * Normalisasi daftar varian motif/peruntukan agar seragam dan unik di katalog, keranjang, dan checkout.
     *
     * @return array<int, array<string, mixed>>
     */
    public function normalizedVariants(): array
    {
        if (! is_array($this->variants)) {
            return [];
        }

        $raw = [];
        foreach ($this->variants as $origIndex => $item) {
            if (! is_array($item)) {
                continue;
            }
            $name = trim((string) ($item['name'] ?? ''));
            if ($name === '') {
                continue;
            }
            $rawPrice = isset($item['harga']) ? (int) preg_replace('/\D/', '', (string) $item['harga']) : 0;
            $hasStok = array_key_exists('stok', $item) && $item['stok'] !== null && $item['stok'] !== '';
            $stok = $hasStok ? max(0, (int) $item['stok']) : null;
            $tipe = trim((string) ($item['tipe'] ?? ''));
            $bahan = trim((string) ($item['bahan'] ?? ''));
            $teknik = trim((string) ($item['teknik'] ?? ''));
            $deskripsi = trim((string) ($item['deskripsi'] ?? ''));

            $baseLabel = $tipe !== '' && ! str_starts_with(mb_strtolower($name), mb_strtolower($tipe))
                ? "{$tipe} - {$name}"
                : $name;

            $raw[] = [
                'orig_index' => $origIndex,
                'name' => mb_substr($name, 0, 120),
                'full_name' => mb_substr($baseLabel, 0, 120),
                'tipe' => $tipe !== '' ? mb_substr($tipe, 0, 60) : null,
                'motif' => filled($item['motif'] ?? null) ? (string) $item['motif'] : ($this->motif ?: 'lainnya'),
                'bahan' => array_key_exists($bahan, self::BAHAN_OPTIONS) ? $bahan : null,
                'teknik' => array_key_exists($teknik, self::TEKNIK_OPTIONS) ? $teknik : null,
                'deskripsi' => $deskripsi !== '' ? mb_substr($deskripsi, 0, 300) : null,
                'c1' => filled($item['c1'] ?? null) ? (string) $item['c1'] : ($this->c1 ?: '#6b3d1f'),
                'c2' => filled($item['c2'] ?? null) ? (string) $item['c2'] : ($this->c2 ?: '#e6b871'),
                'foto' => filled($item['foto'] ?? null) ? (string) $item['foto'] : null,
                'harga' => $rawPrice > 0 ? $rawPrice : null,
                'stok' => $stok,
            ];
        }

        // Pastikan setiap varian punya label unik meski admin memberi nama sama pada beberapa foto
        $counts = [];
        foreach ($raw as $v) {
            $k = mb_strtolower($v['full_name']);
            $counts[$k] = ($counts[$k] ?? 0) + 1;
        }

        $seen = [];
        foreach ($raw as &$v) {
            $k = mb_strtolower($v['full_name']);
            if (($counts[$k] ?? 0) > 1) {
                $seen[$k] = ($seen[$k] ?? 0) + 1;
                $suffix = ' #'.$seen[$k];
                $v['name'] = mb_substr($v['name'], 0, 120 - strlen($suffix)).$suffix;
                $v['full_name'] = mb_substr($v['full_name'], 0, 120 - strlen($suffix)).$suffix;
            }
        }
        unset($v);

        return $raw;
    }

    /** Menentukan apakah produk memerlukan pilihan ukuran busana (S-XXL), termasuk kategori Sarimbit/Couple. */
    public function needsSizeSelection(): bool
    {
        $catSlug = mb_strtolower((string) ($this->category?->slug ?? ''));
        $catName = mb_strtolower((string) ($this->category?->nama ?? ''));

        if ($catSlug === 'pakaian') {
            return true;
        }

        if (in_array($catSlug, ['kain', 'aksesoris'], true)) {
            return false;
        }

        $haystack = trim($catSlug.' '.$catName.' '.mb_strtolower((string) $this->nama));

        return preg_match('/\b(pakaian|sarimbit|couple|busana|baju|kemeja|gamis|dress|tunik|blouse|kebaya|hem|outer)\b/u', $haystack) === 1;
    }

    /**
     * Cocokkan nama varian dari klien terhadap varian resmi di DB secara ketat.
     *
     * @return array{orig_index: int|string, name: string, full_name: string, price: int, stok: int|null}|null
     */
    public function resolveCanonicalVariant(?string $variantName): ?array
    {
        $clean = trim((string) $variantName);
        if ($clean === '') {
            return null;
        }

        $needle = mb_strtolower($clean);
        foreach ($this->normalizedVariants() as $v) {
            $matchesFull = mb_strtolower($v['full_name']) === $needle;
            $matchesShort = mb_strtolower($v['name']) === $needle;
            if ($matchesFull || $matchesShort) {
                return [
                    'orig_index' => $v['orig_index'],
                    'name' => $v['name'],
                    'full_name' => $v['full_name'],
                    'price' => ($v['harga'] ?? 0) > 0 ? (int) $v['harga'] : (int) $this->harga,
                    'stok' => $v['stok'],
                ];
            }
        }

        return null;
    }

    public function resolveVariantPrice(?string $variantName): int
    {
        $matched = $this->resolveCanonicalVariant($variantName);

        return $matched ? $matched['price'] : (int) $this->harga;
    }

    /**
     * Kurangi atau pulihkan stok secara aman untuk varian spesifik (bila memakai stok per motif)
     * atau stok utama produk (bila memakai stok bersama). Dipanggil dalam transaksi dengan lockForUpdate().
     */
    public function adjustStock(?string $variantName, int $delta): void
    {
        $matched = filled($variantName) ? $this->resolveCanonicalVariant($variantName) : null;

        if ($matched !== null && $matched['stok'] !== null && is_array($this->variants)) {
            $variants = $this->variants;
            $idx = $matched['orig_index'];
            if (isset($variants[$idx]) && is_array($variants[$idx])) {
                $variants[$idx]['stok'] = max(0, (int) $matched['stok'] + $delta);
                $this->variants = $variants;

                // Sinkronkan stok total bila semua varian memiliki stok per motif
                $norm = $this->normalizedVariants();
                if (count($norm) > 0 && collect($norm)->every(fn (array $v) => $v['stok'] !== null)) {
                    $this->stok = (int) collect($norm)->sum('stok');
                }
                $this->save();

                return;
            }
        }

        $this->stok = max(0, (int) $this->stok + $delta);
        $this->save();
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
