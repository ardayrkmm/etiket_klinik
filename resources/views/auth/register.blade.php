<x-guest-layout>
    <div class="text-center space-y-3">
        <h1 class="text-lg font-bold text-slate-900">Pendaftaran Publik Dinonaktifkan</h1>
        <p class="text-sm text-slate-600">
            Akses sistem hanya diperuntukkan bagi admin dan staf klinik fisioterapi.
        </p>
        <div class="pt-2">
            <a href="{{ route('login') }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800">
                Kembali ke Login
            </a>
        </div>
    </div>
</x-guest-layout>
