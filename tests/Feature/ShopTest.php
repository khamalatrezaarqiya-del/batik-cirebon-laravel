<?php

namespace Tests\Feature;

use App\Filament\Resources\OrderResource;
use App\Filament\Resources\ProductResource;
use App\Models\Category;
use App\Models\HeroSlide;
use App\Models\Order;
use App\Models\Product;
use App\Models\SiteSetting;
use App\Models\User;
use App\Support\SeasonalEventConfig;
use Database\Seeders\DatabaseSeeder;
use Filament\Facades\Filament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ShopTest extends TestCase
{
    use RefreshDatabase;

    private function seedSampleProduct(array $overrides = []): Product
    {
        $cat = Category::firstOrCreate(['slug' => 'pakaian'], ['nama' => 'Pakaian']);

        return Product::create(array_merge([
            'category_id' => $cat->id,
            'nama' => 'Kemeja Mega Mendung Daffa',
            'slug' => 'kemeja-mega-mendung-daffa',
            'harga' => 350000,
            'motif' => 'mega',
            'c1' => '#4a2c16',
            'c2' => '#e6b871',
            'foto' => 'products/sample.jpg',
            'stok' => 5,
            'is_active' => true,
        ], $overrides));
    }

    public function test_home_includes_normalized_product_cards_with_kategori_and_storage_url(): void
    {
        $this->seedSampleProduct();

        $response = $this->get('/');
        $response->assertStatus(200);
        $response->assertSee('<title inertia>Batik Daffa</title>', false);
        $response->assertSee('&quot;kategori&quot;:&quot;pakaian&quot;', false);
        $response->assertSee('\/storage\/products\/sample.jpg', false);
    }

    public function test_orders_page_loads_and_tracks_order_code(): void
    {
        $product = $this->seedSampleProduct();

        $checkout = $this->post('/checkout', [
            'recipient_name' => 'Budi Santoso',
            'phone' => '081234567890',
            'shipping_address' => 'Jl. Trusmi Kulon No. 10, Cirebon',
            'payment_method' => 'transfer',
            'items' => [
                ['product_id' => $product->id, 'size' => 'L', 'qty' => 2],
            ],
        ]);

        $order = Order::firstOrFail();
        $checkout->assertRedirect(route('order.show', ['orderCode' => $order->order_code, 'new' => 1]));

        // Stok otomatis berkurang 5 -> 3
        $this->assertEquals(3, $product->fresh()->stok);

        // Halaman /pesanan tidak 404 dan bisa melacak kode pesanan
        $this->get('/pesanan')->assertStatus(200);
        $this->get('/pesanan?code='.$order->order_code)
            ->assertStatus(200)
            ->assertSee($order->order_code);
    }

    public function test_checkout_rejects_quantity_exceeding_stock(): void
    {
        $product = $this->seedSampleProduct(['stok' => 2]);

        $response = $this->post('/checkout', [
            'recipient_name' => 'Siti',
            'phone' => '081234567890',
            'shipping_address' => 'Cirebon',
            'payment_method' => 'transfer',
            'items' => [
                ['product_id' => $product->id, 'size' => 'M', 'qty' => 4],
            ],
        ]);

        $response->assertSessionHasErrors('items');
        $this->assertEquals(2, $product->fresh()->stok);
    }

    public function test_order_recalculates_grand_total_when_shipping_cost_updated(): void
    {
        $order = Order::create([
            'order_code' => 'ORD-TEST01',
            'recipient_name' => 'Ani',
            'phone' => '081234567890',
            'shipping_address' => 'Cirebon',
            'payment_method' => 'transfer',
            'subtotal' => 250000,
            'shipping_cost' => 0,
            'grand_total' => 250000,
            'status' => 'baru',
        ]);

        $order->update(['shipping_cost' => 25000]);

        $this->assertEquals(275000, $order->fresh()->grand_total);
    }

    public function test_only_admin_can_access_filament_panel(): void
    {
        $panel = Filament::getPanel('admin');
        $buyer = User::factory()->create(['is_admin' => false]);
        $admin = User::factory()->create(['is_admin' => true]);

        $this->assertFalse($buyer->canAccessPanel($panel));
        $this->assertTrue($admin->canAccessPanel($panel));
    }

    public function test_catalog_supports_price_stock_filters_and_best_sort(): void
    {
        $cheap = $this->seedSampleProduct([
            'nama' => 'Selendang Murah',
            'slug' => 'selendang-murah',
            'harga' => 120000,
            'stok' => 4,
        ]);
        $soldOut = $this->seedSampleProduct([
            'nama' => 'Kemeja Habis',
            'slug' => 'kemeja-habis',
            'harga' => 420000,
            'stok' => 0,
        ]);

        $this->get('/katalog?price=under-200')
            ->assertStatus(200)
            ->assertSee($cheap->nama)
            ->assertDontSee($soldOut->nama);

        $this->get('/katalog?stock=in_stock&sort=best')
            ->assertStatus(200)
            ->assertSee($cheap->nama)
            ->assertDontSee($soldOut->nama);
    }

    public function test_admin_dashboard_pages_render_and_sync_prices_and_new_products_to_web(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $cat = Category::firstOrCreate(['slug' => 'kain'], ['nama' => 'Kain']);

        $this->actingAs($admin, 'admin')
            ->get('/admin')
            ->assertStatus(200)
            ->assertSee('Tambah Produk Cepat ke Katalog Web')
            ->assertSee('Kelola Cepat Harga');

        // Sesi admin terpisah dari sesi pelanggan: halaman /login pelanggan tetap bisa diakses (tidak dianggap login pelanggan)
        $this->actingAs($admin, 'admin')
            ->get('/login')
            ->assertStatus(200);

        $this->actingAs($admin, 'admin')->get('/admin/products')->assertStatus(200);
        $this->actingAs($admin, 'admin')->get('/admin/products/create')->assertStatus(200);
        $this->actingAs($admin, 'admin')->get('/admin/categories')->assertStatus(200);
        $this->actingAs($admin, 'admin')->get('/admin/orders')->assertStatus(200);
        $this->actingAs($admin, 'admin')->get('/admin/hero-slides')->assertStatus(200);
        $this->actingAs($admin, 'admin')->get('/admin/tampilan-toko')->assertStatus(200);
        $this->actingAs($admin, 'admin')->get('/admin/pengaturan-pembayaran')->assertStatus(200);

        // Pengaturan rekening & QRIS tampil langsung di checkout
        SiteSetting::setValue('pay_bank_account', '9988 7766 55');
        $this->get('/checkout')
            ->assertStatus(200)
            ->assertSee('9988 7766 55');

        // Slide hero & banner kustom dari admin langsung tampil di Beranda
        HeroSlide::create([
            'title' => 'Kampanye Batik Daffa 2026',
            'description' => 'Koleksi eksklusif langsung dari admin.',
            'cta_label' => 'Lihat Sekarang',
            'cta_url' => '/katalog',
            'image' => 'banners/custom-hero.jpg',
            'sort_order' => 1,
            'is_active' => true,
        ]);
        SiteSetting::setValue('featured_title', 'Koleksi Spesial Admin');
        SiteSetting::setValue('featured_image', 'banners/custom-featured.jpg');

        $this->get('/')
            ->assertStatus(200)
            ->assertSee('Kampanye Batik Daffa 2026')
            ->assertSee('\/storage\/banners\/custom-hero.jpg', false)
            ->assertSee('Koleksi Spesial Admin')
            ->assertSee('\/storage\/banners\/custom-featured.jpg', false);

        $product = Product::create([
            'category_id' => $cat->id,
            'nama' => 'Batik Tulis Daffa Eksklusif',
            'slug' => 'batik-tulis-daffa-eksklusif',
            'harga' => 450000,
            'motif' => 'mega',
            'c1' => '#6b3d1f',
            'c2' => '#e6b871',
            'stok' => 7,
            'is_active' => true,
            'is_best_seller' => true,
            'is_new' => true,
        ]);

        // Langsung tampil di beranda, katalog sesuai kategori (beserta label Best Seller & Baru), dan API sinkron harga
        $this->get('/')
            ->assertStatus(200)
            ->assertSee($product->nama)
            ->assertSee('&quot;is_best_seller&quot;:true', false)
            ->assertSee('&quot;is_new&quot;:true', false);
        $this->get('/katalog?cat=kain')
            ->assertStatus(200)
            ->assertSee($product->nama)
            ->assertSee('&quot;is_best_seller&quot;:true', false)
            ->assertSee('&quot;is_new&quot;:true', false);
        $this->getJson("/api/cart-sync?ids={$product->id}")
            ->assertOk()
            ->assertJsonPath('products.0.harga', 450000);

        // Update harga di admin langsung sinkron ke web & cart-sync API
        $product->update(['harga' => 495000]);

        $this->get('/produk/'.$product->slug)
            ->assertStatus(200)
            ->assertSee('495000');

        $this->getJson("/api/cart-sync?ids={$product->id}")
            ->assertOk()
            ->assertJsonPath('products.0.harga', 495000);

        // Route /storage/{path} menyajikan file foto yang sudah terupload di disk public
        Storage::disk('public')->put('products/test-sync.txt', 'ok');
        $this->get('/storage/products/test-sync.txt')->assertStatus(200);
        Storage::disk('public')->delete('products/test-sync.txt');
    }

    public function test_customer_can_confirm_order_completed_and_submit_star_review(): void
    {
        $product = $this->seedSampleProduct();

        $this->post('/checkout', [
            'recipient_name' => 'Rina Kartika',
            'phone' => '081234567890',
            'shipping_address' => 'Cirebon',
            'payment_method' => 'transfer',
            'items' => [
                ['product_id' => $product->id, 'size' => 'M', 'qty' => 1],
            ],
        ]);

        $order = Order::firstOrFail();
        $order->update(['status' => 'dikirim']);

        // Konsumen konfirmasi pesanan selesai
        $this->post("/pesanan/{$order->order_code}/selesai")
            ->assertRedirect(route('order.show', $order->order_code));

        $this->assertEquals('selesai', $order->fresh()->status);

        // Konsumen kirim bintang & ulasan
        $this->post("/pesanan/{$order->order_code}/ulasan", [
            'rating' => 5,
            'comment' => 'Kain halus dan motif Mega Mendung sangat rapi.',
        ])->assertRedirect(route('order.show', $order->order_code));

        $this->assertDatabaseHas('reviews', [
            'order_id' => $order->id,
            'product_id' => $product->id,
            'rating' => 5,
            'comment' => 'Kain halus dan motif Mega Mendung sangat rapi.',
        ]);

        // Ulasan tampil di halaman detail produk
        $this->get("/produk/{$product->slug}")
            ->assertStatus(200)
            ->assertSee('Kain halus dan motif Mega Mendung sangat rapi.');
    }

    public function test_database_seeder_is_idempotent_for_production_deploys(): void
    {
        $this->seed(DatabaseSeeder::class);

        $first = Product::orderBy('id')->firstOrFail();
        $first->update(['harga' => 999000]);

        // Menjalankan seeder ulang tidak menimpa perubahan harga admin dan tidak menduplikasi data
        $this->seed(DatabaseSeeder::class);

        $this->assertEquals(999000, $first->fresh()->harga);
        $this->assertEquals(26, Product::count());
        $this->assertEquals(8, Product::where('is_best_seller', true)->count());
        $this->assertEquals(4, Product::where('is_new', true)->count());
        $this->assertEquals(3, HeroSlide::count());
        $this->assertEquals(3, Category::count());
    }

    public function test_company_profile_warranty_batik_filters_dp50_toggles_and_admin_nota(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        $this->get('/tentang')->assertStatus(200)->assertSee('Shop\/About', false);
        $this->get('/bantuan/garansi')->assertStatus(200)->assertSee('garansi');

        $atbm = $this->seedSampleProduct([
            'nama' => 'Kain ATBM Singaan Eksklusif',
            'slug' => 'kain-atbm-singaan-eksklusif',
            'harga' => 3500000,
            'motif' => 'singaan',
            'bahan' => 'atbm',
            'teknik' => 'tulis',
            'gender' => 'pria',
            'stok' => 3,
        ]);

        $this->get('/katalog?motif=singaan&bahan=atbm&teknik=tulis&gender=pria&price=above-2000')
            ->assertStatus(200)
            ->assertSee($atbm->nama);

        // Toggle QRIS ON dan COD OFF dari pengaturan admin langsung tercermin di Checkout
        SiteSetting::setValue('pay_qris_enabled', '1');
        SiteSetting::setValue('pay_cod_enabled', '0');

        $this->get('/checkout')
            ->assertStatus(200)
            ->assertSee('&quot;ewallet&quot;:true', false)
            ->assertSee('&quot;cod&quot;:false', false);

        // Checkout dengan metode DP 50% & ukuran XXL berhasil
        $this->post('/checkout', [
            'recipient_name' => 'Hendra',
            'phone' => '081234567890',
            'shipping_address' => 'Jl. Raya Panembahan, Cirebon',
            'payment_method' => 'dp50',
            'items' => [
                ['product_id' => $atbm->id, 'size' => 'XXL', 'qty' => 1],
            ],
        ])->assertRedirect();

        $order = Order::latest('id')->firstOrFail();
        $this->assertEquals('dp50', $order->payment_method);

        // Cetak nota hanya bisa diakses oleh admin
        $this->get("/admin-nota/{$order->id}")->assertRedirect();
        $this->actingAs($admin, 'admin')
            ->get("/admin-nota/{$order->id}")
            ->assertStatus(200)
            ->assertSee($order->order_code)
            ->assertSee('Nominal DP 50%');
    }

    public function test_seasonal_event_admin_controls_sync_and_sanitize_urls(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        // Halaman admin Event & Hari Besar hanya dapat diakses admin
        $this->get('/admin/event-hari-besar')->assertRedirect();
        $this->actingAs($admin, 'admin')
            ->get('/admin/event-hari-besar')
            ->assertStatus(200)
            ->assertSee('Overlay Event &amp; Hari Besar', false);

        // Aktifkan preset Natal + foto popup manual + cek sanitasi URL berbahaya
        SiteSetting::setValue('event_enabled', '1');
        SiteSetting::setValue('event_preset', 'natal');
        SiteSetting::setValue('event_particles', '1');
        SiteSetting::setValue('event_ribbon', '1');
        SiteSetting::setValue('event_modal', '1');
        SiteSetting::setValue('event_modal_image', 'events/natal-banner.jpg');
        SiteSetting::setValue('event_cta_url', 'javascript:alert(1)');

        $resolved = SeasonalEventConfig::current();
        $this->assertTrue($resolved['enabled']);
        $this->assertSame('natal', $resolved['preset']);
        $this->assertSame('/storage/events/natal-banner.jpg', $resolved['modal_image']);
        $this->assertSame('/katalog', $resolved['cta_url']);

        // Pastikan prop seasonalEvent langsung tersinkron ke halaman toko web
        $this->get('/')
            ->assertStatus(200)
            ->assertSee('&quot;seasonalEvent&quot;:{&quot;enabled&quot;:true,&quot;preset&quot;:&quot;natal&quot;', false)
            ->assertSee('natal-banner.jpg', false);
    }

    public function test_payment_proof_gate_admin_badge_and_strict_shipped_completion(): void
    {
        Storage::fake('local');

        $product = $this->seedSampleProduct(['stok' => 5]);

        $this->post('/checkout', [
            'recipient_name' => 'Budi Santoso',
            'phone' => '081234567890',
            'shipping_address' => 'Jl. Raya Panembahan No. 52, Cirebon',
            'payment_method' => 'transfer',
            'items' => [['product_id' => $product->id, 'size' => 'L', 'qty' => 1]],
        ])->assertRedirect();

        $order = Order::firstOrFail();

        // 1. Pesanan transfer belum dibayar TIDAK masuk notifikasi antrean konfirmasi admin
        $this->assertSame('pending', $order->payment_status);
        $this->assertNull(OrderResource::getNavigationBadge());

        // 2. Pembeli tidak bisa mengirim konfirmasi bayar tanpa foto bukti pembayaran
        $this->post("/pesanan/{$order->order_code}/bukti-bayar", [])
            ->assertSessionHasErrors('proof');
        $this->assertSame('pending', $order->fresh()->payment_status);

        // 3. Setelah pembeli mengunggah foto bukti bayar, status berubah 'submitted' & masuk badge admin
        $proofFile = UploadedFile::fake()->image('bukti-transfer.jpg', 600, 800);
        $this->post("/pesanan/{$order->order_code}/bukti-bayar", ['proof' => $proofFile])
            ->assertRedirect(route('order.show', $order->order_code));

        $order->refresh();
        $this->assertSame('submitted', $order->payment_status);
        $this->assertNotNull($order->payment_proof);
        $this->assertNotNull($order->payment_submitted_at);
        Storage::disk('local')->assertExists($order->payment_proof);
        $this->assertSame('1', OrderResource::getNavigationBadge());

        // 4. Saat status masih 'diproses', konsumen TIDAK BOLEH bisa mengonfirmasi pesanan diterima
        $order->update(['payment_status' => 'paid', 'status' => 'diproses']);
        $this->post("/pesanan/{$order->order_code}/selesai")
            ->assertSessionHasErrors('status');
        $this->assertSame('diproses', $order->fresh()->status);

        // 5. Baru setelah admin mengubah status ke 'dikirim', konsumen dapat mengonfirmasi diterima
        $order->update(['status' => 'dikirim']);
        $this->post("/pesanan/{$order->order_code}/selesai")
            ->assertRedirect(route('order.show', $order->order_code));
        $this->assertSame('selesai', $order->fresh()->status);
    }

    public function test_product_motif_variants_display_and_checkout_uses_variant_price(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $product = $this->seedSampleProduct([
            'harga' => 250_000,
            'stok' => 10,
            'variants' => [
                [
                    'name' => 'Mega Mendung Sogan',
                    'motif' => 'mega',
                    'c1' => '#6b4226',
                    'c2' => '#d4a359',
                    'harga' => null,
                    'foto' => null,
                ],
                [
                    'name' => 'Mega Mendung Indigo',
                    'motif' => 'mega',
                    'c1' => '#1e3a5f',
                    'c2' => '#7fa6d1',
                    'harga' => 320_000,
                    'foto' => null,
                ],
            ],
        ]);

        $this->get('/katalog')
            ->assertStatus(200)
            ->assertSee('Mega Mendung Sogan', false)
            ->assertSee('Mega Mendung Indigo', false);

        $this->get("/produk/{$product->slug}")
            ->assertStatus(200)
            ->assertSee('Mega Mendung Indigo', false);

        $this->post('/checkout', [
            'recipient_name' => 'Sari Wulandari',
            'phone' => '081299998888',
            'shipping_address' => 'Jl. Trusmi Kulon No. 12, Cirebon',
            'payment_method' => 'transfer',
            'items' => [
                [
                    'product_id' => $product->id,
                    'size' => 'M',
                    'variant' => 'Mega Mendung Sogan',
                    'qty' => 1,
                    'price' => 1, // harga klien harus diabaikan server
                ],
                [
                    'product_id' => $product->id,
                    'size' => 'L',
                    'variant' => 'Mega Mendung Indigo',
                    'qty' => 2,
                    'price' => 1,
                ],
            ],
        ])->assertRedirect();

        $order = Order::with('items')->latest('id')->firstOrFail();
        $this->assertCount(2, $order->items);
        $this->assertSame(890_000, $order->grand_total);
        $this->assertSame(7, $product->fresh()->stok);

        $soganLine = $order->items->firstWhere('variant', 'Mega Mendung Sogan');
        $indigoLine = $order->items->firstWhere('variant', 'Mega Mendung Indigo');
        $this->assertNotNull($soganLine);
        $this->assertNotNull($indigoLine);
        $this->assertSame(250_000, $soganLine->price);
        $this->assertSame(320_000, $indigoLine->price);
        $this->assertSame(640_000, $indigoLine->line_total);

        $this->get("/pesanan/{$order->order_code}")
            ->assertStatus(200)
            ->assertSee('Mega Mendung Sogan', false)
            ->assertSee('Mega Mendung Indigo', false);

        $this->actingAs($admin, 'admin')
            ->get("/admin-nota/{$order->id}")
            ->assertStatus(200)
            ->assertSee('Mega Mendung Sogan')
            ->assertSee('Mega Mendung Indigo')
            ->assertSee('Rp 320.000');
    }

    public function test_sarimbit_single_catalog_supports_multiple_types_bulk_photos_search_and_custom_category(): void
    {
        $sarimbitCat = Category::create(['slug' => 'sarimbit', 'nama' => 'Sarimbit']);

        // Simulasi admin membuat 1 produk SARIMBIT dan mengunggah beberapa foto motif sekaligus
        $merged = ProductResource::mergeBulkVariantPhotos([
            'category_id' => $sarimbitCat->id,
            'nama' => 'SARIMBIT',
            'harga' => 275_000,
            'motif' => 'mega',
            'bahan' => 'viscose',
            'teknik' => 'kombinasi',
            'stok' => 15,
            'is_active' => true,
            'variants' => [
                [
                    'name' => 'Mega Mendung Navy',
                    'tipe' => 'Couple Set',
                    'motif' => 'mega',
                    'bahan' => 'viscose',
                    'teknik' => 'kombinasi',
                    'deskripsi' => 'Sudah termasuk kemeja lengan panjang pria dan gamis wanita.',
                    'harga' => 480_000,
                    'foto' => 'products/variants/sarimbit-navy.jpg',
                ],
                [
                    'name' => 'Singaan Maroon',
                    'tipe' => 'Gamis Wanita',
                    'motif' => 'singaan',
                    'bahan' => 'doby',
                    'teknik' => 'tulis',
                    'deskripsi' => null,
                    'harga' => 310_000,
                    'foto' => 'products/variants/sarimbit-maroon.jpg',
                ],
            ],
            'bulk_variant_photos' => [
                'products/variants/sarimbit-bulk-1.jpg',
                'products/variants/sarimbit-bulk-2.jpg',
            ],
            'bulk_variant_tipe' => 'Kemeja Pria',
            'bulk_variant_harga' => '250.000',
        ]);

        $sarimbit = Product::create($merged);

        // 2 varian manual + 2 foto massal = 4 varian dalam 1 produk SARIMBIT, dengan foto utama otomatis terisi
        $this->assertCount(4, $sarimbit->normalizedVariants());
        $this->assertSame('products/variants/sarimbit-navy.jpg', $sarimbit->foto);
        $this->assertTrue($sarimbit->needsSizeSelection());

        // Pencarian & filter motif menemukan produk SARIMBIT berdasarkan isi variannya
        $this->get('/katalog?q=Couple')
            ->assertStatus(200)
            ->assertSee('SARIMBIT')
            ->assertSee('&quot;price_min&quot;:250000', false)
            ->assertSee('&quot;price_max&quot;:480000', false)
            ->assertSee('&quot;has_sizes&quot;:true', false);

        $this->get('/katalog?motif=singaan')
            ->assertStatus(200)
            ->assertSee('SARIMBIT');

        // Kategori Sarimbit baru juga langsung muncul di Beranda & Detail Produk memuat tipe/deskripsi varian
        $this->get('/')
            ->assertStatus(200)
            ->assertSee('Sarimbit');

        $this->get("/produk/{$sarimbit->slug}")
            ->assertStatus(200)
            ->assertSee('Couple Set', false)
            ->assertSee('Gamis Wanita', false)
            ->assertSee('Kemeja Pria', false)
            ->assertSee('Sudah termasuk kemeja lengan panjang pria dan gamis wanita.', false);
    }

    public function test_peruntukan_packages_and_duplicate_motif_names_stay_unique_with_accurate_pricing(): void
    {
        $kainCat = Category::firstOrCreate(['slug' => 'kain'], ['nama' => 'Kain']);

        $sarimbit = Product::create([
            'category_id' => $kainCat->id,
            'nama' => 'SARIMBIT DOBY',
            'harga' => 650_000,
            'motif' => 'lainnya',
            'bahan' => 'doby',
            'teknik' => 'kombinasi',
            'stok' => 10,
            'is_active' => true,
            'variants' => [
                ['name' => 'Motif 1', 'tipe' => 'Sarung, Selendang & Pola Kemeja', 'harga' => 650_000],
                ['name' => 'Motif 1', 'tipe' => 'Tanpa Pola Kemeja', 'harga' => 550_000],
                ['name' => 'Sarimbit Tanpa Pola Kemeja', 'tipe' => null, 'harga' => 550_000],
                ['name' => 'Sarimbit Tanpa Pola Kemeja', 'tipe' => null, 'harga' => 550_000],
            ],
        ]);

        $normalized = $sarimbit->normalizedVariants();
        $this->assertSame('Sarung, Selendang & Pola Kemeja - Motif 1', $normalized[0]['full_name']);
        $this->assertSame('Tanpa Pola Kemeja - Motif 1', $normalized[1]['full_name']);
        $this->assertSame('Sarimbit Tanpa Pola Kemeja #1', $normalized[2]['full_name']);
        $this->assertSame('Sarimbit Tanpa Pola Kemeja #2', $normalized[3]['full_name']);

        // Checkout 2 peruntukan berbeda dengan nama motif sama tetap dihitung harga masing-masing
        $this->post('/checkout', [
            'recipient_name' => 'Dewi Lestari',
            'phone' => '081234567890',
            'shipping_address' => 'Jl. Raya Panembahan, Cirebon',
            'payment_method' => 'transfer',
            'items' => [
                ['product_id' => $sarimbit->id, 'variant' => 'Sarung, Selendang & Pola Kemeja - Motif 1', 'qty' => 1],
                ['product_id' => $sarimbit->id, 'variant' => 'Tanpa Pola Kemeja - Motif 1', 'qty' => 1],
            ],
        ])->assertRedirect();

        $order = Order::with('items')->latest('id')->firstOrFail();
        $this->assertCount(2, $order->items);
        $this->assertSame(1_200_000, $order->grand_total);
    }

    public function test_uploaded_photos_survive_ephemeral_disk_wipe_via_persistent_media_table(): void
    {
        Storage::fake('public');

        $fakeImg = UploadedFile::fake()->image('sarimbit.jpg', 400, 500);
        $stored = $fakeImg->store('products/variants', 'public');
        $originalBytes = Storage::disk('public')->get($stored);

        $cat = Category::firstOrCreate(['slug' => 'kain'], ['nama' => 'Kain']);
        $product = Product::create([
            'category_id' => $cat->id,
            'nama' => 'SARIMBIT 2',
            'slug' => 'sarimbit 2',
            'harga' => 650_000,
            'stok' => 5,
            'foto' => $stored,
            'variants' => [
                ['name' => 'Motif 1', 'tipe' => 'Sarung, Selendang & Pola Kemeja', 'foto' => $stored],
            ],
            'is_active' => true,
        ]);

        // Slug berspasi otomatis dibersihkan dan foto dicadangkan ke media_files
        $this->assertSame('sarimbit-2', $product->slug);
        $this->assertDatabaseHas('media_files', ['path' => $stored]);

        // Simulasikan redeploy Laravel Cloud yang menghapus seluruh isi disk lokal ephemeral
        Storage::disk('public')->delete($stored);
        $this->assertFalse(Storage::disk('public')->exists($stored));

        // Permintaan /storage/{path} tetap mengembalikan 200 dengan byte gambar asli dan memulihkan cache disk
        $response = $this->get('/storage/'.$stored);
        $response->assertStatus(200);
        $this->assertSame($originalBytes, $response->getContent());
        $this->assertTrue(Storage::disk('public')->exists($stored));
    }

    public function test_multiple_variant_groups_can_each_upload_multiple_photos_in_one_save(): void
    {
        $cat = Category::firstOrCreate(['slug' => 'kain'], ['nama' => 'Kain']);

        $merged = ProductResource::mergeBulkVariantPhotos([
            'category_id' => $cat->id,
            'nama' => 'SARIMBIT LENGKAP',
            'harga' => 650_000,
            'stok' => 8,
            'is_active' => true,
            'variants' => [
                [
                    'tipe' => 'Sarung, Selendang & Pola Kemeja',
                    'harga' => null,
                    'name' => '',
                    'deskripsi' => 'Bisa untuk sarung, selendang, dan pola kemeja',
                    'photos' => [
                        'products/variants/a1.jpg',
                        'products/variants/a2.jpg',
                        'products/variants/a3.jpg',
                    ],
                ],
                [
                    'tipe' => 'Tanpa Pola Kemeja (Sarung & Selendang)',
                    'harga' => '550.000',
                    'name' => '',
                    'deskripsi' => 'Hanya sarung dan selendang',
                    'photos' => [
                        'products/variants/b1.jpg',
                        'products/variants/b2.jpg',
                    ],
                ],
            ],
        ]);

        $product = Product::create($merged);
        $variants = $product->normalizedVariants();

        $this->assertCount(5, $variants);
        $this->assertSame('products/variants/a1.jpg', $product->foto);
        $this->assertSame('Sarung, Selendang & Pola Kemeja - Motif 1', $variants[0]['full_name']);
        $this->assertSame('Sarung, Selendang & Pola Kemeja - Motif 3', $variants[2]['full_name']);
        $this->assertSame('Tanpa Pola Kemeja (Sarung & Selendang) - Motif 1', $variants[3]['full_name']);
        $this->assertSame(550_000, $variants[3]['harga']);
        $this->assertSame('Tanpa Pola Kemeja (Sarung & Selendang) - Motif 2', $variants[4]['full_name']);
        $this->assertSame(550_000, $variants[4]['harga']);

        // Pastikan pengguna login (guard web) dapat checkout varian multi-peruntukan dengan mulus
        $buyer = User::factory()->create(['is_admin' => false]);
        $this->actingAs($buyer, 'web')
            ->post('/checkout', [
                'recipient_name' => $buyer->name,
                'phone' => '081234567890',
                'shipping_address' => 'Jl. Raya Panembahan No. 52, Cirebon',
                'payment_method' => 'transfer',
                'idempotency_key' => 'chk-buyer-sarimbit-001',
                'items' => [
                    [
                        'product_id' => $product->id,
                        'size' => null,
                        'variant' => 'Tanpa Pola Kemeja (Sarung & Selendang) - Motif 2',
                        'qty' => 1,
                    ],
                ],
            ])
            ->assertRedirect();

        $order = Order::where('user_id', $buyer->id)->latest('id')->firstOrFail();
        $this->assertSame(550_000, $order->grand_total);
        $this->actingAs($buyer, 'web')
            ->get("/pesanan/{$order->order_code}?new=1")
            ->assertStatus(200)
            ->assertSee('Tanpa Pola Kemeja (Sarung &amp; Selendang) - Motif 2', false);
    }

    public function test_per_variant_stock_blocks_sold_out_decrements_independently_and_restores_on_cancel(): void
    {
        $cat = Category::firstOrCreate(['slug' => 'kain'], ['nama' => 'Kain']);

        $sarimbit = Product::create([
            'category_id' => $cat->id,
            'nama' => 'SARIMBIT STOK PER MOTIF',
            'harga' => 650_000,
            'stok' => 0,
            'is_active' => true,
            'variants' => [
                ['name' => 'Motif 1', 'tipe' => 'Sarung & Selendang', 'harga' => 650_000, 'stok' => 2],
                ['name' => 'Motif 2', 'tipe' => 'Sarung & Selendang', 'harga' => 650_000, 'stok' => 0],
                ['name' => 'Motif 3', 'tipe' => 'Tanpa Pola Kemeja', 'harga' => 550_000, 'stok' => 3],
            ],
        ]);

        // Total stok produk otomatis tersinkron ke jumlah semua motif (2 + 0 + 3 = 5)
        $this->assertSame(5, $sarimbit->fresh()->stok);

        // 1. Motif 2 (stok 0 / habis) ditolak saat checkout dengan peringatan jelas
        $this->post('/checkout', [
            'recipient_name' => 'Ani',
            'phone' => '081234567890',
            'shipping_address' => 'Jl. Trusmi Kulon No. 5, Cirebon',
            'payment_method' => 'transfer',
            'items' => [
                ['product_id' => $sarimbit->id, 'variant' => 'Sarung & Selendang - Motif 2', 'qty' => 1],
            ],
        ])->assertSessionHasErrors('items');

        // 2. Motif 1 (stok 2) ditolak jika memesan 3 pcs
        $this->post('/checkout', [
            'recipient_name' => 'Ani',
            'phone' => '081234567890',
            'shipping_address' => 'Jl. Trusmi Kulon No. 5, Cirebon',
            'payment_method' => 'transfer',
            'items' => [
                ['product_id' => $sarimbit->id, 'variant' => 'Sarung & Selendang - Motif 1', 'qty' => 3],
            ],
        ])->assertSessionHasErrors('items');

        // 3. Memesan 2 pcs Motif 1 berhasil -> hanya Motif 1 yang berkurang ke 0, Motif 3 tetap 3
        $this->post('/checkout', [
            'recipient_name' => 'Ani',
            'phone' => '081234567890',
            'shipping_address' => 'Jl. Trusmi Kulon No. 5, Cirebon',
            'payment_method' => 'transfer',
            'items' => [
                ['product_id' => $sarimbit->id, 'variant' => 'Sarung & Selendang - Motif 1', 'qty' => 2],
            ],
        ])->assertRedirect();

        $sarimbit->refresh();
        $variants = $sarimbit->normalizedVariants();
        $this->assertSame(0, $variants[0]['stok']);
        $this->assertSame(0, $variants[1]['stok']);
        $this->assertSame(3, $variants[2]['stok']);
        $this->assertSame(3, $sarimbit->stok);

        // 4. Saat pesanan dibatalkan, stok Motif 1 kembali ke 2 dan total kembali ke 5
        $order = Order::latest('id')->firstOrFail();
        $order->update(['status' => 'batal']);

        $sarimbit->refresh();
        $variantsAfterCancel = $sarimbit->normalizedVariants();
        $this->assertSame(2, $variantsAfterCancel[0]['stok']);
        $this->assertSame(3, $variantsAfterCancel[2]['stok']);
        $this->assertSame(5, $sarimbit->stok);
    }
}
