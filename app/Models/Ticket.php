<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Ticket extends Model
{
    use HasFactory;

    protected $table = 'tiket';

    protected $fillable = [
        'jadwal_id',
        'kode_booking',
        'token',
        'divalidasi_oleh',
        'waktu_checkin',
    ];

    protected $casts = [
        'waktu_checkin' => 'datetime',
    ];

    public function schedule(): BelongsTo
    {
        return $this->belongsTo(Schedule::class, 'jadwal_id');
    }

    public function validator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'divalidasi_oleh');
    }

    /**
     * Gunakan kolom token untuk route model binding.
     */
    public function getRouteKeyName(): string
    {
        return 'token';
    }
}
