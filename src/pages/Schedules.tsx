import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  MessageCircle,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  Ticket,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { StatusBadge } from '@/components/StatusBadge';
import { AppointmentFormDialog } from '@/components/AppointmentFormDialog';
import { ClinicScheduleSettingsDialog } from '@/components/ClinicScheduleSettingsDialog';
import { etiketService } from '@/services/etiketService';
import { useAuthStore } from '@/store/useAuthStore';
import { formatShortDate, formatTimeRange } from '@/utils/dateFormat';
import { handleApiError } from '@/utils/errorHandler';
import type { AppointmentItem } from '@/types/etiket';

export default function Schedules() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(searchParams.get('status') || 'all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [therapistId, setTherapistId] = useState('all');
  const [page, setPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isScheduleSettingsOpen, setIsScheduleSettingsOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<AppointmentItem | null>(null);
  const userRole = useAuthStore((s) => String(s.user?.role || '').toLowerCase());
  const canConfigureSchedule = ['admin', 'owner'].includes(userRole);

  useEffect(() => {
    const paramStatus = searchParams.get('status') || 'all';
    setStatus((prev) => (prev === paramStatus ? prev : paramStatus));
    setPage(1);
  }, [searchParams]);

  const { data: physios = [] } = useQuery({
    queryKey: ['master-physiotherapists'],
    queryFn: () => etiketService.getPhysiotherapists(),
  });

  const {
    data: resp,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['appointments', page, search, status, startDate, endDate, therapistId],
    queryFn: () =>
      etiketService.getAppointments({
        page,
        per_page: 15,
        search: search || undefined,
        status: status !== 'all' ? status : undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        physiotherapist_id: therapistId !== 'all' ? therapistId : undefined,
      }),
  });

  const appointments: AppointmentItem[] = Array.isArray(resp?.data) ? resp.data : [];
  const lastPage: number = resp?.last_page || 1;
  const totalItems: number = resp?.total ?? appointments.length;

  const cancelMutation = useMutation({
    mutationFn: (id: string) =>
      etiketService.cancelAppointment(id, 'Dibatalkan melalui portal e-tiket'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['tickets-summary'] });
      toast.success('Jadwal berhasil dibatalkan');
    },
    onError: (err) => handleApiError(err),
  });

  const checkInMutation = useMutation({
    mutationFn: (code: string) => etiketService.checkInTicket(code),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['tickets-summary'] });
      toast.success(res.message);
    },
    onError: (err) => handleApiError(err),
  });

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setPage(1);
    if (value === 'all') {
      searchParams.delete('status');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ status: value }, { replace: true });
    }
  };

  const resetFilters = () => {
    setSearch('');
    setStatus('all');
    setStartDate('');
    setEndDate('');
    setTherapistId('all');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Jadwal & E-Tiket</h2>
          <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
            Terhubung langsung ke Appointment Rekam Medis ({totalItems} data)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canConfigureSchedule && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsScheduleSettingsOpen(true)}
            >
              <Clock className="w-4 h-4" />
              Atur Jam Layanan
            </Button>
          )}
          <Button
            onClick={() => {
              setEditingAppointment(null);
              setIsFormOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            Buat Jadwal Baru
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="filter-search" className="text-xs text-slate-600">
                Cari Pasien / Terapis / Kode
              </Label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <Input
                  id="filter-search"
                  className="pl-9"
                  placeholder="Nama atau FSX-..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="filter-status" className="text-xs text-slate-600">
                Status
              </Label>
              <Select value={status} onValueChange={handleStatusChange}>
                <SelectTrigger id="filter-status">
                  <SelectValue placeholder="Semua Status Aktif" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Aktif</SelectItem>
                  <SelectItem value="pending">Menunggu</SelectItem>
                  <SelectItem value="confirmed">Terkonfirmasi</SelectItem>
                  <SelectItem value="rescheduled">Dijadwalkan Ulang</SelectItem>
                  <SelectItem value="telah_tiba">Telah Tiba</SelectItem>
                  <SelectItem value="completed">Selesai</SelectItem>
                  <SelectItem value="cancelled">Dibatalkan</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="filter-therapist" className="text-xs text-slate-600">
                Fisioterapis
              </Label>
              <Select
                value={therapistId}
                onValueChange={(v) => {
                  setTherapistId(v);
                  setPage(1);
                }}
              >
                <SelectTrigger id="filter-therapist">
                  <SelectValue placeholder="Semua Terapis" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Terapis</SelectItem>
                  {physios.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="filter-start" className="text-xs text-slate-600">
                Dari Tanggal
              </Label>
              <Input
                id="filter-start"
                type="date"
                value={startDate}
                className="tabular-nums"
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="filter-end" className="text-xs text-slate-600">
                Sampai Tanggal
              </Label>
              <div className="flex items-center gap-2 min-w-0">
                <Input
                  id="filter-end"
                  type="date"
                  value={endDate}
                  className="tabular-nums min-w-0 flex-1"
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setPage(1);
                  }}
                />
                <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
                  Reset
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabel / List Jadwal */}
      <Card>
        <CardHeader className="border-b border-slate-100 py-4">
          <CardTitle className="text-base font-semibold text-slate-900">Daftar Jadwal Terapi</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3" aria-busy="true">
              {[1, 2, 3, 4].map((row) => (
                <div key={row} className="h-14 rounded-lg bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : isError ? (
            <div className="p-8 text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
              <p className="text-sm text-slate-700">Gagal memuat daftar jadwal.</p>
              <Button size="sm" variant="outline" onClick={() => refetch()}>
                <RefreshCw className="w-4 h-4" />
                Coba Lagi
              </Button>
            </div>
          ) : appointments.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Ticket className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="text-sm font-medium text-slate-800">Tidak ada jadwal yang sesuai filter.</p>
              <Button size="sm" variant="outline" onClick={resetFilters}>
                Reset Filter
              </Button>
            </div>
          ) : (
            <>
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
                      <TableHead className="pl-6">Tanggal & Jam</TableHead>
                      <TableHead>Kode Tiket</TableHead>
                      <TableHead>Pasien</TableHead>
                      <TableHead>Layanan</TableHead>
                      <TableHead>Fisioterapis</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right pr-6">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {appointments.map((apt) => {
                      const canCheckIn =
                        Boolean(apt.ticket?.booking_code) &&
                        !apt.ticket?.checked_in_at &&
                        !['telah_tiba', 'completed', 'cancelled'].includes(apt.status);

                      return (
                        <TableRow key={apt.id}>
                          <TableCell className="pl-6 whitespace-nowrap tabular-nums">
                            <div className="font-medium text-slate-900">
                              {formatShortDate(apt.appointment_date)}
                            </div>
                            <div className="text-xs text-slate-600">{formatTimeRange(apt)}</div>
                          </TableCell>
                          <TableCell className="font-mono text-xs font-semibold text-primary tabular-nums whitespace-nowrap">
                            {apt.ticket?.booking_code || (
                              <span className="text-slate-500 font-sans font-normal">Belum ada</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="font-medium text-slate-900">{apt.patient?.name || '-'}</div>
                            <div className="text-xs text-slate-600 tabular-nums">
                              {apt.patient?.phone && apt.patient.phone !== '0' ? apt.patient.phone : '-'}
                            </div>
                          </TableCell>
                          <TableCell className="text-slate-800">{apt.service_master?.name || '-'}</TableCell>
                          <TableCell className="text-slate-800">
                            <div>{apt.physiotherapist?.name || '-'}</div>
                            {apt.bed_number && (
                              <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 mt-0.5">
                                {apt.bed_number}
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={apt.status} />
                          </TableCell>
                          <TableCell className="text-right pr-6">
                            <div className="inline-flex items-center gap-1.5">
                              <Button size="sm" variant="outline" asChild>
                                <Link to={`/jadwal/${apt.id}`}>Detail & Tiket</Link>
                              </Button>

                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    aria-label={`Menu aksi jadwal ${apt.patient?.name || ''}`}
                                  >
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {apt.ticket?.token && (
                                    <DropdownMenuItem asChild>
                                      <Link to={`/tiket/${apt.ticket.token}`} target="_blank">
                                        <ExternalLink className="w-4 h-4" />
                                        Buka Halaman E-Tiket
                                      </Link>
                                    </DropdownMenuItem>
                                  )}
                                  {apt.ticket?.whatsapp_url && (
                                    <DropdownMenuItem asChild>
                                      <a
                                        href={apt.ticket.whatsapp_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                      >
                                        <MessageCircle className="w-4 h-4 text-emerald-600" />
                                        Kirim via WhatsApp
                                      </a>
                                    </DropdownMenuItem>
                                  )}
                                  {canCheckIn && (
                                    <DropdownMenuItem
                                      onClick={() => checkInMutation.mutate(apt.ticket!.booking_code)}
                                    >
                                      <Ticket className="w-4 h-4 text-emerald-600" />
                                      Validasi Check-in
                                    </DropdownMenuItem>
                                  )}
                                  {!['completed', 'cancelled'].includes(apt.status) && (
                                    <>
                                      <DropdownMenuItem
                                        onClick={() => {
                                          setEditingAppointment(apt);
                                          setIsFormOpen(true);
                                        }}
                                      >
                                        Ubah Jadwal
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        className="text-destructive focus:text-destructive"
                                        onClick={() => cancelMutation.mutate(apt.id)}
                                      >
                                        <XCircle className="w-4 h-4" />
                                        Batalkan Jadwal
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-slate-100">
                {appointments.map((apt) => (
                  <div key={apt.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-semibold text-primary tabular-nums">
                          {apt.ticket?.booking_code || 'Auto-tiket di detail'}
                        </p>
                        <p className="font-semibold text-slate-900">{apt.patient?.name || '-'}</p>
                        <p className="text-xs text-slate-600 tabular-nums">
                          {formatShortDate(apt.appointment_date)} • {formatTimeRange(apt)}
                        </p>
                      </div>
                      <StatusBadge status={apt.status} />
                    </div>
                    <p className="text-xs text-slate-700">
                      {apt.service_master?.name || '-'} — {apt.physiotherapist?.name || '-'}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Button variant="outline" asChild>
                        <Link to={`/jadwal/${apt.id}`}>Detail & Tiket</Link>
                      </Button>
                      {apt.ticket?.whatsapp_url && (
                        <Button variant="outline" asChild>
                          <a href={apt.ticket.whatsapp_url} target="_blank" rel="noopener noreferrer">
                            <MessageCircle className="w-4 h-4 text-emerald-600" />
                            Kirim WA
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 text-sm text-slate-600">
                <span className="tabular-nums">
                  Halaman {page} dari {lastPage}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Sebelumnya
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page >= lastPage}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Berikutnya
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <AppointmentFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        initialData={editingAppointment}
        onCreated={(apt) => navigate(`/jadwal/${apt.id}`)}
      />

      {canConfigureSchedule && (
        <ClinicScheduleSettingsDialog
          open={isScheduleSettingsOpen}
          onOpenChange={setIsScheduleSettingsOpen}
        />
      )}
    </div>
  );
}
