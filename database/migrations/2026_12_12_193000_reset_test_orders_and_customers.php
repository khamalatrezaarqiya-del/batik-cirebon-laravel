<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;

return new class extends Migration
{
    public function up(): void
    {
        if (app()->runningUnitTests()) {
            return;
        }

        // 1. Bersihkan seluruh data pesanan uji, item pesanan, dan ulasan uji
        if (Schema::hasTable('reviews')) {
            DB::table('reviews')->delete();
        }
        if (Schema::hasTable('order_items')) {
            DB::table('order_items')->delete();
        }
        if (Schema::hasTable('orders')) {
            DB::table('orders')->delete();
        }

        // 2. Bersihkan bukti pembayaran uji dari media_files & disk (tanpa menyentuh foto produk/banner)
        if (Schema::hasTable('media_files')) {
            DB::table('media_files')->where('path', 'like', 'payment-proofs/%')->delete();
        }
        foreach (['local', 'public'] as $diskName) {
            try {
                $disk = Storage::disk($diskName);
                if ($disk->exists('payment-proofs')) {
                    $disk->deleteDirectory('payment-proofs');
                }
            } catch (Throwable) {
                // ignore
            }
        }

        // 3. Hapus seluruh akun customer (non-admin) & token/sesinya, pertahankan akun admin
        if (Schema::hasTable('users')) {
            $customerIds = DB::table('users')
                ->where('is_admin', false)
                ->pluck('id');

            $customerEmails = DB::table('users')
                ->where('is_admin', false)
                ->pluck('email');

            if ($customerIds->isNotEmpty() && Schema::hasTable('sessions')) {
                DB::table('sessions')->whereIn('user_id', $customerIds)->delete();
            }

            if ($customerEmails->isNotEmpty() && Schema::hasTable('password_reset_tokens')) {
                DB::table('password_reset_tokens')->whereIn('email', $customerEmails)->delete();
            }

            DB::table('users')->where('is_admin', false)->delete();
        }
    }

    public function down(): void
    {
        // Reset data uji satu kali, tidak ada rollback.
    }
};
