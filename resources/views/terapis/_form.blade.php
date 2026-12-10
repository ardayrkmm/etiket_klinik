@csrf

<div class="space-y-4">
    <div>
        <x-input-label for="nama" value="Nama Terapis" :required="true" />
        <x-text-input id="nama" name="nama" type="text" class="mt-1 block w-full" :value="old('nama', $therapist->nama ?? '')" required autofocus />
        <x-input-error :messages="$errors->get('nama')" class="mt-1.5" />
    </div>

    <div>
        <x-input-label for="no_wa" value="Nomor WhatsApp" :optional="true" />
        <x-text-input id="no_wa" name="no_wa" type="text" class="mt-1 block w-full tabular-nums" placeholder="Contoh: 081234567890" :value="old('no_wa', $therapist->no_wa ?? '')" />
        <x-input-error :messages="$errors->get('no_wa')" class="mt-1.5" />
    </div>

    <div class="pt-1">
        <label for="aktif" class="inline-flex items-center min-h-[40px] gap-2.5 cursor-pointer">
            <input id="aktif" name="aktif" type="checkbox" value="1"
                @checked(old('aktif', $therapist->aktif ?? true))
                class="rounded border-slate-300 text-emerald-700 focus:ring-emerald-700">
            <span class="text-sm font-medium text-slate-800">Terapis aktif menerima jadwal</span>
        </label>
    </div>

    <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-2">
        <a href="{{ route('terapis.index') }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50">
            Batal
        </a>
        <x-primary-button>
            {{ $submitLabel ?? 'Simpan' }}
        </x-primary-button>
    </div>
</div>
