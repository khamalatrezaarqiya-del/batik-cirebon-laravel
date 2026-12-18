<?php

use App\Models\Category;
use App\Models\HeroSlide;
use App\Models\Product;
use Database\Seeders\ProductSeeder;
use Database\Seeders\StoreVisualSeeder;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $driver = Schema::getConnection()->getDriverName();

        if ($driver === 'pgsql') {
            DB::statement('ALTER TABLE products DROP CONSTRAINT IF EXISTS products_motif_check');
            DB::statement('ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_method_check');
        }

        Schema::table('products', function (Blueprint $table) {
            $table->string('motif', 40)->default('lainnya')->change();
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->string('payment_method', 40)->default('transfer')->change();
        });

        if (app()->runningUnitTests()) {
            return;
        }

        // Skip seeding before later schema migrations add the products.variants column.
        if (Schema::hasColumn('products', 'variants') && (Product::count() === 0 || Category::count() === 0)) {
            (new ProductSeeder)->run();
        }

        if (HeroSlide::count() === 0) {
            (new StoreVisualSeeder)->run();
        }
    }

    public function down(): void
    {
        // Kolom string tetap dipertahankan agar data motif pesisiran (singaan) & pembayaran (dp50) tetap aman.
    }
};
