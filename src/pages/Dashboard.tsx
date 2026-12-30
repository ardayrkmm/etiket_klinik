import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  ExternalLink,
  MessageCircle,
  Plus,
  QrCode,
  RefreshCw,
  Ticket,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { StatusBadge } from '@/components/StatusBadge';
import { AppointmentFormDialog } from '@/components/AppointmentFormDialog';
import { etiketService } from '@/services/etiketService';
import { formatIndonesianDate, formatTimeRange, getTodayDateString } from '@/utils/dateFormat';
import { handleApiError } from '@/utils/errorHandler';
import type { AppointmentItem } from '@/types/etiket';

export default function Dashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const today = getTodayDateString();
  const [selectedDate, setSelectedDate] = useState(today);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const {
    data: summary,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['tickets-summary', selectedDate],
    queryFn: () => etiketService.getSummary(selectedDate),
  });

  const checkInMutation = useMutation({
    mutationFn: (bookingCode: string) => etiketService.checkInTicket(bookingCode),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['tickets-summary'] });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success(res.message);
    },
    onError: (err) => handleApiError(err),
  });

  const stats = summary?.stats ?? {
    date: selectedDate,
    total_hari_ini: 0,
    terjadwal: 0,
    telah_tiba: 0,
    selesai: 0,
    batal: 0,
  };

  const dayAppointments: AppointmentItem[] = summary?.appointments ?? [];

  const canCheckIn = (apt: AppointmentItem) =>
    Boolean(apt.ticket?.booking_code) &&
    !apt.ticket?.checked_in_at &&
    !['telah_tiba', 'completed', 'cancelled'].includes(apt.status);

  return (
    <div className="space-y-6">
      {/* Header Operasional & Pilih Tanggal */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {selectedDate === today ? 'Jadwal Hari Ini' : 'Jadwal Sesi Terapi'}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
            {formatIndonesianDate(selectedDate)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <Label htmlFor="dashboard-date" className="sr-only">
              Pilih tanggal jadwal
            </Label>
            <Input
              id="dashboard-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value || today)}
              className="w-auto bg-white h-10 tabular-nums"
            />
            {selectedDate !== today && (
              <Button variant="ghost" size="sm" onClick={() => setSelectedDate(today)}>
                Hari Ini
              </Button>
            )}
          </div>

          <Button variant="outline" asChild>
            <Link to="/validasi">
              <QrCode className="w-4 h-4" />
              Validasi / Scan QR
            </Link>
          </Button>

          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            Buat Jadwal & E-Tiket
          </Button>
        </div>
      </div>

      {/* Strip Ringkasan Operasional (pengganti kartu KPI berulang) */}
      <section
        aria-label="Ringkasan status jadwal"
        className="rounded-xl border border-slate-200/90 bg-white overflow-hidden"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200/80">
          <Link
            to="/jadwal"
            className="p-4 sm:px-5 hover:bg-slate-50/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              <span>Total Sesi</span>
            </div>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1.5">
              {stats.total_hari_ini}
            </p>
          </Link>

          <Link
            to="/jadwal?status=pending"
            className="p-4 sm:px-5 hover:bg-slate-50/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Menunggu Check-in</span>
            </div>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1.5">
              {stats.terjadwal}
            </p>
          </Link>

          <Link
            to="/jadwal?status=telah_tiba"
            className="p-4 sm:px-5 hover:bg-slate-50/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Telah Tiba</span>
            </div>
            <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1.5">
              {stats.telah_tiba}
            </p>
          </Link>

          <Link
            to="/jadwal?status=completed"
            className="p-4 sm:px-5 hover:bg-slate-50/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span>Selesai</span>
            </div>
            <p className="text-2xl font-bold text-primary tabular-nums mt-1.5">
              {stats.selesai}
            </p>
          </Link>
        </div>
      </section>

      {/* Tabel Timetable Jadwal & Antrean */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 py-4">
          <CardTitle className="text-base font-semibold text-slate-900">
            Daftar Antrean & Sesi ({dayAppointments.length})
          </CardTitle>
          <Button variant="link" size="sm" asChild className="px-0 h-auto">
            <Link to="/jadwal">Kelola Semua Jadwal →</Link>
          </Button>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3" aria-busy="true">
              {[1, 2, 3].map((row) => (
                <div key={row} className="h-14 rounded-lg bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : isError ? (
            <div className="p-8 text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
              <p className="text-sm text-slate-700">Gagal memuat jadwal dari server.</p>
              <Button size="sm" variant="outline" onClick={() => refetch()}>
                <RefreshCw className="w-4 h-4" />
                Coba Lagi
              </Button>
            </div>
          ) : dayAppointments.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <Ticket className="w-10 h-10 text-slate-400 mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-800">
                  Belum ada jadwal terapi pada tanggal ini.
                </p>
                <p className="text-xs text-slate-600">
                  Buat jadwal baru untuk langsung menerbitkan kode booking & QR e-tiket pasien.
                </p>
              </div>
              <Button size="sm" onClick={() => setIsCreateOpen(true)}>
                <Plus className="w-4 h-4" />
                Buat Jadwal Baru
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop Timetable */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
                      <TableHead className="pl-6">Jam Sesi</TableHead>
                      <TableHead>Kode Booking</TableHead>
                      <TableHead>Pasien</TableHead>
                      <TableHead>Layanan & Terapis</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right pr-6">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dayAppointments.map((apt) => (
                      <TableRow key={apt.id}>
                        <TableCell className="pl-6 font-medium text-slate-900 whitespace-nowrap tabular-nums">
                          {formatTimeRange(apt)}
                        </TableCell>
                        <TableCell className="font-mono text-xs font-semibold text-primary tabular-nums">
                          {apt.ticket?.booking_code || '-'}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-slate-900">{apt.patient?.name || '-'}</div>
                          <div className="text-xs text-slate-600 tabular-nums">
                            {apt.patient?.phone || '-'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-slate-900">{apt.service_master?.name || '-'}</div>
                          <div className="text-xs text-slate-600 flex items-center gap-1.5 flex-wrap">
                            <span>{apt.physiotherapist?.name || '-'}</span>
                            {apt.bed_number && (
                              <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                                {apt.bed_number}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={apt.status} />
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <div className="inline-flex items-center gap-1.5">
                            {canCheckIn(apt) && (
                              <Button
                                size="sm"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                disabled={checkInMutation.isPending}
                                onClick={() => checkInMutation.mutate(apt.ticket!.booking_code)}
                              >
                                Check-in
                              </Button>
                            )}
                            {apt.ticket?.whatsapp_url && (
                              <Button size="sm" variant="outline" asChild>
                                <a
                                  href={apt.ticket.whatsapp_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Kirim e-tiket WhatsApp ke ${apt.patient?.name || 'pasien'}`}
                                >
                                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                                  WA
                                </a>
                              </Button>
                            )}
                            {apt.ticket?.token && (
                              <Button size="sm" variant="outline" asChild>
                                <Link to={`/tiket/${apt.ticket.token}`} target="_blank">
                                  <ExternalLink className="w-4 h-4" />
                                  Tiket
                                </Link>
                              </Button>
                            )}
                            <Button size="sm" variant="secondary" asChild>
                              <Link to={`/jadwal/${apt.id}`}>Detail</Link>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Cards (target sentuh >=40px) */}
              <div className="md:hidden divide-y divide-slate-100">
                {dayAppointments.map((apt) => (
                  <div key={apt.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-semibold text-primary tabular-nums">
                          {apt.ticket?.booking_code || '-'}
                        </p>
                        <p className="font-semibold text-slate-900 mt-0.5">
                          {apt.patient?.name || '-'}
                        </p>
                        <p className="text-xs text-slate-600 tabular-nums">
                          {formatTimeRange(apt)} • {apt.physiotherapist?.name || '-'}
                          {apt.bed_number ? ` • ${apt.bed_number}` : ''}
                        </p>
                      </div>
                      <StatusBadge status={apt.status} />
                    </div>
                    <p className="text-xs text-slate-700">{apt.service_master?.name || '-'}</p>
                    <div className="flex flex-wrap gap-2">
                      {canCheckIn(apt) && (
                        <Button
                          className="bg-emerald-600 hover:bg-emerald-700 text-white"
                          disabled={checkInMutation.isPending}
                          onClick={() => checkInMutation.mutate(apt.ticket!.booking_code)}
                        >
                          Check-in
                        </Button>
                      )}
                      {apt.ticket?.whatsapp_url && (
                        <Button variant="outline" asChild>
                          <a href={apt.ticket.whatsapp_url} target="_blank" rel="noopener noreferrer">
                            <MessageCircle className="w-4 h-4 text-emerald-600" />
                            Kirim WA
                          </a>
                        </Button>
                      )}
                      <Button variant="secondary" asChild>
                        <Link to={`/jadwal/${apt.id}`}>Detail</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <AppointmentFormDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onCreated={(apt) => navigate(`/jadwal/${apt.id}`)}
      />
    </div>
  );
}
