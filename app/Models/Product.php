<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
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
            if (blank($product->slug)) {
                $product->slug = static::uniqueSlug($product->nama, $product->id);
            }
            if (blank($product->c1)) {
                $product->c1 = '#6b3d1f';
            }
            if (blank($product->c2)) {
                $product->c2 = '#e6b871';
            }
        });
    }

    public static function uniqueSlug(string $nama, ?int $ignoreId = null): string
    {
        $base = Str::slug($nama) ?: 'produk';
        $slug = $base;
        $i = 2;

        while (static::where('slug', $slug)->when($ignoreId, fn ($q) => $q->whereKeyNot($ignoreId))->exists()) {
            $slug = $base . '-' . $i++;
        }

        return $slug;
    }

    public const VARIANT_TIPE_SUGGESTIONS = [
        'Couple Set',
        'Kemeja Pria',
        'Gamis Wanita',
        'Tunik Wanita',
        'Blouse Wanita',
        'Sarimbit Keluarga',
        'Kain Sarimbit',
    ];

    /**
     * Normalisasi daftar varian motif/tipe agar seragam di katalog, detail produk, dan validasi checkout.
     *
     * @return array<int, array<string, mixed>>
     */
    public function normalizedVariants(): array
    {
        if (! is_array($this->variants)) {
            return [];
        }

        $out = [];
        foreach ($this->variants as $item) {
            if (! is_array($item)) {
                continue;
            }
            $name = trim((string) ($item['name'] ?? ''));
            if ($name === '') {
                continue;
            }
            $rawPrice = isset($item['harga']) ? (int) preg_replace('/\D/', '', (string) $item['harga']) : 0;
            $tipe = trim((string) ($item['tipe'] ?? ''));
            $bahan = trim((string) ($item['bahan'] ?? ''));
            $teknik = trim((string) ($item['teknik'] ?? ''));
            $deskripsi = trim((string) ($item['deskripsi'] ?? ''));

            $out[] = [
                'name' => mb_substr($name, 0, 120),
                'tipe' => $tipe !== '' ? mb_substr($tipe, 0, 60) : null,
                'motif' => filled($item['motif'] ?? null) ? (string) $item['motif'] : ($this->motif ?: 'mega'),
                'bahan' => array_key_exists($bahan, self::BAHAN_OPTIONS) ? $bahan : null,
                'teknik' => array_key_exists($teknik, self::TEKNIK_OPTIONS) ? $teknik : null,
                'deskripsi' => $deskripsi !== '' ? mb_substr($deskripsi, 0, 300) : null,
                'c1' => filled($item['c1'] ?? null) ? (string) $item['c1'] : ($this->c1 ?: '#6b3d1f'),
                'c2' => filled($item['c2'] ?? null) ? (string) $item['c2'] : ($this->c2 ?: '#e6b871'),
                'foto' => filled($item['foto'] ?? null) ? (string) $item['foto'] : null,
                'harga' => $rawPrice > 0 ? $rawPrice : null,
            ];
        }

        return $out;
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

    public function resolveVariantPrice(?string $variantName): int
    {
        $clean = trim((string) $variantName);
        if ($clean === '') {
            return (int) $this->harga;
        }

        foreach ($this->normalizedVariants() as $v) {
            if (mb_strtolower($v['name']) === mb_strtolower($clean) && ($v['harga'] ?? 0) > 0) {
                return (int) $v['harga'];
            }
        }

        return (int) $this->harga;
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function orderItems(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function reviews(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
