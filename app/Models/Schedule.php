<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Schedule extends Model
{
    use HasFactory;

    protected $table = 'jadwal';

    public const STATUS_TERJADWAL = 'terjadwal';
    public const STATUS_HADIR = 'hadir';
    public const STATUS_SELESAI = 'selesai';
    public const STATUS_BATAL = 'batal';
    public const STATUS_TIDAK_HADIR = 'tidak_hadir';

    public const STATUSES = [
        self::STATUS_TERJADWAL => 'Terjadwal',
        self::STATUS_HADIR => 'Hadir',
        self::STATUS_SELESAI => 'Selesai',
        self::STATUS_BATAL => 'Batal',
        self::STATUS_TIDAK_HADIR => 'Tidak Hadir',
    ];

    public const STATUS_BADGE_CLASSES = [
        self::STATUS_TERJADWAL => 'bg-sky-100 text-sky-800 border-sky-200',
        self::STATUS_HADIR => 'bg-emerald-100 text-emerald-800 border-emerald-200',
        self::STATUS_SELESAI => 'bg-slate-100 text-slate-700 border-slate-200',
        self::STATUS_BATAL => 'bg-rose-100 text-rose-800 border-rose-200',
        self::STATUS_TIDAK_HADIR => 'bg-amber-100 text-amber-800 border-amber-200',
    ];

    protected $fillable = [
        'pasien_id',
        'terapis_id',
        'layanan_id',
        'dibuat_oleh',
        'tanggal',
        'jam_mulai',
        'jam_selesai',
        'status',
        'catatan',
    ];

    protected $casts = [
        'tanggal' => 'date',
    ];

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'pasien_id');
    }

    public function therapist(): BelongsTo
    {
        return $this->belongsTo(Therapist::class, 'terapis_id');
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class, 'layanan_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dibuat_oleh');
    }

    public function ticket(): HasOne
    {
        return $this->hasOne(Ticket::class, 'jadwal_id');
    }

    public function getStatusLabelAttribute(): string
    {
        return self::STATUSES[$this->status] ?? ucfirst($this->status);
    }

    public function getStatusBadgeClassAttribute(): string
    {
        return self::STATUS_BADGE_CLASSES[$this->status] ?? 'bg-gray-100 text-gray-800 border-gray-200';
    }

    /**
     * Format rentang jam HH:MM - HH:MM WIB.
     */
    public function getTimeRangeAttribute(): string
    {
        return substr((string) $this->jam_mulai, 0, 5).' - '.substr((string) $this->jam_selesai, 0, 5).' WIB';
    }
}
