<x-guest-layout>
    <div class="mb-5 text-center">
        <h1 class="text-lg font-bold text-slate-900">Masuk Sistem Klinik</h1>
        <p class="text-sm text-slate-600 mt-1">Khusus admin dan staf klinik fisioterapi</p>
    </div>

    <x-auth-session-status class="mb-4" :status="session('status')" />

    <form method="POST" action="{{ route('login') }}" class="space-y-4">
        @csrf

        <div>
            <x-input-label for="email" value="Email" :required="true" />
            <x-text-input id="email" class="block mt-1 w-full" type="email" name="email" :value="old('email')" required autofocus autocomplete="username" />
            <x-input-error :messages="$errors->get('email')" class="mt-1.5" />
        </div>

        <div>
            <x-input-label for="password" value="Kata Sandi" :required="true" />
            <x-text-input id="password" class="block mt-1 w-full" type="password" name="password" required autocomplete="current-password" />
            <x-input-error :messages="$errors->get('password')" class="mt-1.5" />
        </div>

        <div class="flex items-center justify-between pt-1">
            <label for="remember_me" class="inline-flex items-center min-h-[36px]">
                <input id="remember_me" type="checkbox" class="rounded border-slate-300 text-emerald-700 focus:ring-emerald-700" name="remember">
                <span class="ms-2 text-sm text-slate-700">Ingat saya</span>
            </label>

            @if (Route::has('password.request'))
                <a class="text-sm font-medium text-emerald-800 hover:underline rounded focus:outline-none focus:ring-2 focus:ring-emerald-700" href="{{ route('password.request') }}">
                    Lupa kata sandi?
                </a>
            @endif
        </div>

        <div class="pt-1">
            <x-primary-button class="w-full">
                Masuk
            </x-primary-button>
        </div>
    </form>
</x-guest-layout>
