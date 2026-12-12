<?php

namespace App\Support;

use App\Models\MediaFile;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

/**
 * Mencadangkan file unggahan disk 'public' ke database persisten (media_files)
 * agar foto produk, banner, kategori, dan bukti pembayaran tidak hilang saat
 * kontainer cloud (seperti Laravel Cloud tanpa bucket S3/R2) melakukan redeploy.
 */
class PersistentMedia
{
    private const ALLOWED_IMAGE_MIMES = [
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png' => 'image/png',
        'webp' => 'image/webp',
        'gif' => 'image/gif',
        'avif' => 'image/avif',
    ];

    private const MAX_BYTES = 6 * 1024 * 1024;

    public static function normalizePath(?string $path): ?string
    {
        if (! filled($path)) {
            return null;
        }

        $trimmed = trim((string) $path);
        if (Str::startsWith($trimmed, ['http://', 'https://', 'data:', 'blob:'])) {
            return null;
        }

        if (str_starts_with($trimmed, '/storage/')) {
            $trimmed = substr($trimmed, strlen('/storage/'));
        } elseif (str_starts_with($trimmed, '/')) {
            // Aset statis di public/images/... tidak perlu dicadangkan ke DB
            return null;
        }

        $clean = ltrim(str_replace('\\', '/', $trimmed), '/');
        if ($clean === '' || str_contains($clean, "\0") || str_contains($clean, '..') || preg_match('#(^|/)\.#', $clean)) {
            return null;
        }

        return mb_substr($clean, 0, 255);
    }

    /** Simpan salinan file dari disk public/local ke tabel media_files (idempoten). */
    public static function remember(?string $path, string $diskName = 'public'): void
    {
        $clean = self::normalizePath($path);
        if ($clean === null) {
            return;
        }

        $ext = strtolower(pathinfo($clean, PATHINFO_EXTENSION));
        if (! isset(self::ALLOWED_IMAGE_MIMES[$ext])) {
            return;
        }

        try {
            $disk = Storage::disk($diskName);
            if (! $disk->exists($clean) && $diskName !== 'public' && Storage::disk('public')->exists($clean)) {
                $disk = Storage::disk('public');
            }
            if (! $disk->exists($clean)) {
                return;
            }

            $bytes = $disk->get($clean);
            if (! is_string($bytes) || $bytes === '' || strlen($bytes) > self::MAX_BYTES) {
                return;
            }

            if (! Schema::hasTable('media_files')) {
                return;
            }

            $mime = self::ALLOWED_IMAGE_MIMES[$ext];
            if (function_exists('finfo_open')) {
                $finfo = @finfo_open(FILEINFO_MIME_TYPE);
                if ($finfo) {
                    $detected = @finfo_buffer($finfo, $bytes);
                    @finfo_close($finfo);
                    if (is_string($detected) && str_starts_with($detected, 'image/') && $detected !== 'image/svg+xml') {
                        $mime = $detected;
                    }
                }
            }

            MediaFile::updateOrCreate(
                ['path' => $clean],
                [
                    'mime_type' => $mime,
                    'size' => strlen($bytes),
                    'data_base64' => base64_encode($bytes),
                ],
            );
        } catch (Throwable) {
            // Jangan gagalkan penyimpanan model utama jika sinkronisasi cadangan sedang terkendala
        }
    }

    /**
     * Ambil file dari database persisten saat tidak ada di disk ephemeral,
     * lalu pulihkan kembali ke disk public sebagai cache lokal.
     *
     * @return array{bytes: string, mime: string}|null
     */
    public static function fetchAndRestore(string $cleanPath, string $diskName = 'public'): ?array
    {
        $clean = self::normalizePath($cleanPath);
        if ($clean === null) {
            return null;
        }

        try {
            if (! Schema::hasTable('media_files')) {
                return null;
            }

            $record = MediaFile::where('path', $clean)->first();
            if (! $record || ! filled($record->data_base64)) {
                return null;
            }

            $bytes = base64_decode($record->data_base64, true);
            if ($bytes === false || $bytes === '') {
                return null;
            }

            try {
                Storage::disk($diskName)->put($clean, $bytes);
            } catch (Throwable) {
                // Tetap layani langsung dari memori bila filesystem read-only
            }

            return [
                'bytes' => $bytes,
                'mime' => $record->mime_type ?: 'application/octet-stream',
            ];
        } catch (Throwable) {
            return null;
        }
    }

    public static function forget(?string $path): void
    {
        $clean = self::normalizePath($path);
        if ($clean === null) {
            return;
        }

        try {
            if (Schema::hasTable('media_files')) {
                MediaFile::where('path', $clean)->delete();
            }
        } catch (Throwable) {
            // ignore
        }
    }
}
