<x-app-layout>
    <x-slot name="header">
        <h2 class="font-bold text-xl text-slate-900 leading-tight">Validasi E-Tiket & Check-In Pasien</h2>
    </x-slot>

    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div class="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <form method="POST" action="{{ route('validasi.lookup') }}" id="lookup-form" class="flex flex-col sm:flex-row gap-3">
                @csrf
                <div class="flex-1">
                    <x-input-label for="kode" value="Kode Booking / Scan QR / Tempel Tautan E-Tiket" :required="true" />
                    <x-text-input id="kode" name="kode" type="text" class="mt-1 block w-full font-mono"
                        placeholder="Contoh: FSX-20261204-001 atau hasil scan QR" :value="old('kode', $kode)" autofocus required />
                    <x-input-error :messages="$errors->get('kode')" class="mt-1.5" />
                </div>
                <div class="flex items-end gap-2.5">
                    <x-primary-button class="flex-1 sm:flex-none">
                        Cari Tiket
                    </x-primary-button>
                    <x-secondary-button type="button" id="btn-scan-camera" class="hidden">
                        Scan Kamera
                    </x-secondary-button>
                </div>
            </form>

            <div id="scanner-error" class="hidden rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900" role="alert"></div>

            <div id="scanner-box" class="hidden border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3">
                <div class="flex items-center justify-between">
                    <p class="text-sm font-medium text-slate-800">Arahkan kamera ke QR Code e-tiket pasien</p>
                    <button type="button" id="btn-stop-camera" class="min-h-[36px] px-2 text-xs font-semibold text-rose-700 hover:underline">
                        Tutup Kamera
                    </button>
                </div>
                <video id="scanner-video" class="w-full max-w-md mx-auto rounded-lg bg-slate-900" autoplay muted playsinline></video>
            </div>
        </div>

        @if ($notFound)
            <div class="bg-rose-50 border border-rose-300 rounded-xl p-5 text-sm text-rose-900" role="alert">
                Tiket dengan kode atau token <strong>{{ $kode }}</strong> tidak ditemukan.
            </div>
        @endif

        @if ($ticket)
            @php
                $schedule = $ticket->schedule;
                $canCheckIn = $schedule->status === \App\Models\Schedule::STATUS_TERJADWAL && $ticket->waktu_checkin === null;
            @endphp
            <div class="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5">
                <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-4">
                    <h3 class="text-xl font-bold font-mono text-slate-900">{{ $ticket->kode_booking }}</h3>
                    <x-status-badge :status="$schedule->status" :label="$schedule->status_label" />
                </div>

                <dl class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                    <div>
                        <dt class="text-xs font-medium text-slate-600">Nama Pasien</dt>
                        <dd class="font-semibold text-slate-900 mt-0.5">{{ $schedule->patient->nama }}</dd>
                    </div>
                    <div>
                        <dt class="text-xs font-medium text-slate-600">Layanan</dt>
                        <dd class="font-semibold text-slate-900 mt-0.5">{{ $schedule->service->nama }}</dd>
                    </div>
                    <div>
                        <dt class="text-xs font-medium text-slate-600">Terapis</dt>
                        <dd class="font-semibold text-slate-900 mt-0.5">{{ $schedule->therapist->nama }}</dd>
                    </div>
                    <div>
                        <dt class="text-xs font-medium text-slate-600">Tanggal</dt>
                        <dd class="font-semibold text-slate-900 mt-0.5">{{ $schedule->tanggal->translatedFormat('l, d F Y') }}</dd>
                    </div>
                    <div>
                        <dt class="text-xs font-medium text-slate-600">Jam Sesi</dt>
                        <dd class="font-semibold text-slate-900 mt-0.5 tabular-nums">{{ $schedule->time_range }}</dd>
                    </div>
                    <div>
                        <dt class="text-xs font-medium text-slate-600">Waktu Check-In</dt>
                        <dd class="font-medium text-slate-900 mt-0.5 tabular-nums">
                            @if ($ticket->waktu_checkin)
                                {{ $ticket->waktu_checkin->timezone('Asia/Jakarta')->format('d/m/Y H:i') }} WIB
                                ({{ $ticket->validator?->name ?? '-' }})
                            @else
                                Belum check-in
                            @endif
                        </dd>
                    </div>
                </dl>

                <div class="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-3 border-t border-slate-200">
                    @if ($canCheckIn)
                        <form method="POST" action="{{ route('validasi.checkin', $ticket) }}" class="w-full sm:w-auto">
                            @csrf
                            <x-primary-button class="w-full sm:w-auto">
                                Konfirmasi Hadir / Check-In
                            </x-primary-button>
                        </form>
                    @endif

                    @if ($schedule->status === \App\Models\Schedule::STATUS_HADIR)
                        <form method="POST" action="{{ route('jadwal.status', $schedule) }}" class="w-full sm:w-auto">
                            @csrf
                            @method('PATCH')
                            <input type="hidden" name="status" value="selesai">
                            <x-primary-button class="w-full sm:w-auto">
                                Tandai Sesi Selesai
                            </x-primary-button>
                        </form>
                    @endif

                    <a href="{{ route('jadwal.show', $schedule) }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 bg-white border border-slate-300 text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-50">
                        Lihat Detail Jadwal
                    </a>
                </div>
            </div>
        @endif

        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-200">
                <h3 class="font-semibold text-base text-slate-900">Riwayat Check-In Hari Ini</h3>
            </div>
            @if ($recentCheckIns->isEmpty())
                <div class="p-6 text-center text-sm text-slate-600">Belum ada pasien yang check-in hari ini.</div>
            @else
                <div class="md:hidden divide-y divide-slate-200">
                    @foreach ($recentCheckIns as $item)
                        <div class="p-4 space-y-1.5">
                            <div class="flex items-center justify-between gap-2">
                                <span class="font-mono text-xs font-bold text-slate-900">{{ $item->kode_booking }}</span>
                                <span class="text-xs font-semibold text-emerald-800 tabular-nums">
                                    {{ $item->waktu_checkin->timezone('Asia/Jakarta')->format('H:i') }} WIB
                                </span>
                            </div>
                            <p class="text-base font-semibold text-slate-900">{{ $item->schedule->patient->nama }}</p>
                            <p class="text-xs text-slate-600">
                                Terapis: {{ $item->schedule->therapist->nama }} &bull; Validator: {{ $item->validator?->name ?? '-' }}
                            </p>
                        </div>
                    @endforeach
                </div>

                <div class="hidden md:block overflow-x-auto">
                    <table class="min-w-full divide-y divide-slate-200 text-sm">
                        <thead class="bg-slate-50">
                            <tr>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Waktu Check-In</th>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Kode Booking</th>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Pasien</th>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Terapis</th>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Validator</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-200">
                            @foreach ($recentCheckIns as $item)
                                <tr class="hover:bg-slate-50">
                                    <td class="px-4 py-3 whitespace-nowrap font-semibold text-slate-900 tabular-nums">{{ $item->waktu_checkin->timezone('Asia/Jakarta')->format('H:i') }} WIB</td>
                                    <td class="px-4 py-3 font-mono text-xs font-semibold text-slate-800">{{ $item->kode_booking }}</td>
                                    <td class="px-4 py-3 font-semibold text-slate-900">{{ $item->schedule->patient->nama }}</td>
                                    <td class="px-4 py-3 text-slate-700">{{ $item->schedule->therapist->nama }}</td>
                                    <td class="px-4 py-3 text-slate-600">{{ $item->validator?->name ?? '-' }}</td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            @endif
        </div>
    </div>

    <script>
        (function () {
            if (!('BarcodeDetector' in window) || !navigator.mediaDevices?.getUserMedia) {
                return;
            }

            const btnScan = document.getElementById('btn-scan-camera');
            const btnStop = document.getElementById('btn-stop-camera');
            const scannerBox = document.getElementById('scanner-box');
            const scannerError = document.getElementById('scanner-error');
            const video = document.getElementById('scanner-video');
            const kodeInput = document.getElementById('kode');
            const lookupForm = document.getElementById('lookup-form');

            btnScan.classList.remove('hidden');

            let stream = null;
            let active = false;
            const detector = new BarcodeDetector({ formats: ['qr_code'] });

            async function stopCamera() {
                active = false;
                if (stream) {
                    stream.getTracks().forEach((t) => t.stop());
                    stream = null;
                }
                scannerBox.classList.add('hidden');
            }

            async function scanLoop() {
                if (!active) return;
                try {
                    const barcodes = await detector.detect(video);
                    if (barcodes.length > 0 && barcodes[0].rawValue) {
                        kodeInput.value = barcodes[0].rawValue;
                        await stopCamera();
                        lookupForm.submit();
                        return;
                    }
                } catch (_) {
                    // Abaikan frame yang gagal didekode
                }
                requestAnimationFrame(scanLoop);
            }

            btnScan.addEventListener('click', async () => {
                scannerError.classList.add('hidden');
                scannerError.textContent = '';

                try {
                    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                    video.srcObject = stream;
                    scannerBox.classList.remove('hidden');
                    active = true;
                    requestAnimationFrame(scanLoop);
                } catch (err) {
                    scannerError.textContent = 'Kamera tidak dapat diakses. Pastikan izin kamera aktif atau ketik kode booking secara manual.';
                    scannerError.classList.remove('hidden');
                }
            });

            btnStop.addEventListener('click', stopCamera);
        })();
    </script>
</x-app-layout>
