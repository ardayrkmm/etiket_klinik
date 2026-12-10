<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title>{{ config('app.name', 'Klinik Fisioterapi') }}</title>

        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600,700&display=swap" rel="stylesheet" />

        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>
    <body class="font-sans bg-slate-50 text-slate-900 antialiased">
        <div class="min-h-screen flex flex-col justify-center items-center px-4 py-8">
            <div class="text-center">
                <a href="/" class="inline-flex flex-col items-center gap-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 rounded-xl p-1">
                    <span class="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-700 text-white" aria-hidden="true">
                        <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 5v14M5 12h14" stroke-linecap="round" />
                        </svg>
                    </span>
                    <span class="text-lg font-bold tracking-tight text-slate-900">{{ config('app.name', 'Klinik Fisioterapi') }}</span>
                </a>
            </div>

            <div class="w-full sm:max-w-md mt-6 px-6 py-6 bg-white border border-slate-200 rounded-xl">
                {{ $slot }}
            </div>
        </div>
    </body>
</html>
