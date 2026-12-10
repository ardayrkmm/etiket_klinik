<section class="space-y-4">
    <header>
        <h3 class="text-base font-semibold text-slate-900">
            Hapus Akun
        </h3>

        <p class="mt-1 text-sm text-slate-600">
            Setelah akun dihapus, seluruh data yang terhubung akan terhapus permanen. Pastikan tidak ada tugas aktif sebelum menghapus akun.
        </p>
    </header>

    <x-danger-button
        x-data=""
        x-on:click.prevent="$dispatch('open-modal', 'confirm-user-deletion')"
    >Hapus Akun</x-danger-button>

    <x-modal name="confirm-user-deletion" :show="$errors->userDeletion->isNotEmpty()" focusable>
        <form method="post" action="{{ route('profile.destroy') }}" class="p-6">
            @csrf
            @method('delete')

            <h3 class="text-base font-semibold text-slate-900">
                Yakin ingin menghapus akun ini?
            </h3>

            <p class="mt-2 text-sm text-slate-600">
                Masukkan kata sandi Anda untuk mengonfirmasi penghapusan akun secara permanen.
            </p>

            <div class="mt-4">
                <x-input-label for="password" value="Kata Sandi" class="sr-only" />

                <x-text-input
                    id="password"
                    name="password"
                    type="password"
                    class="mt-1 block w-full"
                    placeholder="Masukkan kata sandi Anda"
                />

                <x-input-error :messages="$errors->userDeletion->get('password')" class="mt-1.5" />
            </div>

            <div class="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                <x-secondary-button x-on:click="$dispatch('close')" class="w-full sm:w-auto">
                    Batal
                </x-secondary-button>

                <x-danger-button class="w-full sm:w-auto">
                    Ya, Hapus Akun
                </x-danger-button>
            </div>
        </form>
    </x-modal>
</section>
