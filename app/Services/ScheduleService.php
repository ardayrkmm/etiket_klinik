<?php

namespace App\Services;

use App\Models\Schedule;
use App\Models\Service;
use App\Models\Therapist;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ScheduleService
{
    public function __construct(
        private readonly TicketService $ticketService
    ) {
    }

    /**
     * Buat jadwal terapi baru beserta e-tiketnya setelah cek bentrok terapis.
     *
     * @throws ValidationException
     */
    public function createSchedule(array $data, User $creator): Schedule
    {
        try {
            return DB::transaction(function () use ($data, $creator) {
                // Kunci baris terapis untuk menserialkan pengecekan bentrok rentang jam.
                Therapist::query()->lockForUpdate()->findOrFail($data['terapis_id']);

                $service = Service::findOrFail($data['layanan_id']);
                [$jamMulai, $jamSelesai] = $this->calculateTimeRange($data['jam_mulai'], $service->durasi_menit);

                $this->assertNoTherapistConflict(
                    (int) $data['terapis_id'],
                    $data['tanggal'],
                    $jamMulai,
                    $jamSelesai
                );

                $schedule = Schedule::create([
                    'pasien_id' => $data['pasien_id'],
                    'terapis_id' => $data['terapis_id'],
                    'layanan_id' => $data['layanan_id'],
                    'dibuat_oleh' => $creator->id,
                    'tanggal' => $data['tanggal'],
                    'jam_mulai' => $jamMulai,
                    'jam_selesai' => $jamSelesai,
                    'status' => Schedule::STATUS_TERJADWAL,
                    'catatan' => $data['catatan'] ?? null,
                ]);

                $this->ticketService->generateForSchedule($schedule);

                return $schedule->load(['patient', 'therapist', 'service', 'ticket']);
            });
        } catch (QueryException $e) {
            if ($this->isUniqueConstraintViolation($e)) {
                throw ValidationException::withMessages([
                    'jam_mulai' => 'Slot jadwal terapis tersebut baru saja terisi. Silakan pilih jam mulai lain.',
                ]);
            }

            throw $e;
        }
    }

    /**
     * Perbarui jadwal terapi yang sudah ada dengan pengecekan bentrok.
     *
     * @throws ValidationException
     */
    public function updateSchedule(Schedule $schedule, array $data): Schedule
    {
        try {
            return DB::transaction(function () use ($schedule, $data) {
                $therapistIds = collect([(int) $schedule->terapis_id, (int) $data['terapis_id']])
                    ->unique()
                    ->sort()
                    ->values();
                Therapist::query()->whereIn('id', $therapistIds)->lockForUpdate()->get();

                $lockedSchedule = Schedule::query()->lockForUpdate()->findOrFail($schedule->id);
                $service = Service::findOrFail($data['layanan_id']);
                [$jamMulai, $jamSelesai] = $this->calculateTimeRange($data['jam_mulai'], $service->durasi_menit);

                $status = $data['status'] ?? $lockedSchedule->status;

                if ($status !== Schedule::STATUS_BATAL) {
                    $this->assertNoTherapistConflict(
                        (int) $data['terapis_id'],
                        $data['tanggal'],
                        $jamMulai,
                        $jamSelesai,
                        $lockedSchedule->id
                    );
                } else {
                    $this->assertExactSlotAvailable(
                        (int) $data['terapis_id'],
                        $data['tanggal'],
                        $jamMulai,
                        $lockedSchedule->id
                    );
                }

                $lockedSchedule->update([
                    'pasien_id' => $data['pasien_id'],
                    'terapis_id' => $data['terapis_id'],
                    'layanan_id' => $data['layanan_id'],
                    'tanggal' => $data['tanggal'],
                    'jam_mulai' => $jamMulai,
                    'jam_selesai' => $jamSelesai,
                    'status' => $status,
                    'catatan' => $data['catatan'] ?? null,
                ]);

                return $lockedSchedule->fresh(['patient', 'therapist', 'service', 'ticket']);
            });
        } catch (QueryException $e) {
            if ($this->isUniqueConstraintViolation($e)) {
                throw ValidationException::withMessages([
                    'jam_mulai' => 'Slot jadwal terapis tersebut sudah terisi. Silakan pilih jam mulai lain.',
                ]);
            }

            throw $e;
        }
    }

    /**
     * Ubah status jadwal.
     */
    public function updateStatus(Schedule $schedule, string $status, ?User $staff = null): Schedule
    {
        return DB::transaction(function () use ($schedule, $status, $staff) {
            $schedule->loadMissing('ticket');

            if ($status === Schedule::STATUS_HADIR && $schedule->ticket && $schedule->ticket->waktu_checkin === null && $staff) {
                $schedule->ticket->update([
                    'divalidasi_oleh' => $staff->id,
                    'waktu_checkin' => now(),
                ]);
            }

            $schedule->update(['status' => $status]);

            return $schedule->fresh(['patient', 'therapist', 'service', 'ticket']);
        });
    }

    /**
     * Hitung jam mulai (HH:MM:00) dan jam selesai (HH:MM:00) berdasarkan durasi layanan.
     *
     * @return array{0: string, 1: string}
     */
    public function calculateTimeRange(string $jamMulai, int $durasiMenit): array
    {
        $start = Carbon::today()->setTimeFromTimeString(substr($jamMulai, 0, 5).':00');
        $end = $start->copy()->addMinutes($durasiMenit);

        if (! $end->isSameDay($start)) {
            throw ValidationException::withMessages([
                'jam_mulai' => 'Jam selesai sesi tidak boleh melewati tengah malam (24:00).',
            ]);
        }

        return [$start->format('H:i:s'), $end->format('H:i:s')];
    }

    /**
     * Pastikan tidak ada jadwal terapis yang bentrok pada tanggal dan rentang jam tersebut.
     *
     * @throws ValidationException
     */
    private function assertNoTherapistConflict(
        int $therapistId,
        string $tanggal,
        string $jamMulai,
        string $jamSelesai,
        ?int $ignoreScheduleId = null
    ): void {
        $overlap = Schedule::query()
            ->where('terapis_id', $therapistId)
            ->whereDate('tanggal', $tanggal)
            ->where('status', '!=', Schedule::STATUS_BATAL)
            ->when($ignoreScheduleId, fn ($q) => $q->where('id', '!=', $ignoreScheduleId))
            ->where('jam_mulai', '<', $jamSelesai)
            ->where('jam_selesai', '>', $jamMulai)
            ->with('patient')
            ->first();

        if ($overlap) {
            throw ValidationException::withMessages([
                'jam_mulai' => sprintf(
                    'Jadwal terapis bentrok dengan sesi %s (%s). Silakan pilih jam atau terapis lain.',
                    $overlap->patient->nama,
                    $overlap->time_range
                ),
            ]);
        }

        $this->assertExactSlotAvailable($therapistId, $tanggal, $jamMulai, $ignoreScheduleId);
    }

    /**
     * Pastikan kombinasi unik (terapis_id, tanggal, jam_mulai) belum dipakai (termasuk jadwal berstatus batal).
     *
     * @throws ValidationException
     */
    private function assertExactSlotAvailable(
        int $therapistId,
        string $tanggal,
        string $jamMulai,
        ?int $ignoreScheduleId = null
    ): void {
        $exactSlot = Schedule::query()
            ->where('terapis_id', $therapistId)
            ->whereDate('tanggal', $tanggal)
            ->where('jam_mulai', $jamMulai)
            ->when($ignoreScheduleId, fn ($q) => $q->where('id', '!=', $ignoreScheduleId))
            ->first();

        if ($exactSlot) {
            throw ValidationException::withMessages([
                'jam_mulai' => 'Slot jam mulai tersebut sudah terdaftar di database (status: '.$exactSlot->status_label.'). Silakan ubah jadwal tersebut atau pilih jam mulai lain.',
            ]);
        }
    }

    private function isUniqueConstraintViolation(QueryException $e): bool
    {
        return (string) $e->getCode() === '23000';
    }
}
