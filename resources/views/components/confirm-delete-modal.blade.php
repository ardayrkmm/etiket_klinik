<div
    x-data="{
        open: false,
        action: '',
        title: 'Konfirmasi Hapus',
        message: 'Data yang dihapus tidak dapat dikembalikan.'
    }"
    x-on:open-delete-modal.window="
        action = $event.detail.action;
        title = $event.detail.title || 'Konfirmasi Hapus';
        message = $event.detail.message || 'Data yang dihapus tidak dapat dikembalikan.';
        open = true;
    "
    x-on:keydown.escape.window="open = false"
    x-show="open"
    x-cloak
    class="fixed inset-0 z-50 overflow-y-auto px-4 py-6 sm:px-0 flex items-center justify-center"
    style="display: none;"
    role="dialog"
    aria-modal="true"
    aria-labelledby="delete-modal-title"
>
    <div x-show="open" x-transition.opacity class="fixed inset-0 bg-slate-900/50" x-on:click="open = false"></div>

    <div x-show="open" x-transition class="relative w-full max-w-md bg-white rounded-xl border border-slate-200 p-6">
        <h3 id="delete-modal-title" class="text-base font-semibold text-slate-900" x-text="title"></h3>
        <p class="mt-2 text-sm text-slate-600" x-text="message"></p>

        <form method="POST" :action="action" class="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            @csrf
            @method('DELETE')
            <x-secondary-button type="button" x-on:click="open = false" class="w-full sm:w-auto">
                Batal
            </x-secondary-button>
            <x-danger-button type="submit" class="w-full sm:w-auto">
                Ya, Hapus
            </x-danger-button>
        </form>
    </div>
</div>
