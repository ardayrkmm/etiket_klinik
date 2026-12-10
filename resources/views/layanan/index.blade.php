<x-app-layout>
    <x-slot name="header">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 class="font-bold text-xl text-slate-900 leading-tight">Data Layanan</h2>
            <a href="{{ route('layanan.create') }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition">
                + Tambah Layanan
            </a>
        </div>
    </x-slot>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
            @if ($services->isEmpty())
                <div class="p-8 text-center text-sm text-slate-600">Belum ada data layanan.</div>
            @else
                <div class="md:hidden divide-y divide-slate-200">
                    @foreach ($services as $service)
                        <div class="p-4 space-y-3">
                            <div>
                                <p class="text-base font-semibold text-slate-900">{{ $service->nama }}</p>
                                <div class="mt-1 flex items-center gap-3 text-sm text-slate-600 tabular-nums">
                                    <span>{{ $service->durasi_menit }} menit</span>
                                    <span aria-hidden="true">&bull;</span>
                                    <span class="font-semibold text-slate-900">{{ $service->formatted_price }}</span>
                                </div>
                            </div>

                            <div class="grid grid-cols-2 gap-2.5">
                                <a href="{{ route('layanan.edit', $service) }}" class="inline-flex items-center justify-center min-h-[42px] px-3 py-2 bg-white border border-slate-300 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-50">
                                    Ubah
                                </a>
                                <button
                                    type="button"
                                    x-data=""
                                    x-on:click="$dispatch('open-delete-modal', {
                                        action: '{{ route('layanan.destroy', $service) }}',
                                        title: 'Hapus Layanan',
                                        message: 'Yakin ingin menghapus layanan {{ addslashes($service->nama) }}?'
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
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Nama Layanan</th>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Durasi</th>
                                <th class="px-4 py-3 text-left font-semibold text-slate-700">Tarif</th>
                                <th class="px-4 py-3 text-right font-semibold text-slate-700">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-200">
                            @foreach ($services as $service)
                                <tr class="hover:bg-slate-50">
                                    <td class="px-4 py-3 font-semibold text-slate-900">{{ $service->nama }}</td>
                                    <td class="px-4 py-3 text-slate-700 tabular-nums">{{ $service->durasi_menit }} menit</td>
                                    <td class="px-4 py-3 text-slate-800 font-medium tabular-nums">{{ $service->formatted_price }}</td>
                                    <td class="px-4 py-3 text-right whitespace-nowrap">
                                        <div class="inline-flex items-center gap-2">
                                            <a href="{{ route('layanan.edit', $service) }}" class="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50">
                                                Ubah
                                            </a>
                                            <button
                                                type="button"
                                                x-data=""
                                                x-on:click="$dispatch('open-delete-modal', {
                                                    action: '{{ route('layanan.destroy', $service) }}',
                                                    title: 'Hapus Layanan',
                                                    message: 'Yakin ingin menghapus layanan {{ addslashes($service->nama) }}?'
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

                @if ($services->hasPages())
                    <div class="px-4 py-3 border-t border-slate-200">
                        {{ $services->links() }}
                    </div>
                @endif
            @endif
        </div>
    </div>
</x-app-layout>
