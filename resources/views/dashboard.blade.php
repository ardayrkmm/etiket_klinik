<x-app-layout>
    <x-slot name="header">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
                <h2 class="font-bold text-xl text-slate-900 leading-tight">Beranda Klinik</h2>
                <p class="text-sm text-slate-600 mt-0.5">{{ $today->translatedFormat('l, d F Y') }}</p>
            </div>
            <div class="flex flex-wrap gap-2.5">
                <a href="{{ route('jadwal.create') }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition">
                    + Buat Jadwal
                </a>
                <a href="{{ route('validasi.index') }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 bg-white border border-slate-300 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-50 transition">
                    Validasi Tiket
                </a>
            </div>
        </div>
    </x-slot>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div class="bg-white rounded-xl border border-slate-200 p-4">
                <p class="text-xs font-medium text-slate-600">Jadwal Hari Ini</p>
                <p class="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{{ $stats['total_hari_ini'] }}</p>
                <p class="text-xs text-slate-600 mt-1 tabular-nums">{{ $stats['terjadwal'] }} menunggu kedatangan</p>
            </div>
            <div class="bg-white rounded-xl border border-slate-200 p-4">
                <p class="text-xs font-medium text-slate-600">Sudah Hadir</p>
                <p class="text-2xl font-bold text-emerald-800 mt-1 tabular-nums">{{ $stats['hadir'] }}</p>
                <p class="text-xs text-slate-600 mt-1 tabular-nums">{{ $stats['selesai'] }} sesi selesai</p>
            </div>
            <div class="bg-white rounded-xl border border-slate-200 p-4">
                <p class="text-xs font-medium text-slate-600">Pasien Terdaftar</p>
                <p class="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{{ $stats['total_pasien'] }}</p>
                <a href="{{ route('pasien.index') }}" class="text-xs font-medium text-emerald-800 hover:underline mt-1 inline-block">Kelola data pasien</a>
            </div>
            <div class="bg-white rounded-xl border border-slate-200 p-4">
                <p class="text-xs font-medium text-slate-600">Terapis Aktif</p>
                <p class="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{{ $stats['terapis_aktif'] }}</p>
                <a href="{{ route('layanan.index') }}" class="text-xs font-medium text-emerald-800 hover:underline mt-1 inline-block tabular-nums">{{ $stats['total_layanan'] }} jenis layanan</a>
            </div>
        </div>

        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
                <h3 class="font-semibold text-base text-slate-900">Jadwal Hari Ini</h3>
                <a href="{{ route('jadwal.index') }}" class="text-sm font-semibold text-emerald-800 hover:underline">Lihat semua jadwal &rarr;</a>
            </div>

            @if ($todaySchedules->isEmpty())
                <div class="p-8 text-center space-y-3">
                    <p class="text-sm text-slate-600">Belum ada jadwal terapi untuk hari ini.</p>
                    <a href="{{ route('jadwal.create') }}" class="inline-flex items-center justify-center min-h-[40px] px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800">
                        + Buat Jadwal Pertama
                    </a>
                </div>
            @else
                <div class="md:hidden divide-y divide-slate-200">
                    @foreach ($todaySchedules as $schedule)
                        <div class="p-4 space-y-3">
                            <div class="flex items-start justify-between gap-2">
                                <div>
                                    <p class="text-sm font-bold text-slate-900 tabular-nums">{{ $schedule->time_range }}</p>
                                    <p class="text-base font-semibold text-slate-900 mt-0.5">{{ $schedule->patient->nama }}</p>
                                </div>
                                <x-status-badge :status="$schedule->status" :label="$schedule->status_label" />
                            </div>
                            <div class="text-sm text-slate-600 space-y-0.5">
                                <p>Terapis: <span class="font-medium text-slate-800">{{ $schedule->therapist->nama }}</span></p>
                                <p>Layanan: <span class="font-medium text-slate-800">{{ $schedule->service->nama }}</span></p>
                                <p>Kode: <span class="font-mono text-xs font-semibold text-slate-800">{{ $schedule->ticket?->kode_booking ?? '-' }}</span></p>
                            </div>
                            <a href="{{ route('jadwal.show', $schedule) }}" class="w-full inline-flex items-center justify-center min-h-[42px] px-4 py-2 bg-slate-100 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-200">
                                Buka Detail & E-Tiket
                            </a>
                        </div>
                    @endforeach
                </div>

                <div class="hidden md:block overflow-x-auto">
                    <table class="min-w-full divide-y divide-slate-200 text-sm">
                        <thead class="bg-slate-50">
                            <tr>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Jam</th>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Pasien</th>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Terapis</th>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Layanan</th>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Kode Tiket</th>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
                                <th class="px-4 py-3 text-right font-semibold text-slate-700">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-200">
                            @foreach ($todaySchedules as $schedule)
                                <tr class="hover:bg-slate-50">
                                    <td class="px-4 py-3 whitespace-nowrap font-semibold text-slate-900 tabular-nums">{{ $schedule->time_range }}</td>
                                    <td class="px-4 py-3 font-medium text-slate-900">{{ $schedule->patient->nama }}</td>
                                    <td class="px-4 py-3 text-slate-700">{{ $schedule->therapist->nama }}</td>
                                    <td class="px-4 py-3 text-slate-700">{{ $schedule->service->nama }}</td>
                                    <td class="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                                        {{ $schedule->ticket?->kode_booking ?? '-' }}
                                    </td>
                                    <td class="px-4 py-3">
                                        <x-status-badge :status="$schedule->status" :label="$schedule->status_label" />
                                    </td>
                                    <td class="px-4 py-3 text-right whitespace-nowrap">
                                        <a href="{{ route('jadwal.show', $schedule) }}" class="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50">
                                            Detail
                                        </a>
                                    </td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            @endif
        </div>
    </div>
</x-app-layout>
