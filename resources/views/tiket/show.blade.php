<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>E-Tiket {{ $ticket->kode_booking }} - {{ config('app.name', 'Klinik Fisioterapi') }}</title>

    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=figtree:400,500,600,700&display=swap" rel="stylesheet" />

    @vite(['resources/css/app.css', 'resources/js/ticket-export.js'])
</head>
<body class="font-sans bg-slate-50 text-slate-900 min-h-screen py-8 px-4 antialiased">
    <div class="max-w-[440px] mx-auto space-y-4">
        <div id="ticket-card" class="bg-white rounded-xl">
            @include('tiket._card', ['ticket' => $ticket, 'qrDataUri' => $qrDataUri])
        </div>

        <div class="grid grid-cols-2 gap-3">
            <a href="{{ route('tiket.pdf', $ticket->token) }}"
               class="inline-flex justify-center items-center min-h-[44px] px-4 py-2.5 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 transition">
                Unduh PDF
            </a>

            <button type="button" id="btn-download-jpg" data-filename="etiket-{{ $ticket->kode_booking }}.jpg"
                    class="inline-flex justify-center items-center min-h-[44px] px-4 py-2.5 bg-white border border-slate-300 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 disabled:opacity-50 transition">
                Unduh JPG
            </button>
        </div>

        <p id="jpg-status" class="text-center text-xs font-medium text-slate-600 hidden" role="status">
            Sedang menyiapkan gambar JPG...
        </p>

        <div id="jpg-error" class="hidden rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-900 text-center" role="alert"></div>
    </div>
</body>
</html>
