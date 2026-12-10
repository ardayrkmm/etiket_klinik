<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>E-Tiket {{ $ticket->kode_booking }}</title>
    <style>
        @page {
            size: a5 portrait;
            margin: 12mm;
        }
        body {
            margin: 0;
            padding: 0;
            font-family: DejaVu Sans, Arial, sans-serif;
            background-color: #ffffff;
        }
    </style>
</head>
<body>
    @include('tiket._card', ['ticket' => $ticket, 'qrDataUri' => $qrDataUri])
</body>
</html>
