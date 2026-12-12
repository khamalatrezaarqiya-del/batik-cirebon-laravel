<?php

namespace App\Filament\Widgets;

use App\Models\Category;
use App\Models\Product;
use Filament\Forms;
use Filament\Forms\Concerns\InteractsWithForms;
use Filament\Forms\Contracts\HasForms;
use Filament\Forms\Form;
use Filament\Notifications\Actions\Action as NotificationAction;
use Filament\Notifications\Notification;
use Filament\Widgets\Widget;
use Illuminate\Support\Str;

class QuickAddProductWidget extends Widget implements HasForms
{
    use InteractsWithForms;

    protected static string $view = 'filament.widgets.quick-add-product-widget';

    protected static ?int $sort = 2;

    protected static bool $isLazy = false;

    protected int | string | array $columnSpan = 'full';

    public ?array $data = [];

    public function mount(): void
    {
        $this->resetFormState();
    }

    protected function resetFormState(): void
    {
        $defaultCategoryId = Category::orderBy('id')->value('id');

        $this->form->fill([
            'nama' => '',
            'category_id' => $defaultCategoryId,
            'motif' => 'lainnya',
            'bahan' => 'katun',
            'teknik' => 'kombinasi',
            'gender' => 'unisex',
            'harga' => null,
            'stok' => 10,
            'deskripsi' => '',
            'foto' => null,
            'variants' => [],
            'is_active' => true,
            'is_best_seller' => false,
            'is_new' => true,
        ]);
    }

    public function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Grid::make([
                    'default' => 1,
                    'md' => 4,
                ])->schema([
                    Forms\Components\TextInput::make('nama')
                        ->label('Nama Produk')
                        ->placeholder('Contoh: SARIMBIT atau Kemeja Mega Mendung')
                        ->required()
                        ->maxLength(160)
                        ->columnSpan(['md' => 2]),

                    Forms\Components\Select::make('category_id')
                        ->label('Kategori')
                        ->options(fn () => Category::orderBy('id')->pluck('nama', 'id'))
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

                    Forms\Components\TextInput::make('harga')
                        ->label('Harga Dasar (Rp)')
                        ->placeholder('250.000')
                        ->inputMode('numeric')
                        ->prefix('Rp')
                        ->required()
                        ->rules(['regex:/^[\d.,\s]+$/'])
                        ->dehydrateStateUsing(fn ($state) => (int) preg_replace('/\D/', '', (string) $state)),

                    Forms\Components\FileUpload::make('foto')
                        ->label('Foto Utama (Opsional)')
                        ->disk('public')
                        ->visibility('public')
                        ->directory('products')
                        ->image()
                        ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])
                        ->maxSize(2048)
                        ->imagePreviewHeight('110')
                        ->fetchFileInformation(false)
                        ->columnSpan(['md' => 1]),

                    Forms\Components\Textarea::make('deskripsi')
                        ->label('Deskripsi Singkat (Opsional)')
                        ->placeholder('Keterangan singkat bahan, peruntukan kain, atau ukuran…')
                        ->rows(2)
                        ->columnSpan(['md' => 2]),

                    Forms\Components\Group::make([
                        Forms\Components\TextInput::make('stok')
                            ->label('Stok')
                            ->numeric()
                            ->minValue(0)
                            ->default(10)
                            ->required(),

                        Forms\Components\Grid::make(2)->schema([
                            Forms\Components\Toggle::make('is_best_seller')
                                ->label('Best Seller')
                                ->default(false),

                            Forms\Components\Toggle::make('is_new')
                                ->label('Baru')
                                ->default(true),
                        ]),
                    ])->columnSpan(['md' => 1]),

                    Forms\Components\Section::make('Varian Motif & Peruntukan Kain (Opsional)')
                        ->description('Bisa tambah beberapa kelompok peruntukan (misal Sarung+Selendang+Pola vs Tanpa Pola Kemeja) dan unggah banyak foto sekaligus di tiap kelompok.')
                        ->compact()
                        ->collapsed()
                        ->schema([
                            Forms\Components\Repeater::make('variants')
                                ->label('')
                                ->defaultItems(0)
                                ->collapsible()
                                ->addActionLabel('Tambah Kelompok Peruntukan & Foto')
                                ->schema([
                                    Forms\Components\TextInput::make('tipe')
                                        ->label('Peruntukan / Paket Kain')
                                        ->placeholder('Misal: Sarung, Selendang & Pola Kemeja')
                                        ->datalist(Product::VARIANT_TIPE_SUGGESTIONS)
                                        ->maxLength(60),

                                    Forms\Components\TextInput::make('harga')
                                        ->label('Harga Paket (Opsional)')
                                        ->inputMode('numeric')
                                        ->prefix('Rp')
                                        ->placeholder('Ikut harga dasar')
                                        ->nullable(),

                                    Forms\Components\TextInput::make('stok')
                                        ->label('Stok per Motif (Opsional)')
                                        ->numeric()
                                        ->minValue(0)
                                        ->placeholder('Ikut stok utama')
                                        ->nullable(),

                                    Forms\Components\FileUpload::make('photos')
                                        ->label('Pilih Banyak Foto Motif Sekaligus')
                                        ->disk('public')
                                        ->visibility('public')
                                        ->directory('products/variants')
                                        ->multiple()
                                        ->reorderable()
                                        ->panelLayout('grid')
                                        ->image()
                                        ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])
                                        ->maxSize(2048)
                                        ->imagePreviewHeight('84')
                                        ->fetchFileInformation(false)
                                        ->columnSpanFull(),
                                ])
                                ->columns(3),
                        ])
                        ->columnSpanFull(),

                    Forms\Components\Section::make('Detail Bahan, Teknik & Motif (Opsional)')
                        ->compact()
                        ->collapsed()
                        ->schema([
                            Forms\Components\Select::make('bahan')
                                ->label('Bahan')
                                ->options(Product::BAHAN_OPTIONS)
                                ->default('katun')
                                ->native(false),

                            Forms\Components\Select::make('teknik')
                                ->label('Teknik')
                                ->options(Product::TEKNIK_OPTIONS)
                                ->default('kombinasi')
                                ->native(false),

                            Forms\Components\Select::make('motif')
                                ->label('Corak Motif')
                                ->options(Product::MOTIF_OPTIONS)
                                ->default('lainnya')
                                ->native(false),

                            Forms\Components\Select::make('gender')
                                ->label('Model')
                                ->options(Product::GENDER_OPTIONS)
                                ->default('unisex')
                                ->native(false),
                        ])
                        ->columns(['default' => 2, 'md' => 4])
                        ->columnSpanFull(),
                ]),
            ])
            ->statePath('data');
    }

    public function create(): void
    {
        $state = $this->form->getState();

        $palette = match ($state['motif'] ?? 'mega') {
            'singaan' => ['#5a3418', '#e8c48a'],
            'kawung' => ['#6d4520', '#e5c191'],
            'truntum' => ['#5c2b1c', '#dfa869'],
            'wadasan' => ['#3d4a3a', '#bcd0a8'],
            default => ['#6b3d1f', '#e6b871'],
        };

        $payload = \App\Filament\Resources\ProductResource::mergeBulkVariantPhotos([
            'category_id' => $state['category_id'],
            'nama' => trim($state['nama']),
            'slug' => Product::uniqueSlug($state['nama']),
            'harga' => (int) preg_replace('/\D/', '', (string) ($state['harga'] ?? 0)),
            'motif' => $state['motif'] ?? 'lainnya',
            'bahan' => $state['bahan'] ?? 'katun',
            'teknik' => $state['teknik'] ?? 'kombinasi',
            'gender' => $state['gender'] ?? 'unisex',
            'stok' => (int) $state['stok'],
            'deskripsi' => filled($state['deskripsi'] ?? null) ? trim($state['deskripsi']) : null,
            'foto' => $state['foto'] ?: null,
            'variants' => is_array($state['variants'] ?? null) ? $state['variants'] : [],
            'c1' => $palette[0],
            'c2' => $palette[1],
            'is_active' => (bool) ($state['is_active'] ?? true),
            'is_best_seller' => (bool) ($state['is_best_seller'] ?? false),
            'is_new' => (bool) ($state['is_new'] ?? false),
        ]);

        $product = Product::create($payload);

        $categoryName = $product->category?->nama ?? 'Katalog';

        Notification::make()
            ->title('Produk berhasil ditambahkan & tersinkron')
            ->body("{$product->nama} masuk ke kategori {$categoryName} dengan harga Rp " . number_format($product->harga, 0, ',', '.') . '.')
            ->success()
            ->actions([
                NotificationAction::make('viewOnWeb')
                    ->label('Lihat di Web')
                    ->url(route('product.detail', $product->slug), shouldOpenInNewTab: true),
            ])
            ->send();

        $this->resetFormState();
        $this->dispatch('product-created');
    }
}
