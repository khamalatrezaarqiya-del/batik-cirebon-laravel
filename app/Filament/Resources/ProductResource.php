<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ProductResource\Pages;
use App\Models\Category;
use App\Models\Product;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Str;

class ProductResource extends Resource
{
    protected static ?string $model = Product::class;

    protected static ?string $navigationIcon = 'heroicon-o-swatch';

    protected static ?string $navigationGroup = 'Katalog Web';

    protected static ?string $modelLabel = 'Produk';

    protected static ?string $pluralModelLabel = 'Produk';

    protected static ?int $navigationSort = 1;

    public static function getNavigationBadge(): ?string
    {
        return (string) Product::where('is_active', true)->count();
    }

    public static function getNavigationBadgeColor(): string | array | null
    {
        return 'gray';
    }

    public static function form(Form $form): Form
    {
        return $form->schema([
            Forms\Components\Grid::make(['default' => 1, 'lg' => 3])->schema([
                Forms\Components\Group::make()->schema([
                    Forms\Components\Section::make('Informasi Produk')
                        ->compact()
                        ->schema([
                            Forms\Components\TextInput::make('nama')
                                ->label('Nama Produk')
                                ->placeholder('Contoh: SARIMBIT atau Kemeja Mega Mendung')
                                ->required()
                                ->maxLength(160)
                                ->live(onBlur: true)
                                ->afterStateUpdated(function (string $operation, $state, Forms\Set $set) {
                                    if ($operation === 'create') {
                                        $set('slug', Str::slug($state ?? ''));
                                    }
                                }),

                            Forms\Components\Select::make('category_id')
                                ->label('Kategori Katalog')
                                ->relationship('category', 'nama')
                                ->searchable()
                                ->preload()
                                ->native(false)
                                ->required()
                                ->createOptionForm([
                                    Forms\Components\TextInput::make('nama')
                                        ->label('Nama Kategori Baru')
                                        ->placeholder('Contoh: Sarimbit')
                                        ->required()
                                        ->maxLength(80),
                                ])
                                ->createOptionUsing(function (array $data): int {
                                    $base = Str::slug($data['nama']) ?: 'kategori';
                                    $slug = $base;
                                    $i = 2;
                                    while (Category::where('slug', $slug)->exists()) {
                                        $slug = "{$base}-{$i}";
                                        $i++;
                                    }

                                    return Category::create([
                                        'nama' => trim($data['nama']),
                                        'slug' => $slug,
                                    ])->id;
                                }),

                            Forms\Components\Textarea::make('deskripsi')
                                ->label('Deskripsi Singkat')
                                ->placeholder('Contoh: Kain batik tulis/cap pilihan, nyaman dikenakan untuk acara resmi maupun harian.')
                                ->rows(2)
                                ->columnSpanFull(),

                            Forms\Components\FileUpload::make('foto')
                                ->label('Foto Utama (Opsional)')
                                ->disk('public')
                                ->visibility('public')
                                ->directory('products')
                                ->image()
                                ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])
                                ->maxSize(2048)
                                ->imagePreviewHeight('120')
                                ->fetchFileInformation(false)
                                ->helperText('Jika kosong dan ada foto varian di bawah, foto varian pertama otomatis dipakai sebagai sampul.')
                                ->columnSpanFull(),
                        ])->columns(2),

                    Forms\Components\Section::make('Varian Motif & Peruntukan Kain')
                        ->description('Masukkan banyak motif dan bedakan peruntukan kainnya (misal: Sarung, Selendang & Pola Kemeja vs Tanpa Pola Kemeja) dalam 1 produk.')
                        ->compact()
                        ->schema([
                            Forms\Components\Fieldset::make('Tambah Cepat Banyak Foto per Peruntukan')
                                ->schema([
                                    Forms\Components\TextInput::make('bulk_variant_tipe')
                                        ->label('Peruntukan / Paket Kain')
                                        ->placeholder('Misal: Sarung, Selendang & Pola Kemeja atau Tanpa Pola Kemeja')
                                        ->datalist(Product::VARIANT_TIPE_SUGGESTIONS)
                                        ->maxLength(60),

                                    Forms\Components\TextInput::make('bulk_variant_harga')
                                        ->label('Harga Paket Ini (Opsional)')
                                        ->inputMode('numeric')
                                        ->prefix('Rp')
                                        ->placeholder('Ikut harga dasar')
                                        ->nullable(),

                                    Forms\Components\FileUpload::make('bulk_variant_photos')
                                        ->label('Pilih Banyak Foto Motif Sekaligus')
                                        ->disk('public')
                                        ->visibility('public')
                                        ->directory('products/variants')
                                        ->multiple()
                                        ->reorderable()
                                        ->image()
                                        ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])
                                        ->maxSize(2048)
                                        ->imagePreviewHeight('84')
                                        ->fetchFileInformation(false)
                                        ->helperText('Tarik beberapa foto sekaligus lalu klik Simpan. Bisa diulang lagi untuk menambah kelompok peruntukan lain dengan harga berbeda.')
                                        ->columnSpanFull(),
                                ])
                                ->columns(2),

                            Forms\Components\Repeater::make('variants')
                                ->label('Daftar Varian Motif')
                                ->defaultItems(0)
                                ->collapsible()
                                ->collapsed()
                                ->cloneable()
                                ->reorderable()
                                ->addActionLabel('Tambah 1 Varian Manual')
                                ->itemLabel(function (array $state): ?string {
                                    $price = isset($state['harga']) ? (int) preg_replace('/\D/', '', (string) $state['harga']) : 0;
                                    $parts = array_filter([
                                        filled($state['tipe'] ?? null) ? trim((string) $state['tipe']) : null,
                                        filled($state['name'] ?? null) ? trim((string) $state['name']) : null,
                                        $price > 0 ? 'Rp '.number_format($price, 0, ',', '.') : null,
                                    ]);

                                    return $parts ? implode(' · ', $parts) : 'Varian Baru';
                                })
                                ->schema([
                                    Forms\Components\TextInput::make('name')
                                        ->label('Nama Motif')
                                        ->placeholder('Contoh: Motif 1')
                                        ->required()
                                        ->maxLength(120),

                                    Forms\Components\TextInput::make('tipe')
                                        ->label('Peruntukan / Paket')
                                        ->placeholder('Misal: Tanpa Pola Kemeja')
                                        ->datalist(Product::VARIANT_TIPE_SUGGESTIONS)
                                        ->maxLength(60),

                                    Forms\Components\TextInput::make('harga')
                                        ->label('Harga Khusus (Opsional)')
                                        ->inputMode('numeric')
                                        ->prefix('Rp')
                                        ->placeholder('Ikut harga dasar')
                                        ->nullable()
                                        ->formatStateUsing(fn ($state) => filled($state) && (int) $state > 0 ? number_format((int) $state, 0, ',', '.') : '')
                                        ->dehydrateStateUsing(function ($state) {
                                            $num = (int) preg_replace('/\D/', '', (string) $state);

                                            return $num > 0 ? $num : null;
                                        }),

                                    Forms\Components\TextInput::make('deskripsi')
                                        ->label('Catatan Peruntukan (Opsional)')
                                        ->placeholder('Misal: Hanya sarung dan selendang, tanpa pola kemeja')
                                        ->maxLength(300)
                                        ->columnSpanFull(),

                                    Forms\Components\FileUpload::make('foto')
                                        ->label('Foto Motif')
                                        ->disk('public')
                                        ->visibility('public')
                                        ->directory('products/variants')
                                        ->image()
                                        ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])
                                        ->maxSize(2048)
                                        ->imagePreviewHeight('100')
                                        ->fetchFileInformation(false)
                                        ->columnSpanFull(),
                                ])
                                ->columns(3),
                        ]),
                ])->columnSpan(['lg' => 2]),

                Forms\Components\Group::make()->schema([
                    Forms\Components\Section::make('Harga, Stok & Publikasi')
                        ->compact()
                        ->schema([
                            Forms\Components\TextInput::make('harga')
                                ->label('Harga Dasar (Rp)')
                                ->required()
                                ->inputMode('numeric')
                                ->prefix('Rp')
                                ->rules(['regex:/^[\d.,\s]+$/'])
                                ->formatStateUsing(fn ($state) => filled($state) ? number_format((int) $state, 0, ',', '.') : '')
                                ->dehydrateStateUsing(fn ($state) => (int) preg_replace('/\D/', '', (string) $state)),

                            Forms\Components\TextInput::make('stok')
                                ->label('Stok')
                                ->numeric()
                                ->minValue(0)
                                ->default(10)
                                ->required(),

                            Forms\Components\Toggle::make('is_active')
                                ->label('Tayangkan di Web')
                                ->default(true),

                            Forms\Components\Toggle::make('is_best_seller')
                                ->label('Best Seller')
                                ->default(false),

                            Forms\Components\Toggle::make('is_new')
                                ->label('Produk Baru')
                                ->default(false),
                        ]),

                    Forms\Components\Section::make('Detail Bahan & Lanjutan')
                        ->description('Opsional, untuk filter katalog.')
                        ->compact()
                        ->collapsed()
                        ->schema([
                            Forms\Components\Select::make('bahan')
                                ->label('Jenis Bahan')
                                ->options(Product::BAHAN_OPTIONS)
                                ->default('katun')
                                ->native(false),

                            Forms\Components\Select::make('teknik')
                                ->label('Teknik Produksi')
                                ->options(Product::TEKNIK_OPTIONS)
                                ->default('kombinasi')
                                ->native(false),

                            Forms\Components\Select::make('motif')
                                ->label('Corak Motif Utama')
                                ->options(Product::MOTIF_OPTIONS)
                                ->default('lainnya')
                                ->native(false),

                            Forms\Components\Select::make('gender')
                                ->label('Model / Ukuran')
                                ->options(Product::GENDER_OPTIONS)
                                ->default('unisex')
                                ->native(false),

                            Forms\Components\TextInput::make('slug')
                                ->label('Slug URL')
                                ->maxLength(160)
                                ->unique(ignoreRecord: true)
                                ->prefix('/produk/')
                                ->helperText('Otomatis dibuat dari nama produk.'),

                            Forms\Components\Grid::make(2)->schema([
                                Forms\Components\ColorPicker::make('c1')
                                    ->label('Warna SVG 1')
                                    ->default('#6b3d1f'),

                                Forms\Components\ColorPicker::make('c2')
                                    ->label('Warna SVG 2')
                                    ->default('#e6b871'),
                            ]),
                        ]),
                ])->columnSpan(['lg' => 1]),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\ImageColumn::make('foto')
                    ->label('')
                    ->disk('public')
                    ->height(48)
                    ->width(38)
                    ->extraImgAttributes(['class' => 'rounded object-cover']),

                Tables\Columns\TextColumn::make('nama')
                    ->label('Produk')
                    ->weight('medium')
                    ->searchable()
                    ->sortable()
                    ->limit(42)
                    ->description(function (Product $record) {
                        $variantCount = count($record->normalizedVariants());

                        return collect([
                            Product::MOTIF_OPTIONS[$record->motif] ?? ucfirst((string) $record->motif),
                            Product::BAHAN_OPTIONS[$record->bahan] ?? null,
                            Product::TEKNIK_OPTIONS[$record->teknik] ?? null,
                            $variantCount > 0 ? "{$variantCount} varian motif" : null,
                        ])->filter()->implode(' · ');
                    }),

                Tables\Columns\TextColumn::make('category.nama')
                    ->label('Kategori Katalog')
                    ->badge()
                    ->color('gray')
                    ->sortable(),

                Tables\Columns\TextColumn::make('harga')
                    ->label('Harga Web')
                    ->formatStateUsing(fn ($state) => 'Rp ' . number_format((int) $state, 0, ',', '.'))
                    ->weight('semibold')
                    ->sortable(),

                Tables\Columns\TextColumn::make('stok')
                    ->label('Stok')
                    ->numeric()
                    ->sortable()
                    ->badge()
                    ->color(fn (int $state) => $state <= 3 ? 'danger' : 'gray'),

                Tables\Columns\ToggleColumn::make('is_best_seller')
                    ->label('Best Seller')
                    ->afterStateUpdated(function (Product $record, bool $state): void {
                        Notification::make()
                            ->title($state ? 'Ditandai Best Seller' : 'Label Best Seller dilepas')
                            ->body($record->nama)
                            ->success()
                            ->send();
                    }),

                Tables\Columns\ToggleColumn::make('is_new')
                    ->label('Baru')
                    ->afterStateUpdated(function (Product $record, bool $state): void {
                        Notification::make()
                            ->title($state ? 'Ditandai Baru' : 'Label Baru dilepas')
                            ->body($record->nama)
                            ->success()
                            ->send();
                    }),

                Tables\Columns\ToggleColumn::make('is_active')
                    ->label('Tayang di Web')
                    ->afterStateUpdated(function (Product $record, bool $state): void {
                        Notification::make()
                            ->title($state ? 'Produk aktif di web' : 'Produk disembunyikan dari web')
                            ->body($record->nama)
                            ->success()
                            ->send();
                    }),

                Tables\Columns\TextColumn::make('updated_at')
                    ->label('Diperbarui')
                    ->since()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('category')
                    ->label('Kategori Katalog')
                    ->relationship('category', 'nama'),

                Tables\Filters\SelectFilter::make('motif')
                    ->label('Motif Batik')
                    ->options(Product::MOTIF_OPTIONS),

                Tables\Filters\SelectFilter::make('bahan')
                    ->label('Jenis Bahan')
                    ->options(Product::BAHAN_OPTIONS),

                Tables\Filters\SelectFilter::make('teknik')
                    ->label('Teknik Produksi')
                    ->options(Product::TEKNIK_OPTIONS),

                Tables\Filters\SelectFilter::make('gender')
                    ->label('Model / Ukuran')
                    ->options(Product::GENDER_OPTIONS),

                Tables\Filters\TernaryFilter::make('is_best_seller')
                    ->label('Best Seller'),

                Tables\Filters\TernaryFilter::make('is_new')
                    ->label('Produk Baru'),

                Tables\Filters\TernaryFilter::make('is_active')
                    ->label('Status Tayang Web'),
            ])
            ->headerActions([
                Tables\Actions\Action::make('exportStockCsv')
                    ->label('Export Stok (Excel/CSV)')
                    ->icon('heroicon-o-arrow-down-tray')
                    ->color('gray')
                    ->action(function () {
                        $filename = 'stok-produk-batik-daffa-' . now()->format('Y-m-d') . '.csv';

                        return response()->streamDownload(function () {
                            $out = fopen('php://output', 'w');
                            fwrite($out, "\xEF\xBB\xBF");
                            fputcsv($out, ['ID', 'Nama Produk', 'Kategori', 'Motif', 'Bahan', 'Teknik', 'Model', 'Harga (Rp)', 'Stok', 'Best Seller', 'Baru', 'Status Web']);

                            Product::with('category')->orderBy('id')->chunk(100, function ($rows) use ($out) {
                                foreach ($rows as $p) {
                                    fputcsv($out, [
                                        $p->id,
                                        $p->nama,
                                        $p->category?->nama ?? '',
                                        Product::MOTIF_OPTIONS[$p->motif] ?? $p->motif,
                                        Product::BAHAN_OPTIONS[$p->bahan] ?? ($p->bahan ?? ''),
                                        Product::TEKNIK_OPTIONS[$p->teknik] ?? ($p->teknik ?? ''),
                                        Product::GENDER_OPTIONS[$p->gender] ?? ($p->gender ?? ''),
                                        $p->harga,
                                        $p->stok,
                                        $p->is_best_seller ? 'Ya' : 'Tidak',
                                        $p->is_new ? 'Ya' : 'Tidak',
                                        $p->is_active ? 'Aktif' : 'Nonaktif',
                                    ]);
                                }
                            });

                            fclose($out);
                        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
                    }),
            ])
            ->actions([
                Tables\Actions\Action::make('quickPrice')
                    ->label('Harga')
                    ->icon('heroicon-o-currency-dollar')
                    ->color('gray')
                    ->modalHeading(fn (Product $record) => "Ubah Harga & Stok · {$record->nama}")
                    ->modalWidth('md')
                    ->fillForm(fn (Product $record) => [
                        'harga' => number_format((int) $record->harga, 0, ',', '.'),
                        'stok' => $record->stok,
                        'category_id' => $record->category_id,
                    ])
                    ->form([
                        Forms\Components\TextInput::make('harga')
                            ->label('Harga Baru (Rp)')
                            ->inputMode('numeric')
                            ->prefix('Rp')
                            ->required()
                            ->rules(['regex:/^[\d.,\s]+$/'])
                            ->helperText('Boleh ketik 250000 atau 250.000, otomatis tersinkron ke katalog, detail produk, dan keranjang web.'),
                        Forms\Components\TextInput::make('stok')
                            ->label('Stok Tersedia')
                            ->numeric()
                            ->minValue(0)
                            ->required(),
                        Forms\Components\Select::make('category_id')
                            ->label('Kategori Katalog Web')
                            ->options(fn () => Category::orderBy('id')->pluck('nama', 'id'))
                            ->native(false)
                            ->required(),
                    ])
                    ->action(function (Product $record, array $data): void {
                        $record->update([
                            'harga' => (int) preg_replace('/\D/', '', (string) $data['harga']),
                            'stok' => (int) $data['stok'],
                            'category_id' => $data['category_id'],
                        ]);

                        Notification::make()
                            ->title('Harga & stok diperbarui')
                            ->body("{$record->nama} sekarang Rp " . number_format($record->harga, 0, ',', '.') . ' di web.')
                            ->success()
                            ->send();
                    }),

                Tables\Actions\Action::make('viewWeb')
                    ->label('Web')
                    ->icon('heroicon-o-arrow-top-right-on-square')
                    ->color('gray')
                    ->url(fn (Product $record) => route('product.detail', $record->slug), shouldOpenInNewTab: true),

                Tables\Actions\EditAction::make()->label('Edit'),
                Tables\Actions\DeleteAction::make()->label('Hapus'),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\BulkAction::make('moveCategory')
                        ->label('Pindah Kategori Katalog')
                        ->icon('heroicon-o-folder')
                        ->form([
                            Forms\Components\Select::make('category_id')
                                ->label('Kategori Tujuan')
                                ->options(fn () => Category::orderBy('id')->pluck('nama', 'id'))
                                ->native(false)
                                ->required(),
                        ])
                        ->action(function (Collection $records, array $data): void {
                            $records->each->update(['category_id' => $data['category_id']]);
                            Notification::make()
                                ->title('Kategori produk diperbarui')
                                ->success()
                                ->send();
                        }),
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ])
            ->defaultSort('id', 'desc');
    }

    /** Gabungkan foto massal yang baru diunggah ke dalam array variants produk sebelum disimpan. */
    public static function mergeBulkVariantPhotos(array $data): array
    {
        $bulkPhotos = $data['bulk_variant_photos'] ?? [];
        $bulkTipe = filled($data['bulk_variant_tipe'] ?? null) ? trim((string) $data['bulk_variant_tipe']) : null;
        $bulkPriceNum = isset($data['bulk_variant_harga'])
            ? (int) preg_replace('/\D/', '', (string) $data['bulk_variant_harga'])
            : 0;
        $bulkPrice = $bulkPriceNum > 0 ? $bulkPriceNum : null;

        unset($data['bulk_variant_photos'], $data['bulk_variant_tipe'], $data['bulk_variant_harga']);

        if (is_array($bulkPhotos) && count($bulkPhotos) > 0) {
            $variants = is_array($data['variants'] ?? null) ? array_values($data['variants']) : [];
            $sameTipeCount = count(array_filter(
                $variants,
                fn ($v) => is_array($v) && mb_strtolower(trim((string) ($v['tipe'] ?? ''))) === mb_strtolower((string) ($bulkTipe ?? ''))
            ));
            $counter = $sameTipeCount;

            foreach ($bulkPhotos as $photoPath) {
                if (! is_string($photoPath) || trim($photoPath) === '') {
                    continue;
                }
                $counter++;
                $variants[] = [
                    'name' => "Motif {$counter}",
                    'tipe' => $bulkTipe,
                    'motif' => $data['motif'] ?? 'lainnya',
                    'bahan' => null,
                    'teknik' => null,
                    'deskripsi' => null,
                    'c1' => $data['c1'] ?? '#6b3d1f',
                    'c2' => $data['c2'] ?? '#e6b871',
                    'foto' => $photoPath,
                    'harga' => $bulkPrice,
                ];
            }

            $data['variants'] = $variants;

            if (empty($data['foto']) && ! empty($variants[0]['foto'])) {
                $data['foto'] = $variants[0]['foto'];
            }
        }

        if (blank($data['motif'] ?? null)) {
            $data['motif'] = 'lainnya';
        }
        if (blank($data['bahan'] ?? null)) {
            $data['bahan'] = 'katun';
        }
        if (blank($data['teknik'] ?? null)) {
            $data['teknik'] = 'kombinasi';
        }
        if (blank($data['gender'] ?? null)) {
            $data['gender'] = 'unisex';
        }

        return $data;
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListProducts::route('/'),
            'create' => Pages\CreateProduct::route('/create'),
            'edit' => Pages\EditProduct::route('/{record}/edit'),
        ];
    }
}
