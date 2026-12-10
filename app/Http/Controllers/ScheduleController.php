<?php

namespace App\Http\Controllers;

use App\Http\Requests\ScheduleRequest;
use App\Http\Requests\ScheduleStatusRequest;
use App\Models\Patient;
use App\Models\Schedule;
use App\Models\Service;
use App\Models\Therapist;
use App\Services\ScheduleService;
use App\Services\TicketService;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class ScheduleController extends Controller
{
    public function __construct(
        private readonly ScheduleService $scheduleService,
        private readonly TicketService $ticketService
    ) {
    }

    public function index(Request $request): View
    {
        $viewMode = $request->query('view', 'list') === 'calendar' ? 'calendar' : 'list';
        $today = Carbon::today()->toDateString();

        $validator = Validator::make($request->query(), [
            'tanggal' => ['nullable', 'date_format:Y-m-d'],
            'terapis_id' => ['nullable', 'integer', 'min:1'],
            'status' => ['nullable', Rule::in(array_keys(Schedule::STATUSES))],
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $valid = $validator->valid();
        $tanggalInput = $request->query('tanggal');
        if ($tanggalInput === null) {
            $tanggal = $today;
        } elseif ($tanggalInput === '' && $viewMode === 'list') {
            $tanggal = '';
        } elseif (! $validator->errors()->has('tanggal') && is_string($valid['tanggal'] ?? null)) {
            $tanggal = $valid['tanggal'];
        } else {
            $tanggal = $today;
        }

        $terapisId = ! $validator->errors()->has('terapis_id') ? ($valid['terapis_id'] ?? null) : null;
        $status = ! $validator->errors()->has('status') ? ($valid['status'] ?? null) : null;
        $search = mb_substr(trim((string) ($request->query('q', ''))), 0, 100);
        $escapedSearch = addcslashes($search, '%_\\');

        $therapists = Therapist::orderBy('nama')->get();
        $statuses = Schedule::STATUSES;

        if ($viewMode === 'calendar') {
            $baseDate = Carbon::createFromFormat('Y-m-d', $tanggal);
            $weekStart = $baseDate->copy()->startOfWeek(Carbon::MONDAY);
            $weekEnd = $weekStart->copy()->endOfWeek(Carbon::SUNDAY);

            $calendarSchedules = Schedule::with(['patient', 'therapist', 'service', 'ticket'])
                ->whereBetween('tanggal', [$weekStart->toDateString(), $weekEnd->toDateString()])
                ->when($terapisId, fn ($q) => $q->where('terapis_id', $terapisId))
                ->when($status, fn ($q) => $q->where('status', $status))
                ->orderBy('tanggal')
                ->orderBy('jam_mulai')
                ->get()
                ->groupBy(fn (Schedule $item) => $item->tanggal->toDateString());

            $weekDays = collect(CarbonPeriod::create($weekStart, $weekEnd));

            return view('jadwal.index', compact(
                'viewMode',
                'tanggal',
                'terapisId',
                'status',
                'search',
                'therapists',
                'statuses',
                'weekStart',
                'weekEnd',
                'weekDays',
                'calendarSchedules'
            ));
        }

        $schedules = Schedule::with(['patient', 'therapist', 'service', 'ticket'])
            ->when($tanggal !== '' && $search === '', fn ($q) => $q->whereDate('tanggal', $tanggal))
            ->when($terapisId, fn ($q) => $q->where('terapis_id', $terapisId))
            ->when($status, fn ($q) => $q->where('status', $status))
            ->when($search !== '', function ($query) use ($escapedSearch) {
                $query->where(function ($sub) use ($escapedSearch) {
                    $sub->whereHas('patient', fn ($p) => $p->where('nama', 'like', "%{$escapedSearch}%"))
                        ->orWhereHas('ticket', fn ($t) => $t->where('kode_booking', 'like', "%{$escapedSearch}%"));
                });
            })
            ->orderBy('tanggal')
            ->orderBy('jam_mulai')
            ->paginate(15)
            ->withQueryString();

        $waUrls = $schedules->getCollection()
            ->filter(fn (Schedule $s) => $s->ticket !== null)
            ->mapWithKeys(function (Schedule $s) {
                // Gunakan relasi jadwal yang sudah di-eager-load agar tidak memicu query N+1.
                $s->ticket->setRelation('schedule', $s);

                return [$s->id => $this->ticketService->buildWhatsAppUrl($s->ticket)];
            });

        return view('jadwal.index', compact(
            'viewMode',
            'tanggal',
            'terapisId',
            'status',
            'search',
            'therapists',
            'statuses',
            'schedules',
            'waUrls'
        ));
    }

    public function create(Request $request): View
    {
        $patients = Patient::orderBy('nama')->get(['id', 'nama', 'no_wa']);
        $therapists = Therapist::active()->orderBy('nama')->get(['id', 'nama', 'aktif']);
        $services = Service::orderBy('nama')->get(['id', 'nama', 'durasi_menit', 'harga']);
        $defaultDate = $request->query('tanggal', Carbon::today()->toDateString());

        return view('jadwal.create', compact('patients', 'therapists', 'services', 'defaultDate'));
    }

    public function store(ScheduleRequest $request): RedirectResponse
    {
        $schedule = $this->scheduleService->createSchedule($request->validated(), $request->user());

        return redirect()
            ->route('jadwal.show', $schedule)
            ->with('success', 'Jadwal berhasil dibuat dan e-tiket '.$schedule->ticket->kode_booking.' siap dikirim.');
    }

    public function show(Schedule $jadwal): View
    {
        $jadwal->load(['patient', 'therapist', 'service', 'creator', 'ticket.validator']);
        if ($jadwal->ticket) {
            $jadwal->ticket->setRelation('schedule', $jadwal);
        }
        $qrDataUri = $jadwal->ticket ? $this->ticketService->buildQrDataUri($jadwal->ticket, 160) : null;
        $waUrl = $jadwal->ticket ? $this->ticketService->buildWhatsAppUrl($jadwal->ticket) : null;
        $statuses = Schedule::STATUSES;

        return view('jadwal.show', [
            'schedule' => $jadwal,
            'qrDataUri' => $qrDataUri,
            'waUrl' => $waUrl,
            'statuses' => $statuses,
        ]);
    }

    public function edit(Schedule $jadwal): View
    {
        $jadwal->load(['patient', 'therapist', 'service', 'ticket']);
        $patients = Patient::orderBy('nama')->get(['id', 'nama', 'no_wa']);
        $therapists = Therapist::orderBy('nama')->get(['id', 'nama', 'aktif']);
        $services = Service::orderBy('nama')->get(['id', 'nama', 'durasi_menit', 'harga']);
        $statuses = Schedule::STATUSES;

        return view('jadwal.edit', [
            'schedule' => $jadwal,
            'patients' => $patients,
            'therapists' => $therapists,
            'services' => $services,
            'statuses' => $statuses,
        ]);
    }

    public function update(ScheduleRequest $request, Schedule $jadwal): RedirectResponse
    {
        $schedule = $this->scheduleService->updateSchedule($jadwal, $request->validated());

        return redirect()
            ->route('jadwal.show', $schedule)
            ->with('success', 'Jadwal berhasil diperbarui.');
    }

    public function updateStatus(ScheduleStatusRequest $request, Schedule $jadwal): RedirectResponse
    {
        $this->scheduleService->updateStatus(
            $jadwal,
            $request->validated('status'),
            $request->user()
        );

        return back()->with('success', 'Status jadwal berhasil diperbarui.');
    }
}
