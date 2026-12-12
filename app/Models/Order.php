<?php

namespace App\Models;

use App\Support\PersistentMedia;
use DomainException;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

class Order extends Model
{
    use HasFactory;

    public const STATUSES = ['baru', 'diproses', 'dikirim', 'selesai', 'batal'];

    public const PAYMENT_STATUSES = [
        'pending',
        'submitted',
        'paid',
        'failed',
        'expired',
        'cancelled',
        'refund_pending',
        'refunded',
    ];

    public const ALLOWED_STATUS_TRANSITIONS = [
        'baru' => ['diproses', 'dikirim', 'batal'],
        'diproses' => ['dikirim', 'selesai', 'batal'],
        'dikirim' => ['selesai', 'batal'],
        'selesai' => [],
        'batal' => [],
    ];

    public const ALLOWED_PAYMENT_TRANSITIONS = [
        'pending' => ['submitted', 'paid', 'failed', 'expired', 'cancelled'],
        'submitted' => ['paid', 'pending', 'failed', 'cancelled'],
        'failed' => ['pending', 'submitted', 'cancelled'],
        'expired' => ['cancelled'],
        'paid' => ['refund_pending', 'refunded'],
        'refund_pending' => ['refunded', 'paid'],
        'refunded' => [],
        'cancelled' => [],
    ];

    protected $fillable = [
        'order_code',
        'idempotency_key',
        'user_id',
        'recipient_name',
        'phone',
        'shipping_address',
        'note',
        'payment_method',
        'payment_status',
        'payment_proof',
        'payment_submitted_at',
        'subtotal',
        'shipping_cost',
        'grand_total',
        'status',
        'paid_at',
    ];

    protected $casts = [
        'subtotal' => 'integer',
        'shipping_cost' => 'integer',
        'grand_total' => 'integer',
        'paid_at' => 'datetime',
        'payment_submitted_at' => 'datetime',
        'stock_restored_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::saving(function (Order $order) {
            $order->subtotal = max(0, (int) $order->subtotal);
            $order->shipping_cost = max(0, (int) $order->shipping_cost);
            $order->grand_total = $order->subtotal + $order->shipping_cost;

            $order->status = $order->status ?: 'baru';
            $order->payment_status = $order->payment_status ?: 'pending';

            if (! in_array($order->status, self::STATUSES, true)) {
                throw new DomainException("Status pesanan '{$order->status}' tidak valid.");
            }

            if (! in_array($order->payment_status, self::PAYMENT_STATUSES, true)) {
                throw new DomainException("Status pembayaran '{$order->payment_status}' tidak valid.");
            }

            if ($order->exists && $order->isDirty('status')) {
                $fromStatus = (string) ($order->getOriginal('status') ?: 'baru');
                $toStatus = (string) $order->status;

                if (! $order->canTransitionStatusTo($toStatus, $fromStatus)) {
                    throw new DomainException("Transisi status pesanan dari '{$fromStatus}' ke '{$toStatus}' tidak diizinkan.");
                }

                if ($toStatus === 'batal' && ! $order->isDirty('payment_status')) {
                    $curPay = (string) ($order->getOriginal('payment_status') ?: 'pending');
                    if (in_array($curPay, ['pending', 'submitted', 'failed', 'expired'], true)) {
                        $order->payment_status = 'cancelled';
                    } elseif ($curPay === 'paid') {
                        $order->payment_status = 'refund_pending';
                    }
                }
            }

            if ($order->exists && $order->isDirty('payment_status')) {
                $fromPay = (string) ($order->getOriginal('payment_status') ?: 'pending');
                $toPay = (string) $order->payment_status;

                if (! $order->canTransitionPaymentTo($toPay, $fromPay)) {
                    throw new DomainException("Transisi status pembayaran dari '{$fromPay}' ke '{$toPay}' tidak diizinkan.");
                }
            }

            if ($order->payment_status === 'paid' && $order->paid_at === null) {
                $order->paid_at = now();
            }
        });

        static::saved(function (Order $order) {
            if ($order->wasChanged('status') && $order->status === 'batal' && $order->stock_restored_at === null) {
                $order->restoreStockAtomically();
            }

            if (filled($order->payment_proof)) {
                PersistentMedia::remember($order->payment_proof, 'local');
            }
        });
    }

    public function canTransitionStatusTo(string $to, ?string $from = null): bool
    {
        $from ??= (string) ($this->getOriginal('status') ?: $this->status ?: 'baru');
        if ($to === $from) {
            return true;
        }

        return in_array($to, self::ALLOWED_STATUS_TRANSITIONS[$from] ?? [], true);
    }

    public function canTransitionPaymentTo(string $to, ?string $from = null): bool
    {
        $from ??= (string) ($this->getOriginal('payment_status') ?: $this->payment_status ?: 'pending');
        if ($to === $from) {
            return true;
        }

        return in_array($to, self::ALLOWED_PAYMENT_TRANSITIONS[$from] ?? [], true);
    }

    /**
     * Mengembalikan stok item secara atomik dan idempoten tepat satu kali saat pesanan dibatalkan.
     */
    public function restoreStockAtomically(): void
    {
        DB::transaction(function () {
            /** @var Order|null $locked */
            $locked = static::whereKey($this->id)->lockForUpdate()->first();
            if (! $locked || $locked->stock_restored_at !== null || $locked->status !== 'batal') {
                return;
            }

            $locked->load('items');
            $productIds = $locked->items->pluck('product_id')->filter()->unique()->sort()->values();
            $products = Product::whereIn('id', $productIds)->lockForUpdate()->get()->keyBy('id');

            foreach ($locked->items as $item) {
                $product = $item->product_id ? ($products[$item->product_id] ?? null) : null;
                if ($product && $item->qty > 0) {
                    $product->adjustStock($item->variant, (int) $item->qty);
                }
            }

            $now = now();
            $locked->forceFill(['stock_restored_at' => $now])->saveQuietly();
            $this->setRawAttributes(array_merge($this->getAttributes(), [
                'stock_restored_at' => $now,
            ]), true);
        });
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function resolvedPaymentProofUrl(): ?string
    {
        if (! filled($this->payment_proof)) {
            return null;
        }

        if (str_starts_with($this->payment_proof, 'http://') || str_starts_with($this->payment_proof, 'https://')) {
            return $this->payment_proof;
        }

        return route('order.payment-proof.show', ['orderCode' => $this->order_code], false);
    }

    public function getRouteKeyName(): string
    {
        return 'order_code';
    }
}
