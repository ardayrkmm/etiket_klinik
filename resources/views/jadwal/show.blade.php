<x-app-layout>
    <x-slot name="header">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
                <h2 class="font-bold text-xl text-slate-900 leading-tight">Detail Jadwal & E-Tiket</h2>
                <p class="text-sm text-slate-600 mt-0.5">
                    Kode Booking: <span class="font-mono font-bold text-slate-900">{{ $schedule->ticket?->kode_booking ?? '-' }}</span>
                </p>
            </div>
            <div class="flex flex-wrap gap-2.5">
                <a href="{{ route('jadwal.edit', $schedule) }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 bg-white border border-slate-300 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-50">
                    Ubah Jadwal
                </a>
                <a href="{{ route('jadwal.index') }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 bg-slate-100 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-200">
                    Kembali
                </a>
            </div>
        </div>
    </x-slot>

    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
            <div class="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5">
                <div class="flex items-center justify-between border-b border-slate-200 pb-3.5">
                    <h3 class="font-semibold text-base text-slate-900">Informasi Sesi</h3>
                    <x-status-badge :status="$schedule->status" :label="$schedule->status_label" />
                </div>

                <dl class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                        <dt class="text-xs font-medium text-slate-600">Pasien</dt>
                        <dd class="font-semibold text-slate-900 mt-0.5">{{ $schedule->patient->nama }}</dd>
                        <dd class="text-xs text-slate-600 tabular-nums mt-0.5">WA: {{ $schedule->patient->no_wa }}</dd>
                    </div>
                    <div>
                        <dt class="text-xs font-medium text-slate-600">Terapis</dt>
                        <dd class="font-semibold text-slate-900 mt-0.5">{{ $schedule->therapist->nama }}</dd>
                    </div>
                    <div>
                        <dt class="text-xs font-medium text-slate-600">Layanan</dt>
                        <dd class="font-semibold text-slate-900 mt-0.5">{{ $schedule->service->nama }}</dd>
                        <dd class="text-xs text-slate-600 tabular-nums mt-0.5">{{ $schedule->service->durasi_menit }} menit &bull; {{ $schedule->service->formatted_price }}</dd>
                    </div>
                    <div>
                        <dt class="text-xs font-medium text-slate-600">Waktu Terapi</dt>
                        <dd class="font-semibold text-slate-900 mt-0.5">{{ $schedule->tanggal->translatedFormat('l, d F Y') }}</dd>
                        <dd class="text-xs text-slate-700 tabular-nums mt-0.5">{{ $schedule->time_range }}</dd>
                    </div>
                    <div>
                        <dt class="text-xs font-medium text-slate-600">Dibuat Oleh</dt>
                        <dd class="font-medium text-slate-800 mt-0.5">{{ $schedule->creator->name }}</dd>
                    </div>
                    <div>
                        <dt class="text-xs font-medium text-slate-600">Status Check-In</dt>
                        @if ($schedule->ticket?->waktu_checkin)
                            <dd class="text-emerald-800 font-semibold mt-0.5 tabular-nums">
                                {{ $schedule->ticket->waktu_checkin->timezone('Asia/Jakarta')->format('d/m/Y H:i') }} WIB
                            </dd>
                            <dd class="text-xs text-slate-600 mt-0.5">Oleh: {{ $schedule->ticket->validator?->name ?? '-' }}</dd>
                        @else
                            <dd class="text-slate-600 mt-0.5">Belum check-in</dd>
                        @endif
                    </div>
                </dl>

                @if ($schedule->catatan)
                    <div class="pt-4 border-t border-slate-200 text-sm">
                        <p class="text-xs font-medium text-slate-600">Catatan Internal</p>
                        <p class="text-slate-800 mt-1">{{ $schedule->catatan }}</p>
                    </div>
                @endif
            </div>

            <div class="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
                <h3 class="font-semibold text-base text-slate-900 mb-3">Ubah Status Sesi</h3>
                <form method="POST" action="{{ route('jadwal.status', $schedule) }}" class="flex flex-col sm:flex-row sm:items-center gap-3">
                    @csrf
                    @method('PATCH')
                    <label for="status-select" class="sr-only">Pilih status sesi</label>
                    <select id="status-select" name="status" class="min-h-[42px] border-slate-300 bg-white text-slate-900 focus:border-emerald-700 focus:ring-emerald-700 rounded-lg text-sm">
                        @foreach ($statuses as $value => $label)
                            <option value="{{ $value }}" @selected($schedule->status === $value)>{{ $label }}</option>
                        @endforeach
                    </select>
                    <x-primary-button>
                        Perbarui Status
                    </x-primary-button>
                </form>
            </div>
        </div>

        @if ($schedule->ticket)
            @php
                $canCheckIn = $schedule->status === \App\Models\Schedule::STATUS_TERJADWAL && $schedule->ticket->waktu_checkin === null;
            @endphp
            <div class="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col items-center text-center space-y-4">
                <div>
                    <h3 class="text-base font-semibold text-slate-900">E-Tiket Pasien</h3>
                    <p class="text-lg font-bold font-mono text-emerald-800 mt-1">{{ $schedule->ticket->kode_booking }}</p>
                </div>

                @if ($qrDataUri)
                    <div class="p-3 bg-white border border-slate-200 rounded-xl">
                        <img src="{{ $qrDataUri }}" alt="QR Code {{ $schedule->ticket->kode_booking }}" class="w-40 h-40">
                    </div>
                @endif

                <div class="w-full space-y-2.5 pt-2">
                    @if ($canCheckIn)
                        <form method="POST" action="{{ route('validasi.checkin', $schedule->ticket) }}">
                            @csrf
                            <x-primary-button class="w-full">
                                Validasi Hadir / Check-In
                            </x-primary-button>
                        </form>

                        @if ($waUrl)
                            <a href="{{ $waUrl }}" target="_blank" rel="noopener"
                               class="w-full inline-flex justify-center items-center min-h-[42px] px-4 py-2 bg-white border border-emerald-700 text-emerald-800 text-sm font-semibold rounded-lg hover:bg-emerald-50 transition">
                                Kirim ke WhatsApp Pasien
                            </a>
                        @endif
                    @elseif ($waUrl)
                        <a href="{{ $waUrl }}" target="_blank" rel="noopener"
                           class="w-full inline-flex justify-center items-center min-h-[42px] px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition">
                            Kirim ke WhatsApp Pasien
                        </a>
                    @endif

                    <a href="{{ route('tiket.show', $schedule->ticket->token) }}" target="_blank"
                       class="w-full inline-flex justify-center items-center min-h-[42px] px-4 py-2 bg-white border border-slate-300 text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-50 transition">
                        Buka Halaman E-Tiket Publik
                    </a>

                    <a href="{{ route('tiket.pdf', $schedule->ticket->token) }}"
                       class="w-full inline-flex justify-center items-center min-h-[42px] px-4 py-2 bg-slate-100 text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-200 transition">
                        Unduh PDF (A5)
                    </a>
                </div>
            </div>
        @endif
    </div>
</x-app-layout>
