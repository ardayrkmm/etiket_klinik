<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Patient extends Model
{
    use HasFactory;

    protected $table = 'pasien';

    protected $fillable = [
        'nama',
        'no_wa',
        'tgl_lahir',
        'alamat',
    ];

    protected $casts = [
        'tgl_lahir' => 'date',
    ];

    /**
     * Riwayat jadwal terapi pasien.
     */
    public function schedules(): HasMany
    {
        return $this->hasMany(Schedule::class, 'pasien_id');
    }

    /**
     * Format nomor WhatsApp ke format internasional 62... untuk tautan wa.me.
     */
    public function getWhatsappNumberAttribute(): string
    {
        $digits = preg_replace('/\D+/', '', (string) $this->no_wa);

        if (str_starts_with($digits, '0')) {
            return '62'.substr($digits, 1);
        }

        if (str_starts_with($digits, '8')) {
            return '62'.$digits;
        }

        return $digits;
    }
}
