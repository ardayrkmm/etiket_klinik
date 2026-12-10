<x-guest-layout>
    <div class="mb-4">
        <h1 class="text-lg font-bold text-slate-900">Atur Ulang Kata Sandi</h1>
        <p class="mt-1 text-sm text-slate-600">
            Masukkan alamat email akun Anda, kami akan mengirimkan tautan untuk mengatur ulang kata sandi.
        </p>
    </div>

    <x-auth-session-status class="mb-4" :status="session('status')" />

    <form method="POST" action="{{ route('password.email') }}" class="space-y-4">
        @csrf

        <div>
            <x-input-label for="email" value="Email" :required="true" />
            <x-text-input id="email" class="block mt-1 w-full" type="email" name="email" :value="old('email')" required autofocus />
            <x-input-error :messages="$errors->get('email')" class="mt-1.5" />
        </div>

        <div class="flex items-center justify-between gap-3 pt-1">
            <a href="{{ route('login') }}" class="text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline">
                Kembali ke login
            </a>
            <x-primary-button>
                Kirim Tautan Reset
            </x-primary-button>
        </div>
    </form>
</x-guest-layout>
