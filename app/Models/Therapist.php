<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Therapist extends Model
{
    use HasFactory;

    protected $table = 'terapis';

    protected $fillable = [
        'nama',
        'no_wa',
        'aktif',
    ];

    protected $casts = [
        'aktif' => 'boolean',
    ];

    /**
     * Jadwal sesi terapi yang ditangani terapis.
     */
    public function schedules(): HasMany
    {
        return $this->hasMany(Schedule::class, 'terapis_id');
    }

    /**
     * Scope hanya terapis yang aktif.
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('aktif', true);
    }
}
