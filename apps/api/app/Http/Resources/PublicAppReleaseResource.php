<?php

namespace App\Http\Resources;

use App\Models\AppRelease;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin AppRelease
 */
class PublicAppReleaseResource extends JsonResource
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
            'published_at' => $this->published_at?->toIso8601String(),
        ];
    }
}
