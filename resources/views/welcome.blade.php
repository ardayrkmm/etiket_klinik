<x-guest-layout>
    <div class="text-center space-y-3">
        <h1 class="text-lg font-bold text-slate-900">{{ config('app.name', 'Klinik Fisioterapi') }}</h1>
        <p class="text-sm text-slate-600">Sistem Penjadwalan dan E-Tiket Klinik Fisioterapi.</p>
        <div class="pt-2">
            @auth
                <a href="{{ route('dashboard') }}" class="inline-flex items-center justify-center min-h-[42px] px-5 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800">
                    Buka Beranda
                </a>
            @else
                <a href="{{ route('login') }}" class="inline-flex items-center justify-center min-h-[42px] px-5 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800">
                    Masuk Staf Klinik
                </a>
            @endauth
        </div>
    </div>
</x-guest-layout>
