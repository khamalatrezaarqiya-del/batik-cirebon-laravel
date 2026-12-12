<?php

namespace App\Filament\Resources;

use App\Filament\Resources\OrderResource\Pages;
use App\Filament\Resources\OrderResource\RelationManagers;
use App\Models\Order;
use App\Support\PersistentMedia;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Notifications\Actions\Action as NotificationAction;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\HtmlString;

class OrderResource extends Resource
{
    protected static ?string $model = Order::class;

    protected static ?string $navigationIcon = 'heroicon-o-shopping-bag';

    protected static ?string $navigationGroup = 'Penjualan';

    protected static ?string $modelLabel = 'Pesanan';

    protected static ?string $pluralModelLabel = 'Pesanan';

    protected static ?int $navigationSort = 1;

    private const STATUS_LABELS = [
        'baru' => 'Baru',
        'diproses' => 'Diproses',
        'dikirim' => 'Dikirim',
        'selesai' => 'Selesai',
        'batal' => 'Batal',
    ];

    private const PAYMENT_LABELS = [
        'pending' => 'Belum Bayar',
        'submitted' => 'Bukti Terkirim (Cek)',
        'paid' => 'Terverifikasi Lunas',
        'failed' => 'Gagal',
        'expired' => 'Kedaluwarsa',
        'cancelled' => 'Dibatalkan',
        'refund_pending' => 'Menunggu Refund',
        'refunded' => 'Direfund',
    ];

    public static function allowedStatusOptions(?Order $record): array
    {
        if (! $record || ! $record->exists) {
            return self::STATUS_LABELS;
        }

        $current = $record->status ?: 'baru';
        $allowed = array_unique(array_merge([$current], Order::ALLOWED_STATUS_TRANSITIONS[$current] ?? []));

        return array_intersect_key(self::STATUS_LABELS, array_flip($allowed));
    }

    public static function allowedPaymentOptions(?Order $record): array
    {
        if (! $record || ! $record->exists) {
            return self::PAYMENT_LABELS;
        }

        $current = $record->payment_status ?: 'pending';
        $allowed = array_unique(array_merge([$current], Order::ALLOWED_PAYMENT_TRANSITIONS[$current] ?? []));

        return array_intersect_key(self::PAYMENT_LABELS, array_flip($allowed));
    }

    /** Hitung HANYA pesanan baru yang sudah mengunggah bukti bayar atau COD agar admin tidak terganggu pesanan belum dibayar. */
    public static function getNavigationBadge(): ?string
    {
        $count = Order::where('status', 'baru')
            ->where(function ($q) {
                $q->where('payment_status', 'submitted')
                    ->orWhere('payment_method', 'cod');
            })
            ->count();

        return $count > 0 ? (string) $count : null;
    }

    public static function getNavigationBadgeColor(): string|array|null
    {
        return 'warning';
    }

    public static function form(Form $form): Form
    {
        return $form->schema([
            Forms\Components\Section::make('Penerima')->schema([
                Forms\Components\TextInput::make('order_code')
                    ->label('Kode pesanan')
                    ->disabled()
                    ->dehydrated(false),

                Forms\Components\TextInput::make('recipient_name')
                    ->label('Nama penerima')
                    ->maxLength(120)
                    ->required(),

                Forms\Components\TextInput::make('phone')
                    ->label('Nomor HP')
                    ->tel()
                    ->maxLength(20)
                    ->required(),

                Forms\Components\Textarea::make('shipping_address')
                    ->label('Alamat pengiriman')
                    ->rows(3)
                    ->maxLength(1000)
                    ->required()
                    ->columnSpanFull(),

                Forms\Components\Textarea::make('note')
                    ->label('Catatan pembeli')
                    ->rows(2)
                    ->maxLength(1000)
                    ->columnSpanFull(),
            ])->columns(2),

            Forms\Components\Section::make('Pembayaran & status')->schema([
                Forms\Components\Select::make('payment_method')
                    ->label('Metode bayar')
                    ->options([
                        'transfer' => 'Transfer Bank (Lunas)',
                        'dp50' => 'DP 50% (Transfer Bank)',
                        'ewallet' => 'QRIS / E-Wallet',
                        'cod' => 'COD',
                    ])
                    ->required(),

                Forms\Components\Select::make('payment_status')
                    ->label('Status pembayaran')
                    ->options(fn (?Order $record) => self::allowedPaymentOptions($record))
                    ->required(),

                Forms\Components\Select::make('status')
                    ->label('Status pesanan')
                    ->options(fn (?Order $record) => self::allowedStatusOptions($record))
                    ->required(),

                Forms\Components\TextInput::make('subtotal')
                    ->label('Subtotal')
                    ->numeric()
                    ->prefix('Rp')
                    ->disabled()
                    ->dehydrated(false),

                Forms\Components\TextInput::make('shipping_cost')
                    ->label('Ongkir')
                    ->numeric()
                    ->minValue(0)
                    ->maxValue(10000000)
                    ->prefix('Rp')
                    ->default(0)
                    ->live(onBlur: true)
                    ->afterStateUpdated(function ($state, Forms\Get $get, Forms\Set $set) {
                        $safeShipping = max(0, (int) ($state ?: 0));
                        $set('grand_total', (int) $get('subtotal') + $safeShipping);
                    }),

                Forms\Components\TextInput::make('grand_total')
                    ->label('Total')
                    ->numeric()
                    ->prefix('Rp')
                    ->disabled()
                    ->dehydrated(false)
                    ->helperText('Otomatis dihitung ulang (subtotal + ongkir) saat disimpan.'),

                Forms\Components\Placeholder::make('payment_proof_preview')
                    ->label('Bukti Pembayaran Pelanggan')
                    ->columnSpanFull()
                    ->content(function (?Order $record): HtmlString {
                        if (! $record || ! filled($record->payment_proof)) {
                            $msg = $record?->payment_method === 'cod'
                                ? 'Metode COD (bayar tunai saat paket diterima, tidak perlu bukti transfer).'
                                : 'Pelanggan belum mengunggah bukti pembayaran.';

                            return new HtmlString('<p style="color:#6B7280;font-size:13px;">'.e($msg).'</p>');
                        }

                        $url = $record->resolvedPaymentProofUrl();
                        $time = $record->payment_submitted_at
                            ? 'Dikirim: '.e($record->payment_submitted_at->format('d M Y H:i'))
                            : '';

                        return new HtmlString(
                            '<div style="display:flex;flex-direction:column;gap:8px;max-width:360px;">'
                            .'<a href="'.e($url).'" target="_blank" rel="noreferrer">'
                            .'<img src="'.e($url).'" alt="Bukti pembayaran" style="width:100%;max-height:300px;object-fit:contain;border-radius:6px;border:1px solid #E5E7EB;background:#FAFAFA;" />'
                            .'</a>'
                            .'<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#525252;">'
                            .'<span>'.$time.'</span>'
                            .'<a href="'.e($url).'" target="_blank" rel="noreferrer" style="text-decoration:underline;font-weight:500;">Buka ukuran penuh</a>'
                            .'</div></div>'
                        );
                    }),
            ])->columns(2),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('order_code')
                    ->label('Kode')
                    ->searchable()
                    ->copyable()
                    ->weight('bold'),

                Tables\Columns\TextColumn::make('recipient_name')
                    ->label('Penerima')
                    ->searchable()
                    ->description(fn (Order $r) => $r->phone),

                Tables\Columns\TextColumn::make('items_count')
                    ->label('Item')
                    ->counts('items')
                    ->alignCenter(),

                Tables\Columns\TextColumn::make('grand_total')
                    ->label('Total')
                    ->money('IDR', locale: 'id')
                    ->sortable(),

                Tables\Columns\TextColumn::make('payment_method')
                    ->label('Metode')
                    ->badge()
                    ->formatStateUsing(fn (string $state) => match ($state) {
                        'transfer' => 'Transfer',
                        'dp50' => 'DP 50%',
                        'ewallet' => 'QRIS',
                        'cod' => 'COD',
                        default => $state,
                    }),

                Tables\Columns\TextColumn::make('payment_status')
                    ->label('Pembayaran')
                    ->badge()
                    ->formatStateUsing(fn (?string $state) => self::PAYMENT_LABELS[$state ?: 'pending'] ?? ($state ?: 'pending'))
                    ->color(fn (?string $state) => match ($state ?: 'pending') {
                        'paid' => 'success',
                        'submitted', 'refund_pending' => 'warning',
                        'pending' => 'gray',
                        'failed', 'expired', 'cancelled' => 'danger',
                        default => 'gray',
                    }),

                Tables\Columns\SelectColumn::make('status')
                    ->label('Status')
                    ->options(fn (Order $record) => self::allowedStatusOptions($record))
                    ->selectablePlaceholder(false),

                Tables\Columns\TextColumn::make('created_at')
                    ->label('Masuk')
                    ->dateTime('d M Y H:i')
                    ->sortable(),

                Tables\Columns\TextColumn::make('reviews_avg_rating')
                    ->label('Rating')
                    ->avg('reviews', 'rating')
                    ->formatStateUsing(fn ($state) => $state ? number_format((float) $state, 1).' / 5' : '-')
                    ->badge()
                    ->color(fn ($state) => $state ? 'warning' : 'gray'),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('status')
                    ->options(self::STATUS_LABELS),

                Tables\Filters\SelectFilter::make('payment_status')
                    ->label('Pembayaran')
                    ->options(self::PAYMENT_LABELS),

                Tables\Filters\Filter::make('created_at')
                    ->form([
                        Forms\Components\DatePicker::make('dari'),
                        Forms\Components\DatePicker::make('sampai'),
                    ])
                    ->query(function ($query, array $data) {
                        return $query
                            ->when($data['dari'], fn ($q, $d) => $q->whereDate('created_at', '>=', $d))
                            ->when($data['sampai'], fn ($q, $d) => $q->whereDate('created_at', '<=', $d));
                    }),
            ])
            ->headerActions([
                Tables\Actions\Action::make('exportOrdersCsv')
                    ->label('Export Rekap (Excel/CSV)')
                    ->icon('heroicon-o-arrow-down-tray')
                    ->color('gray')
                    ->action(function () {
                        $filename = 'rekap-pesanan-batik-daffa-'.now()->format('Y-m-d').'.csv';

                        return response()->streamDownload(function () {
                            $out = fopen('php://output', 'w');
                            fwrite($out, "\xEF\xBB\xBF");
                            fputcsv($out, ['Kode Pesanan', 'Tanggal', 'Penerima', 'No HP', 'Alamat', 'Item', 'Metode Bayar', 'Status Bayar', 'Status Pesanan', 'Subtotal (Rp)', 'Ongkir (Rp)', 'Total (Rp)', 'Catatan']);

                            Order::with('items.product:id,nama')->latest('created_at')->chunk(100, function ($rows) use ($out) {
                                foreach ($rows as $o) {
                                    $items = $o->items->map(function ($i) {
                                        $meta = collect([$i->variant, $i->size])->filter()->implode(', ');

                                        return ($i->product?->nama ?? 'Produk').($meta !== '' ? " ({$meta})" : '')." x{$i->qty}";
                                    })->implode('; ');
                                    fputcsv($out, [
                                        self::sanitizeCsvCell($o->order_code),
                                        self::sanitizeCsvCell($o->created_at?->format('Y-m-d H:i')),
                                        self::sanitizeCsvCell($o->recipient_name),
                                        self::sanitizeCsvCell($o->phone),
                                        self::sanitizeCsvCell($o->shipping_address),
                                        self::sanitizeCsvCell($items),
                                        self::sanitizeCsvCell(match ($o->payment_method) {
                                            'transfer' => 'Transfer Bank',
                                            'dp50' => 'DP 50% (Transfer)',
                                            'ewallet' => 'QRIS / E-Wallet',
                                            'cod' => 'COD',
                                            default => $o->payment_method,
                                        }),
                                        self::sanitizeCsvCell(self::PAYMENT_LABELS[$o->payment_status ?: 'pending'] ?? $o->payment_status),
                                        self::sanitizeCsvCell(self::STATUS_LABELS[$o->status] ?? $o->status),
                                        $o->subtotal,
                                        $o->shipping_cost,
                                        $o->grand_total,
                                        self::sanitizeCsvCell($o->note ?? ''),
                                    ]);
                                }
                            });

                            fclose($out);
                        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
                    }),
            ])
            ->actions([
                Tables\Actions\Action::make('viewProof')
                    ->label('Lihat Bukti')
                    ->icon('heroicon-o-photo')
                    ->color('info')
                    ->visible(fn (Order $r) => filled($r->payment_proof))
                    ->modalHeading(fn (Order $r) => "Bukti Pembayaran {$r->order_code}")
                    ->modalContent(function (Order $r): HtmlString {
                        $url = $r->resolvedPaymentProofUrl();
                        $sentAt = $r->payment_submitted_at?->format('d M Y H:i') ?? '-';
                        $total = 'Rp '.number_format((int) $r->grand_total, 0, ',', '.');
                        $isDp = $r->payment_method === 'dp50';
                        $dpText = $isDp
                            ? ' · DP 50%: <strong>Rp '.number_format((int) ceil($r->grand_total / 2), 0, ',', '.').'</strong>'
                            : '';

                        return new HtmlString(
                            '<div style="display:flex;flex-direction:column;gap:12px;">'
                            .'<div style="font-size:13px;color:#525252;">Penerima: <strong>'.e($r->recipient_name).'</strong> · Total: <strong>'.e($total).'</strong>'.$dpText.'<br>Dikirim: '.e($sentAt).'</div>'
                            .'<a href="'.e($url).'" target="_blank" rel="noreferrer">'
                            .'<img src="'.e($url).'" alt="Bukti pembayaran" style="width:100%;max-height:460px;object-fit:contain;border-radius:6px;border:1px solid #E5E7EB;background:#FAFAFA;" />'
                            .'</a></div>'
                        );
                    })
                    ->modalSubmitAction(false)
                    ->modalCancelActionLabel('Tutup'),

                Tables\Actions\Action::make('markPaid')
                    ->label('Verifikasi Lunas')
                    ->icon('heroicon-o-banknotes')
                    ->color('success')
                    ->visible(fn (Order $r) => $r->status !== 'batal' && (
                        ($r->payment_status ?: 'pending') === 'submitted'
                        || ($r->payment_method === 'cod' && ($r->payment_status ?: 'pending') === 'pending')
                    ))
                    ->requiresConfirmation()
                    ->modalHeading(fn (Order $r) => "Verifikasi Pembayaran {$r->order_code}?")
                    ->modalDescription('Pastikan bukti transfer / mutasi rekening atau QRIS sudah cocok. Pesanan akan otomatis berubah ke status Diproses.')
                    ->action(function (Order $record): void {
                        $updates = ['payment_status' => 'paid'];
                        if ($record->status === 'baru') {
                            $updates['status'] = 'diproses';
                        }
                        $record->update($updates);

                        Notification::make()
                            ->title("Pembayaran {$record->order_code} terverifikasi lunas")
                            ->body('Status pesanan diperbarui ke Diproses. Anda bisa langsung mengabari pelanggan via WhatsApp.')
                            ->success()
                            ->actions([
                                NotificationAction::make('contactCustomer')
                                    ->label('Hubungi Pelanggan via WA')
                                    ->url(self::customerWaUrl($record), shouldOpenInNewTab: true),
                            ])
                            ->send();
                    }),

                Tables\Actions\Action::make('rejectProof')
                    ->label('Tolak Bukti')
                    ->icon('heroicon-o-x-circle')
                    ->color('danger')
                    ->visible(fn (Order $r) => ($r->payment_status ?: 'pending') === 'submitted' && $r->status === 'baru')
                    ->requiresConfirmation()
                    ->modalHeading(fn (Order $r) => "Tolak Bukti Pembayaran {$r->order_code}?")
                    ->modalDescription('Status pembayaran akan dikembalikan ke Belum Bayar agar pelanggan mengunggah ulang bukti yang valid.')
                    ->action(function (Order $record): void {
                        $oldProof = $record->payment_proof;
                        $record->update([
                            'payment_status' => 'pending',
                            'payment_proof' => null,
                            'payment_submitted_at' => null,
                        ]);

                        if (filled($oldProof)) {
                            foreach (['local', 'public'] as $diskName) {
                                if (Storage::disk($diskName)->exists($oldProof)) {
                                    Storage::disk($diskName)->delete($oldProof);
                                }
                            }
                            PersistentMedia::forget($oldProof);
                        }

                        Notification::make()
                            ->title("Bukti pembayaran {$record->order_code} ditolak")
                            ->body('Pelanggan akan diminta mengunggah bukti pembayaran yang sesuai di halaman pesanan.')
                            ->warning()
                            ->send();
                    }),

                Tables\Actions\Action::make('confirmOrder')
                    ->label('Konfirmasi')
                    ->icon('heroicon-o-check-circle')
                    ->color('primary')
                    ->visible(fn (Order $r) => $r->status === 'baru' && (
                        $r->payment_method === 'cod'
                        || in_array($r->payment_status ?: 'pending', ['submitted', 'paid'], true)
                    ))
                    ->requiresConfirmation()
                    ->modalHeading(fn (Order $r) => "Konfirmasi Pesanan {$r->order_code}?")
                    ->modalDescription('Status pesanan akan diubah menjadi Diproses. Setelah itu Anda dapat langsung menghubungi pelanggan via WhatsApp.')
                    ->action(function (Order $record): void {
                        $record->update(['status' => 'diproses']);

                        Notification::make()
                            ->title("Pesanan {$record->order_code} dikonfirmasi")
                            ->body("Status diubah ke Diproses. Klik tombol di bawah untuk mengabari {$record->recipient_name} via WhatsApp.")
                            ->success()
                            ->actions([
                                NotificationAction::make('contactCustomer')
                                    ->label('Hubungi Pelanggan via WA')
                                    ->url(self::customerWaUrl($record), shouldOpenInNewTab: true),
                            ])
                            ->send();
                    }),

                Tables\Actions\Action::make('markShipped')
                    ->label('Kirim Paket')
                    ->icon('heroicon-o-truck')
                    ->color('primary')
                    ->visible(fn (Order $r) => $r->status === 'diproses')
                    ->requiresConfirmation()
                    ->modalHeading(fn (Order $r) => "Tandai Pesanan {$r->order_code} Sudah Dikirim?")
                    ->modalDescription('Setelah status diubah ke Dikirim, pelanggan baru dapat menekan tombol Konfirmasi Pesanan Diterima di website.')
                    ->action(function (Order $record): void {
                        $record->update(['status' => 'dikirim']);

                        Notification::make()
                            ->title("Pesanan {$record->order_code} ditandai Dikirim")
                            ->body("Kabari {$record->recipient_name} bahwa paket sudah dikirim beserta nomor resi via WhatsApp.")
                            ->success()
                            ->actions([
                                NotificationAction::make('contactShipped')
                                    ->label('Kabari Pelanggan via WA')
                                    ->url(self::customerWaUrl($record), shouldOpenInNewTab: true),
                            ])
                            ->send();
                    }),

                Tables\Actions\Action::make('wa')
                    ->label('Hubungi WA')
                    ->icon('heroicon-o-chat-bubble-left-right')
                    ->color('success')
                    ->url(fn (Order $r) => self::customerWaUrl($r), shouldOpenInNewTab: true),

                Tables\Actions\Action::make('printNota')
                    ->label('Nota')
                    ->icon('heroicon-o-printer')
                    ->color('gray')
                    ->url(fn (Order $r) => route('admin.orders.nota', $r), shouldOpenInNewTab: true),

                Tables\Actions\ViewAction::make()->label('Lihat'),
                Tables\Actions\EditAction::make()->label('Edit'),
                Tables\Actions\DeleteAction::make()->label('Hapus'),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make()->label('Hapus Terpilih'),
                ]),
            ])
            ->defaultSort('created_at', 'desc')
            ->poll('30s');
    }

    /** Mencegah CSV Formula Injection (Excel/Calc DDE) pada nilai teks dari input pelanggan. */
    public static function sanitizeCsvCell(mixed $value): string
    {
        $str = (string) ($value ?? '');
        if ($str !== '' && preg_match('/^\s*[=+\-@\t\r]/', $str) === 1) {
            return "'".$str;
        }

        return $str;
    }

    /** Template pesan WhatsApp dari Admin ke Customer sesuai status pesanan. */
    public static function customerWaUrl(Order $order): string
    {
        $order->loadMissing('items.product:id,nama');

        $phone = preg_replace('/\D/', '', (string) $order->phone);
        if (str_starts_with($phone, '0')) {
            $phone = '62'.substr($phone, 1);
        } elseif (! str_starts_with($phone, '62')) {
            $phone = '62'.$phone;
        }

        $itemsText = $order->items
            ->map(function ($i) {
                $meta = collect([$i->variant, $i->size])->filter()->implode(', ');

                return ($i->product?->nama ?? 'Produk').($meta !== '' ? " ({$meta})" : '')." x{$i->qty}";
            })
            ->implode(', ');

        $total = 'Rp '.number_format((int) $order->grand_total, 0, ',', '.');
        $method = match ($order->payment_method) {
            'transfer' => 'Transfer Bank (Lunas)',
            'dp50' => 'DP 50% (Transfer Bank)',
            'ewallet' => 'QRIS / E-Wallet',
            'cod' => 'COD (Bayar di Tempat)',
            default => $order->payment_method,
        };

        $text = match ($order->status) {
            'dikirim' => "Halo Kak {$order->recipient_name}, pesanan Batik Daffa Anda dengan kode *{$order->order_code}* ({$itemsText}) sudah kami kirim ke alamat tujuan. Terima kasih telah berbelanja di Batik Daffa!",
            'selesai' => "Halo Kak {$order->recipient_name}, terima kasih telah berbelanja di Batik Daffa. Semoga pesanan *{$order->order_code}* berkenan dan nyaman dikenakan.",
            'batal' => "Halo Kak {$order->recipient_name}, kami menginformasikan bahwa pesanan Batik Daffa *{$order->order_code}* telah dibatalkan. Silakan kabari kami bila ingin memesan kembali.",
            default => "Halo Kak {$order->recipient_name}, terima kasih telah berbelanja di Batik Daffa.\n\nPesanan Anda dengan kode *{$order->order_code}* sudah kami terima & konfirmasi:\n• Item: {$itemsText}\n• Total: {$total}\n• Metode: {$method}\n• Alamat: {$order->shipping_address}\n\nKami akan segera mengabarkan detail pengiriman dan resi kepada Anda. Terima kasih!",
        };

        return 'https://wa.me/'.$phone.'?text='.rawurlencode($text);
    }

    public static function getRelations(): array
    {
        return [
            RelationManagers\ItemsRelationManager::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListOrders::route('/'),
            'view' => Pages\ViewOrder::route('/{record}'),
            'edit' => Pages\EditOrder::route('/{record}/edit'),
        ];
    }
}
