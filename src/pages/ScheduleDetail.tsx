import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Edit,
  ExternalLink,
  FileDown,
  MessageCircle,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { StatusBadge } from '@/components/StatusBadge';
import { TicketCard } from '@/components/TicketCard';
import { AppointmentFormDialog } from '@/components/AppointmentFormDialog';
import { etiketService } from '@/services/etiketService';
import { formatIndonesianDate, formatTimeRange } from '@/utils/dateFormat';
import { handleApiError } from '@/utils/errorHandler';

export default function ScheduleDetail() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);

  const clinicName = import.meta.env.VITE_CLINIC_NAME || 'Arummy Fisioterapi';

  const { data: ticket, isLoading, isError } = useQuery({
    queryKey: ['appointment-detail', id],
    queryFn: () => etiketService.getTicketByAppointment(id!),
    enabled: Boolean(id),
  });

  const checkInMutation = useMutation({
    mutationFn: (bookingCode: string) => etiketService.checkInTicket(bookingCode),
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ['appointment-detail', id] });
      queryClient.invalidateQueries({ queryKey: ['tickets-summary'] });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success(res.message);
    },
    onError: (err) => handleApiError(err),
  });

  const cancelMutation = useMutation({
    mutationFn: () => etiketService.cancelAppointment(id!, 'Dibatalkan dari detail e-tiket'),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['appointment-detail', id] });
      queryClient.invalidateQueries({ queryKey: ['tickets-summary'] });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      setIsCancelDialogOpen(false);
      toast.success('Jadwal berhasil dibatalkan');
    },
    onError: (err) => handleApiError(err),
  });

  if (isLoading) {
    return <div className="p-10 text-center text-sm text-slate-500">Memuat detail e-tiket...</div>;
  }

  if (isError || !ticket || !ticket.appointment) {
    return (
      <div className="p-10 text-center space-y-3">
        <p className="text-sm text-red-600">Data jadwal atau e-tiket tidak ditemukan.</p>
        <Button variant="outline" asChild>
          <Link to="/jadwal">Kembali ke Daftar Jadwal</Link>
        </Button>
      </div>
    );
  }

  const appointment = ticket.appointment;
  const publicPath = `/tiket/${ticket.token}`;
  const fullPublicUrl = `${window.location.origin}${publicPath}`;
  const canCheckIn =
    !ticket.checked_in_at && !['telah_tiba', 'completed', 'cancelled'].includes(appointment.status);
  const canModify = !['completed', 'cancelled'].includes(appointment.status);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullPublicUrl);
      toast.success('Tautan e-tiket berhasil disalin');
    } catch {
      toast.error('Gagal menyalin tautan');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" asChild>
            <Link to="/jadwal" aria-label="Kembali">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl font-bold text-slate-900 font-mono">{ticket.booking_code}</h2>
              <StatusBadge status={appointment.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Detail Reservasi & Distribusi E-Tiket
            </p>
          </div>
        </div>

        {canModify && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsEditOpen(true)}>
              <Edit className="w-4 h-4" />
              Ubah Jadwal
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-destructive border-destructive/30 hover:bg-destructive/10"
              onClick={() => setIsCancelDialogOpen(true)}
            >
              <XCircle className="w-4 h-4" />
              Batalkan
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri: Info Pasien, Sesi, & Aksi */}
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-base font-semibold">Informasi Jadwal & Pasien</CardTitle>
            </CardHeader>
            <CardContent className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-600">Nama Pasien</p>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {appointment.patient?.name || '-'}
                </p>
                {appointment.patient?.medical_record_number && (
                  <p className="text-xs text-slate-600 tabular-nums">
                    No. RM: {appointment.patient.medical_record_number}
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs text-slate-600">No. Telepon / WhatsApp</p>
                <p className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                  {appointment.patient?.phone || '-'}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-600">Layanan Fisioterapi</p>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {appointment.service_master?.name || '-'}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-600">Fisioterapis</p>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {appointment.physiotherapist?.name || '-'}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-600">Tanggal</p>
                <p className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                  {formatIndonesianDate(appointment.appointment_date)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-600">Jam Sesi</p>
                <p className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                  {formatTimeRange(appointment)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-600">Ruang / Bed</p>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {appointment.bed_number || '-'}
                </p>
              </div>

              {appointment.complaint && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-slate-600">Keluhan Awal</p>
                  <p className="text-slate-800 mt-0.5">{appointment.complaint}</p>
                </div>
              )}

              {ticket.checked_in_at && (
                <div className="sm:col-span-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-emerald-900">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    Sudah Check-in
                  </p>
                  <p className="text-sm mt-1 tabular-nums">
                    Waktu:{' '}
                    {new Date(ticket.checked_in_at).toLocaleString('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}{' '}
                    WIB
                    {ticket.validator?.name ? ` • Oleh ${ticket.validator.name}` : ''}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-base font-semibold">Aksi E-Tiket</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-2.5">
                {canCheckIn && (
                  <Button
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={checkInMutation.isPending}
                    onClick={() => checkInMutation.mutate(ticket.booking_code)}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {checkInMutation.isPending ? 'Memvalidasi...' : 'Validasi Hadir (Check-in)'}
                  </Button>
                )}

                {ticket.whatsapp_url && (
                  <Button variant="outline" asChild>
                    <a href={ticket.whatsapp_url} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="w-4 h-4 text-emerald-600" />
                      Kirim ke WhatsApp
                    </a>
                  </Button>
                )}

                <Button variant="outline" asChild>
                  <Link to={publicPath} target="_blank">
                    <ExternalLink className="w-4 h-4" />
                    Buka Halaman E-Tiket
                  </Link>
                </Button>

                <Button variant="outline" asChild>
                  <a href={ticket.pdf_url} target="_blank" rel="noopener noreferrer">
                    <FileDown className="w-4 h-4" />
                    Unduh PDF
                  </a>
                </Button>

                <Button variant="secondary" onClick={handleCopyLink}>
                  <Copy className="w-4 h-4" />
                  Salin Link
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Kolom Kanan: Preview Kartu E-Tiket */}
        <div className="lg:col-span-5">
          <TicketCard
            clinicName={clinicName}
            bookingCode={ticket.booking_code}
            qrValue={fullPublicUrl}
            patientName={appointment.patient?.name || '-'}
            serviceName={appointment.service_master?.name || '-'}
            physiotherapistName={appointment.physiotherapist?.name || '-'}
            dateFormatted={formatIndonesianDate(appointment.appointment_date)}
            timeRange={formatTimeRange(appointment)}
            status={appointment.status}
          />
        </div>
      </div>

      <AppointmentFormDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        initialData={appointment}
      />

      <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Batalkan Jadwal?</DialogTitle>
            <DialogDescription>
              Jadwal atas nama <strong>{appointment.patient?.name}</strong> ({ticket.booking_code})
              akan dibatalkan di sistem E-Tiket maupun Rekam Medis.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCancelDialogOpen(false)}>
              Tutup
            </Button>
            <Button
              variant="destructive"
              disabled={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate()}
            >
              {cancelMutation.isPending ? 'Membatalkan...' : 'Ya, Batalkan Jadwal'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
