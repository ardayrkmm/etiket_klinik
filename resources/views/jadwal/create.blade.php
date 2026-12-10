<x-app-layout>
    <x-slot name="header">
        <h2 class="font-bold text-xl text-slate-900 leading-tight">Buat Jadwal Terapi Baru</h2>
    </x-slot>

    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
            @if ($patients->isEmpty() || $therapists->isEmpty() || $services->isEmpty())
                <div class="rounded-xl bg-amber-50 border border-amber-300 p-4 text-sm text-amber-950 mb-4">
                    Pastikan data <strong>Pasien</strong>, <strong>Terapis aktif</strong>, dan <strong>Layanan</strong> sudah tersedia sebelum membuat jadwal.
                </div>
            @endif

            <form method="POST" action="{{ route('jadwal.store') }}">
                @include('jadwal._form', ['submitLabel' => 'Simpan Jadwal & Buat E-Tiket'])
            </form>
        </div>
    </div>
</x-app-layout>
