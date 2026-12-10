@props(['disabled' => false])

<input {{ $disabled ? 'disabled' : '' }} {!! $attributes->merge(['class' => 'min-h-[42px] border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:border-emerald-700 focus:ring-emerald-700 rounded-lg text-sm']) !!}>
