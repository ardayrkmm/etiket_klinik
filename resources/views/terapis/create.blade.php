<x-app-layout>
    <x-slot name="header">
        <h2 class="font-bold text-xl text-slate-900 leading-tight">Tambah Terapis Baru</h2>
    </x-slot>

    <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
            <form method="POST" action="{{ route('terapis.store') }}">
                @include('terapis._form', ['submitLabel' => 'Simpan Terapis'])
            </form>
        </div>
    </div>
</x-app-layout>
