@props(['status', 'label' => null])

@php
    $styles = [
        'terjadwal' => [
            'label' => 'Terjadwal',
            'classes' => 'bg-slate-100 text-slate-800 border-slate-300',
            'icon' => 'clock',
        ],
        'hadir' => [
            'label' => 'Hadir',
            'classes' => 'bg-emerald-50 text-emerald-900 border-emerald-300',
            'icon' => 'dot',
        ],
        'selesai' => [
            'label' => 'Selesai',
            'classes' => 'bg-emerald-700 text-white border-emerald-700',
            'icon' => 'check',
        ],
        'batal' => [
            'label' => 'Batal',
            'classes' => 'bg-rose-50 text-rose-900 border-rose-300',
            'icon' => 'cross',
        ],
        'tidak_hadir' => [
            'label' => 'Tidak Hadir',
            'classes' => 'bg-amber-50 text-amber-950 border-amber-300',
            'icon' => 'minus',
        ],
    ];

    $config = $styles[$status] ?? [
        'label' => ucfirst((string) $status),
        'classes' => 'bg-slate-100 text-slate-800 border-slate-300',
        'icon' => 'dot',
    ];

    $displayLabel = $label ?? $config['label'];
@endphp

<span {{ $attributes->merge(['class' => 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap '.$config['classes']]) }}>
    @if ($config['icon'] === 'clock')
        <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <circle cx="8" cy="8" r="5.5" />
            <path d="M8 5v3.2l2 1.2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
    @elseif ($config['icon'] === 'dot')
        <span class="w-2 h-2 rounded-full bg-emerald-700 shrink-0" aria-hidden="true"></span>
    @elseif ($config['icon'] === 'check')
        <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M3.5 8.5l3 3 6-6.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
    @elseif ($config['icon'] === 'cross')
        <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
            <path d="M4.5 4.5l7 7m0-7l-7 7" stroke-linecap="round" />
        </svg>
    @else
        <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M4 8h8" stroke-linecap="round" />
        </svg>
    @endif
    <span>{{ $displayLabel }}</span>
</span>
