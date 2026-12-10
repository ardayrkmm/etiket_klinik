<x-app-layout>
    <x-slot name="header">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 class="font-bold text-xl text-slate-900 leading-tight">Jadwal Sesi Terapi</h2>
            <div class="flex flex-wrap items-center gap-2.5">
                <div class="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
                    <a href="{{ route('jadwal.index', array_merge(request()->query(), ['view' => 'list'])) }}"
                       class="inline-flex items-center min-h-[36px] px-3 py-1 text-xs font-semibold rounded-md transition {{ $viewMode === 'list' ? 'bg-emerald-700 text-white' : 'text-slate-700 hover:text-slate-900' }}">
                        Daftar
                    </a>
                    <a href="{{ route('jadwal.index', array_merge(request()->query(), ['view' => 'calendar'])) }}"
                       class="inline-flex items-center min-h-[36px] px-3 py-1 text-xs font-semibold rounded-md transition {{ $viewMode === 'calendar' ? 'bg-emerald-700 text-white' : 'text-slate-700 hover:text-slate-900' }}">
                        Kalender Mingguan
                    </a>
                </div>
                <a href="{{ route('jadwal.create', ['tanggal' => $tanggal]) }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition">
                    + Buat Jadwal
                </a>
            </div>
        </div>
    </x-slot>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div x-data="{ filterOpen: {{ ($terapisId || $status || $search !== '') ? 'true' : 'false' }} }" class="bg-white rounded-xl border border-slate-200 p-4">
            <div class="flex items-center justify-between md:hidden">
                <span class="text-sm font-semibold text-slate-900">
                    Filter Jadwal
                    @if ($terapisId || $status || $search !== '')
                        <span class="ms-1 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-900 border border-emerald-200">Aktif</span>
                    @endif
                </span>
                <button type="button" @click="filterOpen = !filterOpen" class="inline-flex items-center min-h-[38px] px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200">
                    <span x-text="filterOpen ? 'Tutup Filter' : 'Tampilkan Filter'"></span>
                </button>
            </div>

            <form method="GET" action="{{ route('jadwal.index') }}"
                  :class="filterOpen ? 'grid' : 'hidden md:grid'"
                  class="mt-3 md:mt-0 grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                <input type="hidden" name="view" value="{{ $viewMode }}">

                <div>
                    <label for="filter_tanggal" class="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
                    <input id="filter_tanggal" type="date" name="tanggal" value="{{ $tanggal }}" class="w-full min-h-[42px] border-slate-300 bg-white text-slate-900 focus:border-emerald-700 focus:ring-emerald-700 rounded-lg text-sm tabular-nums">
                </div>

                <div>
                    <label for="filter_terapis" class="block text-xs font-semibold text-slate-700 mb-1">Terapis</label>
                    <select id="filter_terapis" name="terapis_id" class="w-full min-h-[42px] border-slate-300 bg-white text-slate-900 focus:border-emerald-700 focus:ring-emerald-700 rounded-lg text-sm">
                        <option value="">Semua Terapis</option>
                        @foreach ($therapists as $therapist)
                            <option value="{{ $therapist->id }}" @selected($terapisId == $therapist->id)>{{ $therapist->nama }}</option>
                        @endforeach
                    </select>
                </div>

                <div>
                    <label for="filter_status" class="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                    <select id="filter_status" name="status" class="w-full min-h-[42px] border-slate-300 bg-white text-slate-900 focus:border-emerald-700 focus:ring-emerald-700 rounded-lg text-sm">
                        <option value="">Semua Status</option>
                        @foreach ($statuses as $value => $label)
                            <option value="{{ $value }}" @selected($status === $value)>{{ $label }}</option>
                        @endforeach
                    </select>
                </div>

                @if ($viewMode === 'list')
                    <div class="lg:col-span-2">
                        <label for="filter_q" class="block text-xs font-semibold text-slate-700 mb-1">Cari Pasien / Kode Booking</label>
                        <input id="filter_q" type="text" name="q" value="{{ $search }}" placeholder="Nama pasien atau FSX-..." class="w-full min-h-[42px] border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:border-emerald-700 focus:ring-emerald-700 rounded-lg text-sm">
                    </div>
                @endif

                <div class="flex items-end gap-2">
                    <x-primary-button class="flex-1 sm:flex-none">Terapkan</x-primary-button>
                    <a href="{{ route('jadwal.index', ['view' => $viewMode]) }}" class="inline-flex items-center justify-center min-h-[42px] px-3 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 whitespace-nowrap">
                        Hari Ini
                    </a>
                </div>
            </form>
        </div>

        @if ($viewMode === 'calendar')
            @php
                $defaultSelectedDay = $weekDays->first(fn ($d) => $d->toDateString() === $tanggal)?->toDateString()
                    ?? $weekDays->first()?->toDateString();
            @endphp
            <div x-data="{ selectedDay: '{{ $defaultSelectedDay }}' }" class="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <a href="{{ route('jadwal.index', array_merge(request()->query(), ['view' => 'calendar', 'tanggal' => $weekStart->copy()->subWeek()->toDateString()])) }}"
                       class="inline-flex items-center min-h-[40px] px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50">
                        &larr; Minggu Lalu
                    </a>
                    <h3 class="font-semibold text-slate-900 text-sm sm:text-base tabular-nums">
                        {{ $weekStart->translatedFormat('d M Y') }} &ndash; {{ $weekEnd->translatedFormat('d M Y') }}
                    </h3>
                    <a href="{{ route('jadwal.index', array_merge(request()->query(), ['view' => 'calendar', 'tanggal' => $weekStart->copy()->addWeek()->toDateString()])) }}"
                       class="inline-flex items-center min-h-[40px] px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50">
                        Minggu Depan &rarr;
                    </a>
                </div>

                {{-- Navigasi pilih hari untuk HP agar tidak menumpuk 7 kotak hari ke bawah --}}
                <div class="md:hidden space-y-3">
                    <div class="grid grid-cols-7 gap-1.5">
                        @foreach ($weekDays as $day)
                            @php
                                $dayKey = $day->toDateString();
                                $count = $calendarSchedules->get($dayKey, collect())->count();
                            @endphp
                            <button
                                type="button"
                                @click="selectedDay = '{{ $dayKey }}'"
                                :class="selectedDay === '{{ $dayKey }}' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'"
                                class="flex flex-col items-center justify-center min-h-[54px] py-1.5 px-1 rounded-lg border text-center transition"
                            >
                                <span class="text-xs font-medium">{{ $day->translatedFormat('D') }}</span>
                                <span class="text-sm font-bold tabular-nums">{{ $day->format('d') }}</span>
                                <span class="text-xs tabular-nums opacity-90">{{ $count > 0 ? $count : '-' }}</span>
                            </button>
                        @endforeach
                    </div>

                    @foreach ($weekDays as $day)
                        @php
                            $dayKey = $day->toDateString();
                            $dayItems = $calendarSchedules->get($dayKey, collect());
                        @endphp
                        <div x-show="selectedDay === '{{ $dayKey }}'" class="space-y-3 pt-1">
                            <div class="flex items-center justify-between border-b border-slate-200 pb-2">
                                <p class="text-sm font-semibold text-slate-900">{{ $day->translatedFormat('l, d F Y') }}</p>
                                <a href="{{ route('jadwal.create', ['tanggal' => $dayKey]) }}" class="inline-flex items-center min-h-[36px] px-3 py-1 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800">
                                    + Tambah
                                </a>
                            </div>

                            @forelse ($dayItems as $item)
                                <a href="{{ route('jadwal.show', $item) }}" class="block rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2 hover:border-emerald-600 transition">
                                    <div class="flex items-center justify-between gap-2">
                                        <span class="text-sm font-bold text-slate-900 tabular-nums">{{ $item->time_range }}</span>
                                        <x-status-badge :status="$item->status" :label="$item->status_label" />
                                    </div>
                                    <p class="text-base font-semibold text-slate-900">{{ $item->patient->nama }}</p>
                                    <p class="text-sm text-slate-700">{{ $item->therapist->nama }} &bull; {{ $item->service->nama }}</p>
                                </a>
                            @empty
                                <p class="text-sm text-slate-600 text-center py-6 bg-slate-50 rounded-xl border border-slate-200">
                                    Tidak ada jadwal pada tanggal ini.
                                </p>
                            @endforelse
                        </div>
                    @endforeach
                </div>

                {{-- Grid 7 kolom untuk laptop kasir / layar besar --}}
                <div class="hidden md:grid md:grid-cols-7 gap-3">
                    @foreach ($weekDays as $day)
                        @php
                            $dayKey = $day->toDateString();
                            $dayItems = $calendarSchedules->get($dayKey, collect());
                            $isToday = $day->isToday();
                        @endphp
                        <div class="border rounded-xl p-2.5 flex flex-col min-h-[220px] {{ $isToday ? 'border-emerald-600 bg-emerald-50/40' : 'border-slate-200 bg-slate-50' }}">
                            <div class="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-200">
                                <div>
                                    <p class="text-xs font-semibold uppercase {{ $isToday ? 'text-emerald-800' : 'text-slate-600' }}">{{ $day->translatedFormat('D') }}</p>
                                    <p class="text-sm font-bold text-slate-900 tabular-nums">{{ $day->format('d/m') }}</p>
                                </div>
                                <a href="{{ route('jadwal.create', ['tanggal' => $dayKey]) }}" class="text-xs text-emerald-800 hover:underline font-semibold">+ Tambah</a>
                            </div>

                            <div class="space-y-2 flex-1">
                                @forelse ($dayItems as $item)
                                    <a href="{{ route('jadwal.show', $item) }}" class="block bg-white border border-slate-200 rounded-lg p-2.5 hover:border-emerald-600 transition space-y-1.5">
                                        <div class="flex items-center justify-between gap-1">
                                            <span class="text-xs font-bold text-slate-900 tabular-nums">{{ substr($item->jam_mulai, 0, 5) }}</span>
                                        </div>
                                        <p class="text-xs font-semibold text-slate-900 leading-snug">{{ $item->patient->nama }}</p>
                                        <p class="text-xs text-slate-700 leading-snug">{{ $item->therapist->nama }}</p>
                                        <p class="text-xs text-slate-600 leading-snug">{{ $item->service->nama }}</p>
                                        <div class="pt-0.5">
                                            <x-status-badge :status="$item->status" :label="$item->status_label" />
                                        </div>
                                    </a>
                                @empty
                                    <p class="text-xs text-slate-600 text-center py-6">Kosong</p>
                                @endforelse
                            </div>
                        </div>
                    @endforeach
                </div>
            </div>
        @else
            <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
                @if ($schedules->isEmpty())
                    <div class="p-8 text-center space-y-3">
                        <p class="text-sm text-slate-600">Tidak ada jadwal yang sesuai filter.</p>
                        <a href="{{ route('jadwal.create', ['tanggal' => $tanggal]) }}" class="inline-flex items-center justify-center min-h-[40px] px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800">
                            + Buat Jadwal Baru
                        </a>
                    </div>
                @else
                    <div class="md:hidden divide-y divide-slate-200">
                        @foreach ($schedules as $schedule)
                            <div class="p-4 space-y-3">
                                <div class="flex items-start justify-between gap-2">
                                    <div>
                                        <p class="text-xs font-semibold text-slate-600 tabular-nums">{{ $schedule->tanggal->format('d/m/Y') }}</p>
                                        <p class="text-sm font-bold text-slate-900 tabular-nums">{{ $schedule->time_range }}</p>
                                        <p class="text-base font-semibold text-slate-900 mt-1">{{ $schedule->patient->nama }}</p>
                                    </div>
                                    <x-status-badge :status="$schedule->status" :label="$schedule->status_label" />
                                </div>

                                <div class="text-sm text-slate-700 space-y-0.5">
                                    <p>Terapis: <span class="font-medium text-slate-900">{{ $schedule->therapist->nama }}</span></p>
                                    <p>Layanan: <span class="font-medium text-slate-900">{{ $schedule->service->nama }}</span></p>
                                    <p>Kode: <span class="font-mono text-xs font-semibold text-slate-900">{{ $schedule->ticket?->kode_booking ?? '-' }}</span></p>
                                </div>

                                <div class="grid grid-cols-3 gap-2 pt-1">
                                    @if (isset($waUrls[$schedule->id]))
                                        <a href="{{ $waUrls[$schedule->id] }}" target="_blank" rel="noopener"
                                           class="inline-flex items-center justify-center min-h-[42px] px-2 py-2 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 text-center">
                                            Kirim WA
                                        </a>
                                    @endif
                                    @if ($schedule->ticket)
                                        <a href="{{ route('tiket.show', $schedule->ticket->token) }}" target="_blank"
                                           class="inline-flex items-center justify-center min-h-[42px] px-2 py-2 bg-white border border-slate-300 text-slate-800 text-xs font-semibold rounded-lg hover:bg-slate-50 text-center">
                                            E-Tiket
                                        </a>
                                    @endif
                                    <a href="{{ route('jadwal.show', $schedule) }}"
                                       class="inline-flex items-center justify-center min-h-[42px] px-2 py-2 bg-slate-100 text-slate-800 text-xs font-semibold rounded-lg hover:bg-slate-200 text-center">
                                        Detail
                                    </a>
                                </div>
                            </div>
                        @endforeach
                    </div>

                    <div class="hidden md:block overflow-x-auto">
                        <table class="min-w-full divide-y divide-slate-200 text-sm">
                            <thead class="bg-slate-50">
                                <tr>
                                    <th class="px-4 py-3 text-left font-semibold text-slate-700">Tanggal & Jam</th>
                                    <th class="px-4 py-3 text-left font-semibold text-slate-700">Pasien</th>
                                    <th class="px-4 py-3 text-left font-semibold text-slate-700">Terapis</th>
                                    <th class="px-4 py-3 text-left font-semibold text-slate-700">Layanan</th>
                                    <th class="px-4 py-3 text-left font-semibold text-slate-700">Kode Tiket</th>
                                    <th class="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
                                    <th class="px-4 py-3 text-right font-semibold text-slate-700">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-200">
                                @foreach ($schedules as $schedule)
                                    <tr class="hover:bg-slate-50">
                                        <td class="px-4 py-3 whitespace-nowrap">
                                            <div class="font-semibold text-slate-900 tabular-nums">{{ $schedule->tanggal->format('d/m/Y') }}</div>
                                            <div class="text-xs text-slate-600 tabular-nums">{{ $schedule->time_range }}</div>
                                        </td>
                                        <td class="px-4 py-3 font-semibold text-slate-900">{{ $schedule->patient->nama }}</td>
                                        <td class="px-4 py-3 text-slate-700">{{ $schedule->therapist->nama }}</td>
                                        <td class="px-4 py-3 text-slate-700">{{ $schedule->service->nama }}</td>
                                        <td class="px-4 py-3 font-mono text-xs font-semibold text-slate-800">{{ $schedule->ticket?->kode_booking ?? '-' }}</td>
                                        <td class="px-4 py-3">
                                            <x-status-badge :status="$schedule->status" :label="$schedule->status_label" />
                                        </td>
                                        <td class="px-4 py-3 text-right whitespace-nowrap">
                                            <div class="inline-flex items-center gap-1.5">
                                                @if (isset($waUrls[$schedule->id]))
                                                    <a href="{{ $waUrls[$schedule->id] }}" target="_blank" rel="noopener"
                                                       class="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800">
                                                        Kirim WA
                                                    </a>
                                                @endif
                                                @if ($schedule->ticket)
                                                    <a href="{{ route('tiket.show', $schedule->ticket->token) }}" target="_blank"
                                                       class="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50">
                                                        E-Tiket
                                                    </a>
                                                @endif
                                                <a href="{{ route('jadwal.show', $schedule) }}"
                                                   class="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 text-xs font-semibold hover:bg-slate-100">
                                                    Detail
                                                </a>
                                            </div>
                                        </td>
                                    </tr>
                                @endforeach
                            </tbody>
                        </table>
                    </div>

                    @if ($schedules->hasPages())
                        <div class="px-4 py-3 border-t border-slate-200">
                            {{ $schedules->links() }}
                        </div>
                    @endif
                @endif
            </div>
        @endif
    </div>
</x-app-layout>
