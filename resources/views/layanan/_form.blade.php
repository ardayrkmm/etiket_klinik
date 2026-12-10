@csrf

<div class="space-y-4">
    <div>
        <x-input-label for="nama" value="Nama Layanan Fisioterapi" :required="true" />
        <x-text-input id="nama" name="nama" type="text" class="mt-1 block w-full" placeholder="Contoh: Fisioterapi Manual" :value="old('nama', $service->nama ?? '')" required autofocus />
        <x-input-error :messages="$errors->get('nama')" class="mt-1.5" />
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
            <x-input-label for="durasi_menit" value="Durasi (menit)" :required="true" />
            <x-text-input id="durasi_menit" name="durasi_menit" type="number" min="10" max="480" step="5" class="mt-1 block w-full tabular-nums" :value="old('durasi_menit', $service->durasi_menit ?? 45)" required />
            <x-input-error :messages="$errors->get('durasi_menit')" class="mt-1.5" />
        </div>

        <div>
            <x-input-label for="harga" value="Tarif / Harga (Rp)" :required="true" />
            <x-text-input id="harga" name="harga" type="number" min="0" step="1000" class="mt-1 block w-full tabular-nums" :value="old('harga', $service->harga ?? 0)" required />
            <x-input-error :messages="$errors->get('harga')" class="mt-1.5" />
        </div>
    </div>

    <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-2">
        <a href="{{ route('layanan.index') }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50">
            Batal
        </a>
        <x-primary-button>
            {{ $submitLabel ?? 'Simpan' }}
        </x-primary-button>
    </div>
</div>
