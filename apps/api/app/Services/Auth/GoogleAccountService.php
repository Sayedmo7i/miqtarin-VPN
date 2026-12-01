<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Support\Str;
use Laravel\Socialite\Contracts\User as SocialiteUser;

class GoogleAccountService
{
    public function resolve(SocialiteUser $googleUser): User
    {
        $googleId = $googleUser->getId();
        $email = $googleUser->getEmail();

        $byGoogleId = User::query()->where('google_id', $googleId)->first();
        if ($byGoogleId !== null) {
            return $byGoogleId;
        }

        if ($email !== null) {
            $byEmail = User::query()->where('email', $email)->first();
            if ($byEmail !== null) {
                return $this->linkGoogleIdentity($byEmail, $googleId, $email);
            }
        }

        return $this->createFromGoogle($googleUser, $googleId, $email);
    }

    private function linkGoogleIdentity(User $user, string $googleId, string $email): User
    {
        $user->google_id = $googleId;

        if ($user->email === null) {
            $user->email = $email;
        }

        if ($user->email_verified_at === null) {
            $user->email_verified_at = now();
        }

        $user->save();

        return $user;
    }

    private function createFromGoogle(SocialiteUser $googleUser, string $googleId, ?string $email): User
    {
        return User::query()->create([
            'username' => $this->generateUniqueUsername($googleUser, $email),
            'email' => $email,
            'email_verified_at' => $email !== null ? now() : null,
            'google_id' => $googleId,
            'password' => null,
        ]);
    }

    private function generateUniqueUsername(SocialiteUser $googleUser, ?string $email): string
    {
        $candidates = [];

        if ($email !== null) {
            $local = Str::before($email, '@');
            $candidates[] = $this->sanitizeUsername($local);
        }

        $nickname = $googleUser->getNickname();
        if ($nickname !== null) {
            $candidates[] = $this->sanitizeUsername($nickname);
        }

        $name = $googleUser->getName();
        if ($name !== null) {
            $candidates[] = $this->sanitizeUsername(Str::slug($name, '_'));
        }

        $candidates[] = 'user_'.$googleUser->getId();

        foreach ($candidates as $base) {
            if ($base === null || strlen($base) < 3) {
                continue;
            }

            $username = Str::limit($base, 32, '');
            if (! User::query()->where('username', $username)->exists()) {
                return $username;
            }

            for ($i = 0; $i < 20; $i++) {
                $suffix = '_'.Str::lower(Str::random(4));
                $candidate = Str::limit($base, 32 - strlen($suffix), '').$suffix;
                if (! User::query()->where('username', $candidate)->exists()) {
                    return $candidate;
                }
            }
        }

        do {
            $fallback = 'user_'.Str::lower(Str::random(12));
        } while (User::query()->where('username', $fallback)->exists());

        return $fallback;
    }

    private function sanitizeUsername(string $value): ?string
    {
        $value = Str::lower(trim($value));
        $value = preg_replace('/[^a-z0-9_-]+/', '_', $value) ?? '';
        $value = trim($value, '_-');

        if ($value === '' || strlen($value) < 3) {
            return null;
        }

        return Str::limit($value, 32, '');
    }
}
