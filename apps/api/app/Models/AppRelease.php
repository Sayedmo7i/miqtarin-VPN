<?php

namespace App\Models;

use Database\Factories\AppReleaseFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'platform',
    'version',
    'download_url',
    'mirror_url',
    'sha256',
    'file_size_bytes',
    'release_notes',
    'is_active',
    'published_at',
])]
class AppRelease extends Model
{
    /** @use HasFactory<AppReleaseFactory> */
    use HasFactory;

    public const PLATFORM_ANDROID = 'android';

    public const PLATFORM_WINDOWS = 'windows';

    public const PLATFORM_IOS_GUIDE = 'ios_guide';

    /** @var list<string> */
    public const PLATFORMS = [
        self::PLATFORM_ANDROID,
        self::PLATFORM_WINDOWS,
        self::PLATFORM_IOS_GUIDE,
    ];

    /** @var list<string> */
    public const BINARY_PLATFORMS = [
        self::PLATFORM_ANDROID,
        self::PLATFORM_WINDOWS,
    ];

    /**
     * @param  Builder<AppRelease>  $query
     * @return Builder<AppRelease>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'file_size_bytes' => 'integer',
            'is_active' => 'boolean',
            'published_at' => 'datetime',
        ];
    }
}
