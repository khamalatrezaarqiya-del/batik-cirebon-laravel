<?php

namespace App\Filament\Pages;

use App\Models\SiteSetting;
use App\Support\SeasonalEventConfig;
use Filament\Forms;
use Filament\Forms\Concerns\InteractsWithForms;
use Filament\Forms\Contracts\HasForms;
use Filament\Forms\Form;
use Filament\Forms\Set;
use Filament\Notifications\Actions\Action as NotificationAction;
use Filament\Notifications\Notification;
use Filament\Pages\Page;

class ManageSeasonalEvents extends Page implements HasForms
{
    use InteractsWithForms;

    protected static ?string $navigationIcon = 'heroicon-o-calendar-days';

    protected static ?string $navigationGroup = 'Tampilan Web';

    protected static ?string $navigationLabel = 'Event & Hari Besar';

    protected static ?string $title = 'Overlay Event & Hari Besar';

    protected static ?string $slug = 'event-hari-besar';

    protected static ?int $navigationSort = 3;

    protected static string $view = 'filament.pages.manage-seasonal-events';

    public ?array $data = [];

    public function mount(): void
    {
        $current = SeasonalEventConfig::current();

        $this->form->fill([
            'event_enabled' => $current['enabled'],
            'event_preset' => $current['preset'],
            'event_particles' => $current['particles'],
            'event_ribbon' => $current['ribbon'],
            'event_modal' => $current['modal'],
            'event_intensity' => $current['intensity'],
            'event_label_id' => $current['label_id'],
            'event_label_en' => $current['label_en'],
            'event_title_id' => $current['title_id'],
            'event_title_en' => $current['title_en'],
            'event_desc_id' => $current['desc_id'],
            'event_desc_en' => $current['desc_en'],
            'event_cta_id' => $current['cta_id'],
            'event_cta_en' => $current['cta_en'],
            'event_cta_url' => $current['cta_url'],
        ]);
    }

    public function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Section::make('Status & Tema Hari Besar')
                    ->description('Aktifkan overlay musiman untuk Ramadan, Idul Fitri, Natal, Tahun Baru, Imlek, Kemerdekaan RI, Hari Batik Nasional, atau Pameran seperti Inacraft.')
                    ->schema([
                        Forms\Components\Toggle::make('event_enabled')
                            ->label('Aktifkan Overlay Event di Website')
                            ->helperText('Matikan kapan saja untuk kembali ke tampilan putih netral standar tanpa dekorasi event.')
                            ->live(),

                        Forms\Components\Grid::make(['default' => 1, 'md' => 2])->schema([
                            Forms\Components\Select::make('event_preset')
                                ->label('Pilih Tema Event / Hari Besar')
                                ->options(SeasonalEventConfig::selectOptions())
                                ->required()
                                ->native(false)
                                ->live()
                                ->afterStateUpdated(function (?string $state, Set $set): void {
                                    $presets = SeasonalEventConfig::presets();
                                    if (! $state || ! isset($presets[$state])) {
                                        return;
                                    }
                                    $p = $presets[$state];
                                    $set('event_label_id', $p['label_id']);
                                    $set('event_label_en', $p['label_en']);
                                    $set('event_title_id', $p['title_id']);
                                    $set('event_title_en', $p['title_en']);
                                    $set('event_desc_id', $p['desc_id']);
                                    $set('event_desc_en', $p['desc_en']);
                                    $set('event_cta_id', $p['cta_id']);
                                    $set('event_cta_en', $p['cta_en']);
                                    $set('event_cta_url', $p['cta_url']);
                                })
                                ->helperText('Memilih tema otomatis mengisi teks bawaan Indonesia & English yang tetap bisa Anda ubah.'),

                            Forms\Components\Select::make('event_intensity')
                                ->label('Intensitas Efek Partikel')
                                ->options([
                                    'subtle' => 'Halus (Minimalis, disarankan)',
                                    'medium' => 'Sedang (Lebih meriah)',
                                ])
                                ->default('subtle')
                                ->required()
                                ->native(false),
                        ]),

                        Forms\Components\Grid::make(['default' => 1, 'md' => 3])->schema([
                            Forms\Components\Toggle::make('event_particles')
                                ->label('Efek Partikel Halus')
                                ->helperText('Ornamen melayang lembut (salju Natal, bulan sabit Ramadan, ketupat, awan Mega Mendung) tanpa mengganggu klik.'),

                            Forms\Components\Toggle::make('event_ribbon')
                                ->label('Pita Pengumuman Atas')
                                ->helperText('Baris pengumuman tipis di atas navbar yang bisa ditutup pengunjung.'),

                            Forms\Components\Toggle::make('event_modal')
                                ->label('Popup Sambutan Event')
                                ->helperText('Kartu ucapan minimalis tampil sekali per sesi kunjungan saat pengunjung membuka web.'),
                        ]),
                    ]),

                Forms\Components\Section::make('Teks Bahasa Indonesia')
                    ->description('Teks yang tampil pada pita pengumuman dan popup sambutan saat pengunjung menggunakan Bahasa Indonesia.')
                    ->schema([
                        Forms\Components\Grid::make(['default' => 1, 'md' => 2])->schema([
                            Forms\Components\TextInput::make('event_label_id')
                                ->label('Label Singkat (ID)')
                                ->required()
                                ->maxLength(40),

                            Forms\Components\TextInput::make('event_cta_id')
                                ->label('Teks Tombol CTA (ID)')
                                ->required()
                                ->maxLength(60),
                        ]),

                        Forms\Components\TextInput::make('event_title_id')
                            ->label('Judul Ucapan / Event (ID)')
                            ->required()
                            ->maxLength(120),

                        Forms\Components\Textarea::make('event_desc_id')
                            ->label('Pesan Singkat (ID)')
                            ->rows(2)
                            ->required()
                            ->maxLength(260),
                    ]),

                Forms\Components\Section::make('Teks Bahasa Inggris (EN)')
                    ->description('Teks otomatis saat pengunjung beralih ke mode English di website.')
                    ->collapsed()
                    ->schema([
                        Forms\Components\Grid::make(['default' => 1, 'md' => 2])->schema([
                            Forms\Components\TextInput::make('event_label_en')
                                ->label('Short Label (EN)')
                                ->required()
                                ->maxLength(40),

                            Forms\Components\TextInput::make('event_cta_en')
                                ->label('CTA Button Text (EN)')
                                ->required()
                                ->maxLength(60),
                        ]),

                        Forms\Components\TextInput::make('event_title_en')
                            ->label('Greeting / Event Title (EN)')
                            ->required()
                            ->maxLength(120),

                        Forms\Components\Textarea::make('event_desc_en')
                            ->label('Short Message (EN)')
                            ->rows(2)
                            ->required()
                            ->maxLength(260),
                    ]),

                Forms\Components\Section::make('Tautan Tombol Event')
                    ->schema([
                        Forms\Components\TextInput::make('event_cta_url')
                            ->label('Link Tujuan Tombol')
                            ->required()
                            ->maxLength(255)
                            ->rules(['regex:#^(/[^/\\\\].*|/$|https://[^\s<>"\']+$)#i'])
                            ->helperText('Contoh: /katalog, /katalog?cat=pakaian, atau /tentang#grosir'),
                    ]),
            ])
            ->statePath('data');
    }

    public function save(): void
    {
        $state = $this->form->getState();

        SiteSetting::setValue('event_enabled', ! empty($state['event_enabled']) ? '1' : '0');
        SiteSetting::setValue('event_preset', (string) ($state['event_preset'] ?? 'ramadan'));
        SiteSetting::setValue('event_particles', ! empty($state['event_particles']) ? '1' : '0');
        SiteSetting::setValue('event_ribbon', ! empty($state['event_ribbon']) ? '1' : '0');
        SiteSetting::setValue('event_modal', ! empty($state['event_modal']) ? '1' : '0');
        SiteSetting::setValue('event_intensity', (string) ($state['event_intensity'] ?? 'subtle'));
        SiteSetting::setValue('event_label_id', trim((string) $state['event_label_id']));
        SiteSetting::setValue('event_label_en', trim((string) $state['event_label_en']));
        SiteSetting::setValue('event_title_id', trim((string) $state['event_title_id']));
        SiteSetting::setValue('event_title_en', trim((string) $state['event_title_en']));
        SiteSetting::setValue('event_desc_id', trim((string) $state['event_desc_id']));
        SiteSetting::setValue('event_desc_en', trim((string) $state['event_desc_en']));
        SiteSetting::setValue('event_cta_id', trim((string) $state['event_cta_id']));
        SiteSetting::setValue('event_cta_en', trim((string) $state['event_cta_en']));
        SiteSetting::setValue('event_cta_url', SeasonalEventConfig::sanitizeUrl($state['event_cta_url'] ?? '/katalog'));

        $enabled = ! empty($state['event_enabled']);

        Notification::make()
            ->title($enabled ? 'Overlay event diaktifkan' : 'Overlay event dinonaktifkan')
            ->body(
                $enabled
                    ? 'Tema event langsung tampil di seluruh halaman toko Batik Daffa.'
                    : 'Website kembali ke tampilan putih netral tanpa overlay musiman.'
            )
            ->success()
            ->actions([
                NotificationAction::make('previewStore')
                    ->label('Lihat Toko Web')
                    ->url('/', shouldOpenInNewTab: true),
            ])
            ->send();
    }
}
