<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Service extends Model
{
    use HasFactory;

    protected $table = 'layanan';

    protected $fillable = [
        'nama',
        'durasi_menit',
        'harga',
    ];

    protected $casts = [
        'durasi_menit' => 'integer',
        'harga' => 'integer',
    ];

    /**
     * Jadwal yang menggunakan layanan ini.
     */
    public function schedules(): HasMany
    {
        return $this->hasMany(Schedule::class, 'layanan_id');
    }

    /**
     * Format harga dalam Rupiah.
     */
    public function getFormattedPriceAttribute(): string
    {
        return 'Rp '.number_format($this->harga, 0, ',', '.');
    }
}
