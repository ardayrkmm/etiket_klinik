@props(['value', 'required' => false, 'optional' => false])

<label {{ $attributes->merge(['class' => 'block font-medium text-sm text-slate-700']) }}>
    <span>{{ $value ?? $slot }}</span>
    @if ($required)
        <span class="text-rose-700 ms-0.5" aria-hidden="true">*</span>
    @elseif ($optional)
        <span class="text-xs font-normal text-slate-500 ms-1">(Opsional)</span>
    @endif
</label>
