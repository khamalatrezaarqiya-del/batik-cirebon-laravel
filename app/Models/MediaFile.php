<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MediaFile extends Model
{
    protected $fillable = [
        'path',
        'mime_type',
        'size',
        'data_base64',
    ];

    protected $casts = [
        'size' => 'integer',
    ];
}
