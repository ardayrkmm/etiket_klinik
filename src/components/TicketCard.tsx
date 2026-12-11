import { useEffect, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { StatusBadge } from '@/components/StatusBadge';

export interface TicketCardProps {
  clinicName: string;
  bookingCode: string;
  qrValue: string;
  patientName: string;
  serviceName: string;
  physiotherapistName: string;
  dateFormatted: string;
  timeRange: string;
  status: string;
}

export function TicketCard({
  clinicName,
  bookingCode,
  qrValue,
  patientName,
  serviceName,
  physiotherapistName,
  dateFormatted,
  timeRange,
  status,
}: TicketCardProps) {
  const qrWrapRef = useRef<HTMLDivElement | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    const canvas = qrWrapRef.current?.querySelector('canvas');
    if (canvas) {
      try {
        setQrDataUrl(canvas.toDataURL('image/png'));
      } catch {
        setQrDataUrl(null);
      }
    }
  }, [qrValue]);

  return (
    <article className="w-full max-w-[440px] mx-auto bg-white border border-slate-200 rounded-2xl overflow-hidden text-slate-900">
      {/* Header Klinik */}
      <div className="bg-primary text-primary-foreground px-6 py-5 text-center">
        <h2 className="text-lg font-bold tracking-tight text-white">{clinicName}</h2>
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/90 mt-1">
          E-Tiket Reservasi Fisioterapi
        </p>
      </div>

      {/* Kode Booking & QR dengan aksen sobekan tiket */}
      <div className="relative px-6 py-5 text-center border-b border-dashed border-slate-200 bg-white">
        <span
          aria-hidden="true"
          className="absolute -left-2.5 -bottom-2.5 w-5 h-5 rounded-full bg-background border border-slate-200"
        />
        <span
          aria-hidden="true"
          className="absolute -right-2.5 -bottom-2.5 w-5 h-5 rounded-full bg-background border border-slate-200"
        />

        <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          Kode Booking
        </p>
        <p className="text-2xl font-bold font-mono tabular-nums tracking-wider text-primary mt-1">
          {bookingCode}
        </p>

        <div className="mt-4 inline-flex items-center justify-center p-3 bg-white border border-slate-200 rounded-xl">
          <div ref={qrWrapRef} className={qrDataUrl ? 'hidden' : 'block'}>
            <QRCodeCanvas value={qrValue} size={312} level="M" includeMargin={true} style={{ width: 156, height: 156 }} />
          </div>
          {qrDataUrl && (
            <img
              src={qrDataUrl}
              alt={`QR Code ${bookingCode}`}
              width={156}
              height={156}
              className="w-[156px] h-[156px] block"
              style={{ imageRendering: 'pixelated' }}
            />
          )}
        </div>
      </div>

      {/* Detail Sesi */}
      <dl className="px-6 py-4 divide-y divide-slate-100 text-sm">
        <div className="py-2.5 flex items-start justify-between gap-4">
          <dt className="text-slate-600 shrink-0">Nama Pasien</dt>
          <dd className="font-semibold text-slate-900 text-right">{patientName}</dd>
        </div>
        <div className="py-2.5 flex items-start justify-between gap-4">
          <dt className="text-slate-600 shrink-0">Layanan</dt>
          <dd className="font-semibold text-slate-900 text-right">{serviceName}</dd>
        </div>
        <div className="py-2.5 flex items-start justify-between gap-4">
          <dt className="text-slate-600 shrink-0">Terapis</dt>
          <dd className="font-semibold text-slate-900 text-right">{physiotherapistName}</dd>
        </div>
        <div className="py-2.5 flex items-start justify-between gap-4">
          <dt className="text-slate-600 shrink-0">Tanggal</dt>
          <dd className="font-semibold text-slate-900 text-right tabular-nums">{dateFormatted}</dd>
        </div>
        <div className="py-2.5 flex items-start justify-between gap-4">
          <dt className="text-slate-600 shrink-0">Jam Sesi</dt>
          <dd className="font-semibold text-slate-900 text-right tabular-nums">{timeRange}</dd>
        </div>
        <div className="py-2.5 flex items-center justify-between gap-4">
          <dt className="text-slate-600 shrink-0">Status</dt>
          <dd>
            <StatusBadge status={status} />
          </dd>
        </div>
      </dl>

      {/* Footer Catatan */}
      <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 text-center text-xs text-slate-600 leading-relaxed">
        Harap datang 10 menit sebelum jadwal sesi. Tunjukkan e-tiket ini kepada staf klinik saat kedatangan.
      </div>
    </article>
  );
}
