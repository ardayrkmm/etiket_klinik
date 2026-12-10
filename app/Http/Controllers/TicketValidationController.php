<?php

namespace App\Http\Controllers;

use App\Http\Requests\TicketLookupRequest;
use App\Models\Ticket;
use App\Services\TicketService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class TicketValidationController extends Controller
{
    public function __construct(
        private readonly TicketService $ticketService
    ) {
    }

    public function index(Request $request): View
    {
        $kode = trim((string) $request->query('kode', ''));
        $ticket = $kode !== '' ? $this->ticketService->findByCodeOrToken($kode) : null;
        $notFound = $kode !== '' && $ticket === null;

        $recentCheckIns = Ticket::with(['schedule.patient', 'schedule.therapist', 'schedule.service', 'validator'])
            ->whereNotNull('waktu_checkin')
            ->whereBetween('waktu_checkin', [Carbon::today()->startOfDay(), Carbon::today()->endOfDay()])
            ->orderByDesc('waktu_checkin')
            ->limit(10)
            ->get();

        return view('validasi.index', compact('kode', 'ticket', 'notFound', 'recentCheckIns'));
    }

    public function lookup(TicketLookupRequest $request): RedirectResponse
    {
        return redirect()->route('validasi.index', [
            'kode' => trim($request->validated('kode')),
        ]);
    }

    public function checkIn(Request $request, Ticket $tiket): RedirectResponse
    {
        $validated = $this->ticketService->validateCheckIn($tiket, $request->user());

        return redirect()
            ->route('validasi.index', ['kode' => $validated->kode_booking])
            ->with('success', "Tiket {$validated->kode_booking} berhasil divalidasi (Check-In).");
    }
}
