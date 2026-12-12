<?php

namespace App\Models;

use App\Support\PersistentMedia;
use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    private const MEDIA_KEYS = [
        'featured_image',
        'pay_qris_image',
        'event_modal_image',
    ];

    protected $fillable = ['key', 'value'];

    protected static function booted(): void
    {
        static::saved(function (SiteSetting $setting) {
            if (in_array($setting->key, self::MEDIA_KEYS, true)) {
                PersistentMedia::remember($setting->value);
            }
        });
    }

    public static function getValue(string $key, ?string $default = null): ?string
    {
        $row = static::where('key', $key)->first();

        return ($row && $row->value !== null && $row->value !== '') ? $row->value : $default;
    }

    public static function setValue(string $key, ?string $value): void
    {
        static::updateOrCreate(['key' => $key], ['value' => $value]);
    }
}
