@php
    $schedule = $ticket->schedule;
    $clinicName = config('app.name', 'Klinik Fisioterapi');

    $statusBadgeMap = [
        'terjadwal' => 'background-color: #f1f5f9; color: #1e293b; border: 1px solid #cbd5e1;',
        'hadir' => 'background-color: #ecfdf5; color: #064e3b; border: 1px solid #6ee7b7;',
        'selesai' => 'background-color: #047857; color: #ffffff; border: 1px solid #047857;',
        'batal' => 'background-color: #fff1f2; color: #881337; border: 1px solid #fda4af;',
        'tidak_hadir' => 'background-color: #fffbeb; color: #78350f; border: 1px solid #fcd34d;',
    ];

    $statusInlineStyle = $statusBadgeMap[$schedule->status] ?? 'background-color: #f1f5f9; color: #1e293b; border: 1px solid #cbd5e1;';
@endphp

<div style="width: 100%; max-width: 440px; margin: 0 auto; background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; overflow: hidden; font-family: DejaVu Sans, Arial, sans-serif; color: #0f172a;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; width: 100%;">
        <tr>
            <td style="background-color: #047857; color: #ffffff; padding: 18px 20px; text-align: center;">
                <div style="font-size: 16px; font-weight: bold; letter-spacing: 0.3px;">{{ $clinicName }}</div>
                <div style="font-size: 10px; letter-spacing: 1.4px; margin-top: 4px; color: #ecfdf5;">E-TIKET RESERVASI FISIOTERAPI</div>
            </td>
        </tr>

        <tr>
            <td style="padding: 18px 20px 14px 20px; text-align: center; border-bottom: 1px dashed #cbd5e1; background-color: #ffffff;">
                <div style="font-size: 10px; color: #475569; letter-spacing: 1px; text-transform: uppercase; font-weight: bold;">Kode Booking</div>
                <div style="font-size: 20px; font-weight: bold; color: #064e3b; letter-spacing: 1px; margin-top: 4px; font-family: DejaVu Sans Mono, monospace;">
                    {{ $ticket->kode_booking }}
                </div>
                <div style="margin-top: 12px;">
                    <img src="{{ $qrDataUri }}" alt="QR Code {{ $ticket->kode_booking }}" width="150" height="150" style="display: inline-block; width: 150px; height: 150px; border: 1px solid #e2e8f0; padding: 6px; background-color: #ffffff;">
                </div>
            </td>
        </tr>

        <tr>
            <td style="padding: 14px 20px;">
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; width: 100%; font-size: 12px;">
                    <tr>
                        <td style="padding: 7px 0; color: #475569; width: 36%; vertical-align: top;">Nama Pasien</td>
                        <td style="padding: 7px 0; color: #0f172a; font-weight: bold; text-align: right;">{{ $schedule->patient->nama }}</td>
                    </tr>
                    <tr>
                        <td style="padding: 7px 0; color: #475569; border-top: 1px solid #f1f5f9; vertical-align: top;">Layanan</td>
                        <td style="padding: 7px 0; color: #0f172a; font-weight: bold; text-align: right; border-top: 1px solid #f1f5f9;">{{ $schedule->service->nama }}</td>
                    </tr>
                    <tr>
                        <td style="padding: 7px 0; color: #475569; border-top: 1px solid #f1f5f9; vertical-align: top;">Terapis</td>
                        <td style="padding: 7px 0; color: #0f172a; font-weight: bold; text-align: right; border-top: 1px solid #f1f5f9;">{{ $schedule->therapist->nama }}</td>
                    </tr>
                    <tr>
                        <td style="padding: 7px 0; color: #475569; border-top: 1px solid #f1f5f9; vertical-align: top;">Tanggal</td>
                        <td style="padding: 7px 0; color: #0f172a; font-weight: bold; text-align: right; border-top: 1px solid #f1f5f9;">{{ $schedule->tanggal->translatedFormat('l, d F Y') }}</td>
                    </tr>
                    <tr>
                        <td style="padding: 7px 0; color: #475569; border-top: 1px solid #f1f5f9; vertical-align: top;">Jam Sesi</td>
                        <td style="padding: 7px 0; color: #0f172a; font-weight: bold; text-align: right; border-top: 1px solid #f1f5f9;">{{ $schedule->time_range }}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0 4px 0; color: #475569; border-top: 1px solid #f1f5f9; vertical-align: middle;">Status</td>
                        <td style="padding: 8px 0 4px 0; text-align: right; border-top: 1px solid #f1f5f9; vertical-align: middle;">
                            <span style="display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: bold; {{ $statusInlineStyle }}">
                                {{ $schedule->status_label }}
                            </span>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>

        <tr>
            <td style="background-color: #f8fafc; padding: 12px 20px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 11px; color: #475569; line-height: 1.5;">
                Harap datang 10 menit sebelum jadwal sesi. Tunjukkan e-tiket ini kepada staf klinik saat kedatangan.
            </td>
        </tr>
    </table>
</div>
