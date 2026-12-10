@props(['active'])

@php
$classes = ($active ?? false)
            ? 'flex items-center w-full min-h-[44px] ps-3 pe-4 py-2.5 border-l-4 border-emerald-700 text-start text-base font-semibold text-emerald-900 bg-emerald-50 focus:outline-none focus:text-emerald-900 focus:bg-emerald-100 focus:border-emerald-800 transition duration-150 ease-in-out'
            : 'flex items-center w-full min-h-[44px] ps-3 pe-4 py-2.5 border-l-4 border-transparent text-start text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:text-slate-900 focus:bg-slate-50 focus:border-slate-300 transition duration-150 ease-in-out';
@endphp

<a {{ $attributes->merge(['class' => $classes]) }}>
    {{ $slot }}
</a>
