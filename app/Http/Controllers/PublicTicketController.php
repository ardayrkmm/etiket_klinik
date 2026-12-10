<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Services\TicketService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response;
use Illuminate\View\View;

class PublicTicketController extends Controller
{
    public function __construct(
        private readonly TicketService $ticketService
    ) {
    }

    public function show(Ticket $tiket): View
    {
        $tiket->load(['schedule.patient', 'schedule.therapist', 'schedule.service']);
        $qrDataUri = $this->ticketService->buildQrDataUri($tiket, 180);

        return view('tiket.show', [
            'ticket' => $tiket,
            'qrDataUri' => $qrDataUri,
        ]);
    }

    public function pdf(Ticket $tiket): Response
    {
        $tiket->load(['schedule.patient', 'schedule.therapist', 'schedule.service']);
        $qrDataUri = $this->ticketService->buildQrDataUri($tiket, 150);

        $pdf = Pdf::loadView('tiket.pdf', [
            'ticket' => $tiket,
            'qrDataUri' => $qrDataUri,
        ])->setPaper('a5', 'portrait');

        return $pdf->download("etiket-{$tiket->kode_booking}.pdf");
    }
}
