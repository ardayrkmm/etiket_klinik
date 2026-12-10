<?php

namespace App\Http\Controllers;

use App\Models\Patient;
use App\Models\Schedule;
use App\Models\Service;
use App\Models\Therapist;
use Carbon\Carbon;
use Illuminate\View\View;

class DashboardController extends Controller
{
    public function __invoke(): View
    {
        $today = Carbon::today();
        $todayString = $today->toDateString();

        $todaySchedules = Schedule::with(['patient', 'therapist', 'service', 'ticket'])
            ->where('tanggal', $todayString)
            ->orderBy('jam_mulai')
            ->paginate(15)
            ->withQueryString();

        $statusCounts = Schedule::where('tanggal', $todayString)
            ->pluck('status')
            ->countBy();

        $stats = [
            'total_hari_ini' => $statusCounts->sum(),
            'terjadwal' => $statusCounts->get(Schedule::STATUS_TERJADWAL, 0),
            'hadir' => $statusCounts->get(Schedule::STATUS_HADIR, 0),
            'selesai' => $statusCounts->get(Schedule::STATUS_SELESAI, 0),
            'total_pasien' => Patient::count(),
            'terapis_aktif' => Therapist::active()->count(),
            'total_layanan' => Service::count(),
        ];

        return view('dashboard', compact('todaySchedules', 'stats', 'today'));
    }
}
