<?php

namespace App\Http\Resources;

use App\Models\AppRelease;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin AppRelease
 */
class AppReleaseResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'platform' => $this->platform,
            'version' => $this->version,
            'download_url' => $this->download_url,
            'mirror_url' => $this->mirror_url,
            'sha256' => $this->sha256,
            'file_size_bytes' => $this->file_size_bytes,
            'release_notes' => $this->release_notes,
            'is_active' => $this->is_active,
            'published_at' => $this->published_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
