import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Camera, CameraOff, CheckCircle2, ImagePlus, QrCode, RefreshCw, Search, X } from 'lucide-react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatusBadge } from '@/components/StatusBadge';
import { etiketService } from '@/services/etiketService';
import { formatIndonesianDate, formatTimeRange, getTodayDateString } from '@/utils/dateFormat';
import { extractApiErrorMessage, handleApiError } from '@/utils/errorHandler';
import { decodeQrFromImageFile } from '@/utils/qrScanner';
import type { TicketInfo } from '@/types/etiket';

export default function Validation() {
  const queryClient = useQueryClient();
  const [codeInput, setCodeInput] = useState('');
  const [foundTicket, setFoundTicket] = useState<TicketInfo | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const [isScanning, setIsScanning] = useState(false);
  const [isDecodingPhoto, setIsDecodingPhoto] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const html5ScannerRef = useRef<Html5Qrcode | null>(null);

  const today = getTodayDateString();
  const {
    data: summary,
    isError: isQueueError,
    refetch: refetchQueue,
  } = useQuery({
    queryKey: ['tickets-summary', today],
    queryFn: () => etiketService.getSummary(today),
    refetchInterval: 5000,
  });

  const lookupMutation = useMutation({
    mutationFn: (code: string) => etiketService.lookupTicket(code),
    onSuccess: (ticket) => {
      setLookupError(null);
      setFoundTicket(ticket);
      if (ticket.booking_code) {
        setCodeInput(ticket.booking_code);
      }
    },
    onError: (err) => {
      setFoundTicket(null);
      setLookupError(extractApiErrorMessage(err, 'E-tiket tidak ditemukan.'));
    },
  });

  const checkInMutation = useMutation({
    mutationFn: (code: string) => etiketService.checkInTicket(code),
    onSuccess: (res) => {
      setFoundTicket(res.ticket);
      if (res.ticket?.booking_code) {
        setCodeInput(res.ticket.booking_code);
      }
      setLookupError(null);
      queryClient.invalidateQueries({ queryKey: ['tickets-summary'] });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['appointment-detail'] });
      toast.success(res.message);
    },
    onError: (err) => handleApiError(err),
  });

  const stopCamera = async () => {
    const scanner = html5ScannerRef.current;
    html5ScannerRef.current = null;
    if (scanner) {
      try {
        if (scanner.isScanning) {
          await scanner.stop();
        }
      } catch {
        // Abaikan jika sudah berhenti
      }
      try {
        scanner.clear();
      } catch {
        // Abaikan error clear DOM
      }
    }
    setIsScanning(false);
  };

  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, []);

  useEffect(() => {
    if (!isScanning) return;

    let cancelled = false;
    const scanner = new Html5Qrcode('qr-reader-region', {
      formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
      verbose: false,
    });
    html5ScannerRef.current = scanner;

    const scanConfig = {
      fps: 10,
      qrbox: { width: 220, height: 220 },
    };

    const onSuccess = (decodedText: string) => {
      if (cancelled) return;
      const clean = decodedText.trim();
      if (!clean) return;
      cancelled = true;
      setCodeInput(clean);
      void stopCamera();
      lookupMutation.mutate(clean);
    };

    const startScanner = async () => {
      try {
        await scanner.start(
          { facingMode: 'environment' },
          scanConfig,
          onSuccess,
          () => {}
        );
      } catch (firstErr: any) {
        if (cancelled) return;
        // Fallback jika facingMode: environment tidak tersedia (misal webcam laptop)
        try {
          const cameras = await Html5Qrcode.getCameras();
          if (cameras.length > 0 && !cancelled) {
            await scanner.start(cameras[0].id, scanConfig, onSuccess, () => {});
            return;
          }
          throw firstErr;
        } catch (err: any) {
          if (cancelled) return;
          const name = String(err?.name || err?.message || '');
          if (name.includes('NotAllowedError') || name.includes('Permission')) {
            setCameraError(
              'Izin kamera ditolak di browser HP. Klik ikon gembok/info di address bar lalu izinkan Kamera.'
            );
          } else if (name.includes('NotFoundError')) {
            setCameraError('Kamera tidak ditemukan pada perangkat ini.');
          } else if (name.includes('NotReadableError')) {
            setCameraError('Kamera sedang dipakai aplikasi lain.');
          } else {
            setCameraError(
              `Kamera Live gagal dibuka (${name || 'Error'}). Gunakan tombol "Foto Kamera HP".`
            );
          }
          void stopCamera();
        }
      }
    };

    void startScanner();

    return () => {
      cancelled = true;
      void stopCamera();
    };
  }, [isScanning]);

  const startCameraScan = () => {
    setCameraError(null);
    if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        `Kamera Live memerlukan HTTPS (saat ini dibuka lewat ${window.location.protocol}//${window.location.host}). Jalankan "npm run dev:https" lalu buka https://${window.location.host} — atau gunakan tombol "Foto Kamera HP".`
      );
      return;
    }
    setIsScanning(true);
  };

  const handlePhotoScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setCameraError(null);
    setLookupError(null);
    setIsDecodingPhoto(true);

    try {
      const decoded = await decodeQrFromImageFile(file, canvasRef.current);
      if (decoded) {
        setCodeInput(decoded);
        lookupMutation.mutate(decoded);
      } else {
        setCameraError(
          'QR Code belum terbaca. Dekatkan kamera ke kotak QR (jangan terlalu miring/silau) lalu foto ulang.'
        );
      }
    } catch {
      setCameraError('Gagal memproses foto kamera.');
    } finally {
      setIsDecodingPhoto(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    lookupMutation.mutate(codeInput.trim());
  };

  const waitingQueue = (summary?.appointments ?? []).filter(
    (apt) => !apt.ticket?.checked_in_at && !['telah_tiba', 'completed', 'cancelled'].includes(apt.status)
  );

  const apt = foundTicket?.appointment;
  const canValidateFound =
    Boolean(foundTicket) &&
    !foundTicket?.checked_in_at &&
    Boolean(apt) &&
    !['telah_tiba', 'completed', 'cancelled'].includes(apt!.status);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Validasi & Check-in Tiket</h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Scan QR Code atau masukkan kode booking pasien untuk menandai kedatangan (Telah Tiba).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <QrCode className="w-5 h-5 text-primary" />
              Cek Kode Booking / Scan QR
            </CardTitle>
            <CardDescription>
              Mendukung kode booking (FSX-...), hasil scan scanner USB, atau URL e-tiket.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSearchSubmit} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="ticket-code-input">Kode Booking / Token / URL</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="ticket-code-input"
                      autoFocus
                      placeholder="Contoh: FSX-20261204-001"
                      value={codeInput}
                      className="pr-9 h-10"
                      onChange={(e) => setCodeInput(e.target.value)}
                    />
                    {codeInput && (
                      <button
                        type="button"
                        aria-label="Bersihkan input kode"
                        onClick={() => {
                          setCodeInput('');
                          setFoundTicket(null);
                          setLookupError(null);
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-slate-500 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <Button type="submit" disabled={lookupMutation.isPending || !codeInput.trim()}>
                    <Search className="w-4 h-4" />
                    {lookupMutation.isPending ? 'Mencari...' : 'Cek'}
                  </Button>
                </div>
              </div>
            </form>

            <div className="pt-1 space-y-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handlePhotoScan}
              />
              <canvas ref={canvasRef} className="hidden" />

              {!isScanning ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Button type="button" variant="outline" className="w-full" onClick={startCameraScan}>
                    <Camera className="w-4 h-4" />
                    Kamera Live
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    disabled={isDecodingPhoto}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <ImagePlus className="w-4 h-4" />
                    {isDecodingPhoto ? 'Membaca QR...' : 'Foto Kamera HP'}
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div
                    id="qr-reader-region"
                    className="rounded-xl overflow-hidden bg-slate-900 min-h-[260px]"
                  />
                  <Button type="button" variant="outline" className="w-full" onClick={() => void stopCamera()}>
                    <CameraOff className="w-4 h-4" />
                    Tutup Kamera
                  </Button>
                </div>
              )}
              {cameraError && (
                <p
                  role="status"
                  className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5 mt-2"
                >
                  {cameraError}
                </p>
              )}
            </div>

            {lookupError && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-800"
              >
                {lookupError}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6" aria-live="polite">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Hasil Validasi Tiket</CardTitle>
          </CardHeader>
          <CardContent>
            {!foundTicket || !apt ? (
              <div className="py-10 text-center text-sm text-slate-600">
                Masukkan kode booking atau scan QR untuk melihat detail tiket sebelum check-in.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-xs text-slate-600">Kode Booking</p>
                    <p className="font-mono text-lg font-bold text-primary tabular-nums">
                      {foundTicket.booking_code}
                    </p>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-600">Pasien</p>
                    <p className="font-semibold text-slate-900">{apt.patient?.name || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600">Terapis</p>
                    <p className="font-semibold text-slate-900">{apt.physiotherapist?.name || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600">Layanan</p>
                    <p className="font-semibold text-slate-900">{apt.service_master?.name || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600">Jadwal</p>
                    <p className="font-semibold text-slate-900 tabular-nums">
                      {formatIndonesianDate(apt.appointment_date)} • {formatTimeRange(apt)}
                    </p>
                  </div>
                </div>

                {foundTicket.checked_in_at && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 tabular-nums">
                    Tiket sudah check-in pada{' '}
                    {new Date(foundTicket.checked_in_at).toLocaleString('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}{' '}
                    WIB
                    {foundTicket.validator?.name ? ` oleh ${foundTicket.validator.name}` : ''}.
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-2">
                  {canValidateFound && (
                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      disabled={checkInMutation.isPending}
                      onClick={() => checkInMutation.mutate(foundTicket.booking_code)}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {checkInMutation.isPending
                        ? 'Memproses Check-in...'
                        : 'Konfirmasi Check-in (Telah Tiba)'}
                    </Button>
                  )}
                  <Button variant="outline" asChild>
                    <Link to={`/jadwal/${apt.id}`}>Lihat Detail</Link>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="border-b border-slate-100 py-4">
          <CardTitle className="text-base font-semibold tabular-nums">
            Antrean Hari Ini yang Belum Check-in ({waitingQueue.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isQueueError ? (
            <div className="p-8 text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
              <p className="text-sm text-slate-700">Gagal memuat antrean hari ini.</p>
              <Button size="sm" variant="outline" onClick={() => refetchQueue()}>
                <RefreshCw className="w-4 h-4" />
                Coba Lagi
              </Button>
            </div>
          ) : waitingQueue.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-600">
              Semua jadwal hari ini sudah check-in atau tidak ada antrean menunggu.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {waitingQueue.map((item) => (
                <div
                  key={item.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                        {item.ticket?.booking_code}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="font-semibold text-slate-900 mt-0.5">{item.patient?.name || '-'}</p>
                    <p className="text-xs text-slate-600 tabular-nums">
                      {formatTimeRange(item)} • {item.service_master?.name || '-'} •{' '}
                      {item.physiotherapist?.name || '-'}
                    </p>
                  </div>

                  <Button
                    className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
                    disabled={checkInMutation.isPending}
                    onClick={() => checkInMutation.mutate(item.ticket!.booking_code)}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Check-in Sekarang
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
