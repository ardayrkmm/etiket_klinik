@csrf

<div class="space-y-4">
    <div>
        <x-input-label for="pasien_id" value="Pasien" :required="true" />
        <select id="pasien_id" name="pasien_id" required class="mt-1 block w-full min-h-[42px] border-slate-300 bg-white text-slate-900 focus:border-emerald-700 focus:ring-emerald-700 rounded-lg text-sm">
            <option value="">-- Pilih Pasien --</option>
            @foreach ($patients as $patient)
                <option value="{{ $patient->id }}" @selected(old('pasien_id', $schedule->pasien_id ?? '') == $patient->id)>
                    {{ $patient->nama }} ({{ $patient->no_wa }})
                </option>
            @endforeach
        </select>
        <x-input-error :messages="$errors->get('pasien_id')" class="mt-1.5" />
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
            <x-input-label for="terapis_id" value="Terapis" :required="true" />
            <select id="terapis_id" name="terapis_id" required class="mt-1 block w-full min-h-[42px] border-slate-300 bg-white text-slate-900 focus:border-emerald-700 focus:ring-emerald-700 rounded-lg text-sm">
                <option value="">-- Pilih Terapis --</option>
                @foreach ($therapists as $therapist)
                    <option value="{{ $therapist->id }}" @selected(old('terapis_id', $schedule->terapis_id ?? '') == $therapist->id)>
                        {{ $therapist->nama }} {{ $therapist->aktif ? '' : '(Nonaktif)' }}
                    </option>
                @endforeach
            </select>
            <x-input-error :messages="$errors->get('terapis_id')" class="mt-1.5" />
        </div>

        <div>
            <x-input-label for="layanan_id" value="Layanan" :required="true" />
            <select id="layanan_id" name="layanan_id" required class="mt-1 block w-full min-h-[42px] border-slate-300 bg-white text-slate-900 focus:border-emerald-700 focus:ring-emerald-700 rounded-lg text-sm">
                <option value="" data-duration="0">-- Pilih Layanan --</option>
                @foreach ($services as $service)
                    <option value="{{ $service->id }}" data-duration="{{ $service->durasi_menit }}" @selected(old('layanan_id', $schedule->layanan_id ?? '') == $service->id)>
                        {{ $service->nama }} ({{ $service->durasi_menit }} menit - {{ $service->formatted_price }})
                    </option>
                @endforeach
            </select>
            <x-input-error :messages="$errors->get('layanan_id')" class="mt-1.5" />
        </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
            <x-input-label for="tanggal" value="Tanggal Sesi" :required="true" />
            <x-text-input id="tanggal" name="tanggal" type="date" class="mt-1 block w-full tabular-nums"
                :value="old('tanggal', isset($schedule) ? $schedule->tanggal->format('Y-m-d') : ($defaultDate ?? now()->toDateString()))" required />
            <x-input-error :messages="$errors->get('tanggal')" class="mt-1.5" />
        </div>

        <div>
            <x-input-label for="jam_mulai" value="Jam Mulai (WIB)" :required="true" />
            <x-text-input id="jam_mulai" name="jam_mulai" type="time" class="mt-1 block w-full tabular-nums"
                :value="old('jam_mulai', isset($schedule) ? substr($schedule->jam_mulai, 0, 5) : '09:00')" required />
            <x-input-error :messages="$errors->get('jam_mulai')" class="mt-1.5" />
        </div>

        <div>
            <x-input-label for="jam_selesai_preview" value="Perkiraan Selesai" />
            <input id="jam_selesai_preview" type="text" readonly class="mt-1 block w-full min-h-[42px] bg-slate-100 border-slate-300 text-slate-700 rounded-lg text-sm tabular-nums" value="-" />
            <p class="text-xs text-slate-600 mt-1">Otomatis dari durasi layanan.</p>
        </div>
    </div>

    @if (isset($schedule) && isset($statuses))
        <div>
            <x-input-label for="status" value="Status Jadwal" :required="true" />
            <select id="status" name="status" required class="mt-1 block w-full min-h-[42px] border-slate-300 bg-white text-slate-900 focus:border-emerald-700 focus:ring-emerald-700 rounded-lg text-sm">
                @foreach ($statuses as $value => $label)
                    <option value="{{ $value }}" @selected(old('status', $schedule->status) === $value)>{{ $label }}</option>
                @endforeach
            </select>
            <x-input-error :messages="$errors->get('status')" class="mt-1.5" />
        </div>
    @endif

    <div>
        <x-input-label for="catatan" value="Catatan Internal" :optional="true" />
        <textarea id="catatan" name="catatan" rows="2" class="mt-1 block w-full border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:border-emerald-700 focus:ring-emerald-700 rounded-lg text-sm" placeholder="Catatan administrasi non-klinis...">{{ old('catatan', $schedule->catatan ?? '') }}</textarea>
        <p class="text-xs text-slate-600 mt-1">Catatan ini hanya terlihat oleh staf klinik, tidak tampil di e-tiket pasien.</p>
        <x-input-error :messages="$errors->get('catatan')" class="mt-1.5" />
    </div>

    <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-2">
        <a href="{{ route('jadwal.index') }}" class="inline-flex items-center justify-center min-h-[42px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50">
            Batal
        </a>
        <x-primary-button>
            {{ $submitLabel ?? 'Simpan Jadwal' }}
        </x-primary-button>
    </div>
</div>

<script>
    (function () {
        const serviceEl = document.getElementById('layanan_id');
        const startEl = document.getElementById('jam_mulai');
        const endPreviewEl = document.getElementById('jam_selesai_preview');

        function updateEndPreview() {
            const option = serviceEl.options[serviceEl.selectedIndex];
            const duration = parseInt(option?.dataset?.duration || '0', 10);
            const startVal = startEl.value;
            if (!duration || !startVal || !startVal.includes(':')) {
                endPreviewEl.value = '-';
                return;
            }
            const [h, m] = startVal.split(':').map(Number);
            const totalMinutes = h * 60 + m + duration;
            if (totalMinutes >= 24 * 60) {
                endPreviewEl.value = 'Melewati 24:00';
                return;
            }
            const endH = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
            const endM = String(totalMinutes % 60).padStart(2, '0');
            endPreviewEl.value = `${endH}:${endM} WIB`;
        }

        serviceEl.addEventListener('change', updateEndPreview);
        startEl.addEventListener('input', updateEndPreview);
        updateEndPreview();
    })();
</script>
