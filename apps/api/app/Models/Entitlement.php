<?php

namespace App\Models;

use Database\Factories\EntitlementFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'user_id',
    'package_id',
    'status',
    'starts_at',
    'ends_at',
    'duration_days',
    'traffic_quota_gb',
    'traffic_used_gb',
    'traffic_exhausted',
    'queue_position',
])]
class Entitlement extends Model
{
    /** @use HasFactory<EntitlementFactory> */
    use HasFactory;

    public const STATUS_ACTIVE = 'active';

    public const STATUS_QUEUED = 'queued';

    public const STATUS_EXHAUSTED = 'exhausted';

    public const STATUS_EXPIRED = 'expired';

    /**
     * @return BelongsTo<Package, $this>
     */
    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'duration_days' => 'integer',
            'traffic_quota_gb' => 'integer',
            'traffic_used_gb' => 'integer',
            'traffic_exhausted' => 'boolean',
            'queue_position' => 'integer',
        ];
    }

    public function isActive(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    public function isQueued(): bool
    {
        return $this->status === self::STATUS_QUEUED;
    }
}
