<?php

namespace App\Services;

use App\Models\Schedule;
use App\Models\Ticket;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class TicketService
{
    /**
     * Membuat e-tiket unik untuk jadwal baru.
     */
    public function generateForSchedule(Schedule $schedule): Ticket
    {
        return DB::transaction(function () use ($schedule) {
            $dateCode = Carbon::parse($schedule->tanggal)->format('Ymd');
            $prefix = "FSX-{$dateCode}-";

            $lastCode = Ticket::where('kode_booking', 'like', "{$prefix}%")
                ->lockForUpdate()
                ->orderByDesc('kode_booking')
                ->value('kode_booking');

            $nextNumber = 1;
            if ($lastCode) {
                $suffix = (int) Str::afterLast($lastCode, '-');
                $nextNumber = $suffix + 1;
            }

            $kodeBooking = $prefix.str_pad((string) $nextNumber, 3, '0', STR_PAD_LEFT);

            do {
                $token = Str::random(40);
            } while (Ticket::where('token', $token)->exists());

            return Ticket::create([
                'jadwal_id' => $schedule->id,
                'kode_booking' => $kodeBooking,
                'token' => $token,
            ]);
        });
    }

    /**
     * Validasi check-in tiket oleh staf/admin.
     *
     * @throws ValidationException
     */
    public function validateCheckIn(Ticket $ticket, User $staff): Ticket
    {
        if (! $staff->isStaff()) {
            throw ValidationException::withMessages([
                'kode' => 'Hanya staf atau admin klinik yang dapat memvalidasi tiket.',
            ]);
        }

        return DB::transaction(function () use ($ticket, $staff) {
            $lockedTicket = Ticket::query()->lockForUpdate()->findOrFail($ticket->id);
            $schedule = Schedule::query()->lockForUpdate()->findOrFail($lockedTicket->jadwal_id);

            if ($schedule->status === Schedule::STATUS_HADIR || $lockedTicket->waktu_checkin !== null) {
                $waktu = $lockedTicket->waktu_checkin
                    ? $lockedTicket->waktu_checkin->timezone('Asia/Jakarta')->format('d/m/Y H:i')
                    : '-';

                throw ValidationException::withMessages([
                    'kode' => "Tiket {$lockedTicket->kode_booking} sudah check-in pada {$waktu} WIB.",
                ]);
            }

            if ($schedule->status === Schedule::STATUS_BATAL) {
                throw ValidationException::withMessages([
                    'kode' => "Tiket {$lockedTicket->kode_booking} tidak dapat divalidasi karena jadwal telah dibatalkan.",
                ]);
            }

            if ($schedule->status === Schedule::STATUS_TIDAK_HADIR) {
                throw ValidationException::withMessages([
                    'kode' => "Tiket {$lockedTicket->kode_booking} berstatus Tidak Hadir.",
                ]);
            }

            if ($schedule->status === Schedule::STATUS_SELESAI) {
                throw ValidationException::withMessages([
                    'kode' => "Sesi untuk tiket {$lockedTicket->kode_booking} sudah selesai.",
                ]);
            }

            $lockedTicket->update([
                'divalidasi_oleh' => $staff->id,
                'waktu_checkin' => now(),
            ]);

            $schedule->update([
                'status' => Schedule::STATUS_HADIR,
            ]);

            return $lockedTicket->fresh(['schedule.patient', 'schedule.therapist', 'schedule.service', 'validator']);
        });
    }

    /**
     * Cari tiket berdasarkan kode booking, token, atau URL e-tiket publik.
     */
    public function findByCodeOrToken(string $rawInput): ?Ticket
    {
        $query = trim($rawInput);
        if ($query === '') {
            return null;
        }

        if (str_contains($query, '/tiket/')) {
            $path = parse_url($query, PHP_URL_PATH) ?: $query;
            $segments = array_values(array_filter(explode('/', $path)));
            $tiketIndex = array_search('tiket', $segments, true);
            if ($tiketIndex !== false && isset($segments[$tiketIndex + 1])) {
                $query = $segments[$tiketIndex + 1];
            }
        }

        return Ticket::with(['schedule.patient', 'schedule.therapist', 'schedule.service', 'validator'])
            ->where('token', $query)
            ->orWhere('kode_booking', strtoupper($query))
            ->first();
    }

    /**
     * Hasilkan QR Code berformat SVG base64 data URI (kompatibel untuk browser, html2canvas, dan DomPDF).
     */
    public function buildQrDataUri(Ticket $ticket, int $size = 180): string
    {
        $url = route('tiket.show', $ticket->token);
        $svg = QrCode::format('svg')->size($size)->margin(1)->generate($url);

        return 'data:image/svg+xml;base64,'.base64_encode($svg);
    }

    /**
     * Susun tautan wa.me untuk mengirim e-tiket ke pasien (hanya digunakan pada UI staf).
     */
    public function buildWhatsAppUrl(Ticket $ticket): string
    {
        $ticket->loadMissing(['schedule.patient', 'schedule.therapist', 'schedule.service']);
        $schedule = $ticket->schedule;
        $patient = $schedule->patient;

        $clinicName = config('app.name', 'Klinik Fisioterapi');
        $tanggal = $schedule->tanggal->translatedFormat('l, d F Y');
        $ticketUrl = route('tiket.show', $ticket->token);

        $message = implode("\n", [
            "Halo {$patient->nama},",
            "Berikut adalah e-tiket jadwal fisioterapi Anda di *{$clinicName}*:",
            '',
            "Kode Booking: *{$ticket->kode_booking}*",
            "Layanan: {$schedule->service->nama}",
            "Terapis: {$schedule->therapist->nama}",
            "Tanggal: {$tanggal}",
            "Jam: {$schedule->time_range}",
            '',
            "Lihat & unduh e-tiket Anda di sini:",
            $ticketUrl,
            '',
            'Mohon tunjukkan e-tiket ini kepada staf klinik saat kedatangan. Terima kasih.',
        ]);

        return 'https://wa.me/'.$patient->whatsapp_number.'?text='.rawurlencode($message);
    }
}
