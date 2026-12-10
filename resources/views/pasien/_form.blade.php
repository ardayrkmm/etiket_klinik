@csrf

<div class="space-y-4">
    <div>
        <x-input-label for="nama" value="Nama Lengkap Pasien" :required="true" />
        <x-text-input id="nama" name="nama" type="text" class="mt-1 block w-full" :value="old('nama', $patient->nama ?? '')" required autofocus />
        <x-input-error :messages="$errors->get('nama')" class="mt-1.5" />
    </div>

    <div>
        <x-input-label for="no_wa" value="Nomor WhatsApp" :required="true" />
        <x-text-input id="no_wa" name="no_wa" type="text" class="mt-1 block w-full tabular-nums" placeholder="Contoh: 081234567890" :value="old('no_wa', $patient->no_wa ?? '')" required />
        <p class="text-xs text-slate-600 mt-1">Digunakan staf untuk mengirim tautan e-tiket melalui WhatsApp.</p>
        <x-input-error :messages="$errors->get('no_wa')" class="mt-1.5" />
    </div>

    <div>
        <x-input-label for="tgl_lahir" value="Tanggal Lahir" :optional="true" />
        <x-text-input id="tgl_lahir" name="tgl_lahir" type="date" class="mt-1 block w-full" :value="old('tgl_lahir', isset($patient) && $patient->tgl_lahir ? $patient->tgl_lahir->format('Y-m-d') : '')" />
        <x-input-error :messages="$errors->get('tgl_lahir')" class="mt-1.5" />
    </div>

    <div>
        <x-input-label for="alamat" value="Alamat" :optional="true" />
        <textarea id="alamat" name="alamat" rows="3" class="mt-1 block w-full border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:border-emerald-700 focus:ring-emerald-700 rounded-lg text-sm">{{ old('alamat', $patient->alamat ?? '') }}</textarea>
        <x-input-error :messages="$errors->get('alamat')" class="mt-1.5" />
    </div>

    <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-2">
        <a href="{{ route('pasien.index') }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50">
            Batal
        </a>
        <x-primary-button>
            {{ $submitLabel ?? 'Simpan' }}
        </x-primary-button>
    </div>
</div>
