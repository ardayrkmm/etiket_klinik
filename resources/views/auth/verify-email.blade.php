<x-guest-layout>
    <div class="mb-4">
        <h1 class="text-lg font-bold text-slate-900">Verifikasi Email</h1>
        <p class="mt-1 text-sm text-slate-600">
            Silakan verifikasi alamat email Anda melalui tautan yang telah dikirim. Jika belum menerima email, Anda dapat mengirim ulang tautan verifikasi.
        </p>
    </div>

    @if (session('status') == 'verification-link-sent')
        <div class="mb-4 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 font-medium text-sm text-emerald-900">
            Tautan verifikasi baru telah dikirim ke alamat email Anda.
        </div>
    @endif

    <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
        <form method="POST" action="{{ route('verification.send') }}">
            @csrf
            <x-primary-button>
                Kirim Ulang Email Verifikasi
            </x-primary-button>
        </form>

        <form method="POST" action="{{ route('logout') }}">
            @csrf
            <button type="submit" class="min-h-[42px] px-3 text-sm font-medium text-slate-600 hover:text-slate-900 underline rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700">
                Keluar
            </button>
        </form>
    </div>
</x-guest-layout>
