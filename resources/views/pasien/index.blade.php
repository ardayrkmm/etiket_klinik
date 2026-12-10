<x-app-layout>
    <x-slot name="header">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 class="font-bold text-xl text-slate-900 leading-tight">Data Pasien</h2>
            <a href="{{ route('pasien.create') }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition">
                + Tambah Pasien
            </a>
        </div>
    </x-slot>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <form method="GET" action="{{ route('pasien.index') }}" class="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-3">
            <div class="flex-1">
                <label for="search-pasien" class="sr-only">Cari nama pasien atau nomor WhatsApp</label>
                <x-text-input id="search-pasien" type="text" name="q" :value="$search" placeholder="Cari nama pasien atau nomor WhatsApp..." class="w-full" />
            </div>
            <div class="flex gap-2">
                <x-primary-button class="flex-1 sm:flex-none">Cari</x-primary-button>
                @if ($search !== '')
                    <a href="{{ route('pasien.index') }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">
                        Reset
                    </a>
                @endif
            </div>
        </form>

        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
            @if ($patients->isEmpty())
                <div class="p-8 text-center text-sm text-slate-600">Belum ada data pasien yang sesuai.</div>
            @else
                <div class="md:hidden divide-y divide-slate-200">
                    @foreach ($patients as $patient)
                        <div class="p-4 space-y-3">
                            <div>
                                <p class="text-base font-semibold text-slate-900">{{ $patient->nama }}</p>
                                <p class="text-sm text-slate-700 tabular-nums mt-0.5">WA: {{ $patient->no_wa }}</p>
                                <p class="text-xs text-slate-600 mt-0.5 tabular-nums">
                                    Tgl Lahir: {{ $patient->tgl_lahir ? $patient->tgl_lahir->format('d/m/Y') : '-' }}
                                </p>
                                @if ($patient->alamat)
                                    <p class="text-sm text-slate-600 mt-1.5">{{ $patient->alamat }}</p>
                                @endif
                            </div>

                            <div class="grid grid-cols-2 gap-2.5 pt-1">
                                <a href="{{ route('pasien.edit', $patient) }}" class="inline-flex items-center justify-center min-h-[42px] px-3 py-2 bg-white border border-slate-300 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-50">
                                    Ubah
                                </a>
                                <button
                                    type="button"
                                    x-data=""
                                    x-on:click="$dispatch('open-delete-modal', {
                                        action: '{{ route('pasien.destroy', $patient) }}',
                                        title: 'Hapus Data Pasien',
                                        message: 'Yakin ingin menghapus data pasien {{ addslashes($patient->nama) }}?'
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
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Tgl Lahir</th>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Alamat</th>
                                <th class="px-4 py-3 text-right font-semibold text-slate-700">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-200">
                            @foreach ($patients as $patient)
                                <tr class="hover:bg-slate-50 align-top">
                                    <td class="px-4 py-3 font-semibold text-slate-900">{{ $patient->nama }}</td>
                                    <td class="px-4 py-3 text-slate-700 tabular-nums whitespace-nowrap">{{ $patient->no_wa }}</td>
                                    <td class="px-4 py-3 text-slate-700 tabular-nums whitespace-nowrap">{{ $patient->tgl_lahir ? $patient->tgl_lahir->format('d/m/Y') : '-' }}</td>
                                    <td class="px-4 py-3 text-slate-600 max-w-sm whitespace-normal break-words">{{ $patient->alamat ?: '-' }}</td>
                                    <td class="px-4 py-3 text-right whitespace-nowrap">
                                        <div class="inline-flex items-center gap-2">
                                            <a href="{{ route('pasien.edit', $patient) }}" class="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50">
                                                Ubah
                                            </a>
                                            <button
                                                type="button"
                                                x-data=""
                                                x-on:click="$dispatch('open-delete-modal', {
                                                    action: '{{ route('pasien.destroy', $patient) }}',
                                                    title: 'Hapus Data Pasien',
                                                    message: 'Yakin ingin menghapus data pasien {{ addslashes($patient->nama) }}?'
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

                @if ($patients->hasPages())
                    <div class="px-4 py-3 border-t border-slate-200">
                        {{ $patients->links() }}
                    </div>
                @endif
            @endif
        </div>
    </div>
</x-app-layout>
