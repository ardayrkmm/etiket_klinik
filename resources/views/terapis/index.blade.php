<x-app-layout>
    <x-slot name="header">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 class="font-bold text-xl text-slate-900 leading-tight">Data Terapis</h2>
            <a href="{{ route('terapis.create') }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition">
                + Tambah Terapis
            </a>
        </div>
    </x-slot>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div class="flex flex-wrap gap-2">
            <a href="{{ route('terapis.index') }}"
               class="inline-flex items-center min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-semibold transition {{ $statusFilter === null ? 'bg-emerald-700 text-white' : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50' }}">
                Semua
            </a>
            <a href="{{ route('terapis.index', ['aktif' => '1']) }}"
               class="inline-flex items-center min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-semibold transition {{ $statusFilter === '1' ? 'bg-emerald-700 text-white' : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50' }}">
                Aktif
            </a>
            <a href="{{ route('terapis.index', ['aktif' => '0']) }}"
               class="inline-flex items-center min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-semibold transition {{ $statusFilter === '0' ? 'bg-emerald-700 text-white' : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50' }}">
                Nonaktif
            </a>
        </div>

        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
            @if ($therapists->isEmpty())
                <div class="p-8 text-center text-sm text-slate-600">Belum ada data terapis.</div>
            @else
                <div class="md:hidden divide-y divide-slate-200">
                    @foreach ($therapists as $therapist)
                        <div class="p-4 space-y-3">
                            <div class="flex items-start justify-between gap-2">
                                <div>
                                    <p class="text-base font-semibold text-slate-900">{{ $therapist->nama }}</p>
                                    <p class="text-sm text-slate-600 tabular-nums mt-0.5">WA: {{ $therapist->no_wa ?: '-' }}</p>
                                </div>
                                @if ($therapist->aktif)
                                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-900 border border-emerald-300">
                                        <span class="w-2 h-2 rounded-full bg-emerald-700" aria-hidden="true"></span>
                                        Aktif
                                    </span>
                                @else
                                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300">
                                        Nonaktif
                                    </span>
                                @endif
                            </div>

                            <div class="grid grid-cols-2 gap-2.5">
                                <a href="{{ route('terapis.edit', $therapist) }}" class="inline-flex items-center justify-center min-h-[42px] px-3 py-2 bg-white border border-slate-300 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-50">
                                    Ubah
                                </a>
                                <button
                                    type="button"
                                    x-data=""
                                    x-on:click="$dispatch('open-delete-modal', {
                                        action: '{{ route('terapis.destroy', $therapist) }}',
                                        title: 'Hapus Data Terapis',
                                        message: 'Yakin ingin menghapus data terapis {{ addslashes($therapist->nama) }}?'
                                    })"
                                    class="inline-flex items-center justify-center min-h-[42px] px-3 py-2 bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold rounded-lg hover:bg-rose-100"
                                >
                                    Hapus
                                </button>
                            </div>
                        </div>
                    @endforeach
                </div>

                <div class="hidden md:block overflow-x-auto">
                    <table class="min-w-full divide-y divide-slate-200 text-sm">
                        <thead class="bg-slate-50">
                            <tr>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Nama</th>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">No. WhatsApp</th>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
                                <th class="px-4 py-3 text-right font-semibold text-slate-700">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-200">
                            @foreach ($therapists as $therapist)
                                <tr class="hover:bg-slate-50">
                                    <td class="px-4 py-3 font-semibold text-slate-900">{{ $therapist->nama }}</td>
                                    <td class="px-4 py-3 text-slate-700 tabular-nums">{{ $therapist->no_wa ?: '-' }}</td>
                                    <td class="px-4 py-3">
                                        @if ($therapist->aktif)
                                            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-900 border border-emerald-300">
                                                <span class="w-2 h-2 rounded-full bg-emerald-700" aria-hidden="true"></span>
                                                Aktif
                                            </span>
                                        @else
                                            <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300">
                                                Nonaktif
                                            </span>
                                        @endif
                                    </td>
                                    <td class="px-4 py-3 text-right whitespace-nowrap">
                                        <div class="inline-flex items-center gap-2">
                                            <a href="{{ route('terapis.edit', $therapist) }}" class="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50">
                                                Ubah
                                            </a>
                                            <button
                                                type="button"
                                                x-data=""
                                                x-on:click="$dispatch('open-delete-modal', {
                                                    action: '{{ route('terapis.destroy', $therapist) }}',
                                                    title: 'Hapus Data Terapis',
                                                    message: 'Yakin ingin menghapus data terapis {{ addslashes($therapist->nama) }}?'
                                                })"
                                                class="inline-flex items-center px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold hover:bg-rose-100"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>

                @if ($therapists->hasPages())
                    <div class="px-4 py-3 border-t border-slate-200">
                        {{ $therapists->links() }}
                    </div>
                @endif
            @endif
        </div>
    </div>
</x-app-layout>
