import { useEffect, useState } from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UserPlus, Users } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { etiketService } from '@/services/etiketService';
import { useAuthStore } from '@/store/useAuthStore';
import { extractApiErrorMessage, handleApiError } from '@/utils/errorHandler';
import { formatCurrency, getTodayDateString } from '@/utils/dateFormat';
import type { AppointmentItem, PatientSummary } from '@/types/etiket';

const appointmentSchema = z
  .object({
    patient_mode: z.enum(['existing', 'new']),
    patient_id: z.string().optional(),
    new_patient_name: z.string().optional(),
    new_patient_birth_date: z.string().optional(),
    new_patient_gender_id: z.string().optional(),
    new_patient_patient_category_id: z.string().optional(),
    new_patient_phone: z.string().optional(),
    new_patient_nik: z.string().optional(),
    new_patient_address: z.string().optional(),
    physiotherapist_id: z.string().min(1, 'Fisioterapis wajib dipilih'),
    service_master_id: z.string().min(1, 'Layanan wajib dipilih'),
    appointment_date: z.string().min(1, 'Tanggal wajib diisi'),
    appointment_time: z.string().min(1, 'Jam mulai wajib dipilih'),
    complaint: z.string().optional(),
    notes: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.patient_mode === 'existing') {
      if (!val.patient_id || val.patient_id.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['patient_id'],
          message: 'Pasien wajib dipilih',
        });
      }
      return;
    }

    if (!val.new_patient_name || val.new_patient_name.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['new_patient_name'],
        message: 'Nama lengkap pasien wajib diisi',
      });
    }
    if (!val.new_patient_birth_date || val.new_patient_birth_date.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['new_patient_birth_date'],
        message: 'Tanggal lahir wajib diisi',
      });
    }
    if (!val.new_patient_gender_id || val.new_patient_gender_id.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['new_patient_gender_id'],
        message: 'Jenis kelamin wajib dipilih',
      });
    }
    if (!val.new_patient_patient_category_id || val.new_patient_patient_category_id.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['new_patient_patient_category_id'],
        message: 'Kategori pasien wajib dipilih',
      });
    }
    if (val.new_patient_nik && val.new_patient_nik.trim().length > 20) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['new_patient_nik'],
        message: 'NIK maksimal 20 karakter',
      });
    }
  });

type FormValues = z.infer<typeof appointmentSchema>;

interface AppointmentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: AppointmentItem | null;
  onCreated?: (appointment: AppointmentItem) => void;
}

const FALLBACK_TIME_SLOTS = Array.from({ length: 13 }, (_, idx) => {
  const hour = 8 + idx; // 08:00 - 20:00
  return `${String(hour).padStart(2, '0')}:00`;
});

export function AppointmentFormDialog({
  open,
  onOpenChange,
  initialData,
  onCreated,
}: AppointmentFormDialogProps) {
  const queryClient = useQueryClient();
  const isEditing = Boolean(initialData?.id);
  const [useManualTime, setUseManualTime] = useState(false);
  const userRole = useAuthStore((s) => String(s.user?.role || '').toLowerCase());
  const canCreatePatient = ['admin', 'owner', 'staff'].includes(userRole);

  const { data: patients = [] } = useQuery({
    queryKey: ['master-patients'],
    queryFn: () => etiketService.getPatients(),
    enabled: open,
  });

  const { data: genders = [] } = useQuery({
    queryKey: ['master-genders'],
    queryFn: () => etiketService.getGenders(),
    enabled: open && !isEditing && canCreatePatient,
  });

  const { data: patientCategories = [] } = useQuery({
    queryKey: ['master-patient-categories'],
    queryFn: () => etiketService.getPatientCategories(),
    enabled: open && !isEditing && canCreatePatient,
  });

  const { data: physios = [] } = useQuery({
    queryKey: ['master-physiotherapists'],
    queryFn: () => etiketService.getPhysiotherapists(),
    enabled: open,
  });

  const { data: services = [] } = useQuery({
    queryKey: ['master-services'],
    queryFn: () => etiketService.getServices(),
    enabled: open,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      patient_mode: 'existing',
      patient_id: '',
      new_patient_name: '',
      new_patient_birth_date: '',
      new_patient_gender_id: '',
      new_patient_patient_category_id: '',
      new_patient_phone: '',
      new_patient_nik: '',
      new_patient_address: '',
      physiotherapist_id: '',
      service_master_id: '',
      appointment_date: getTodayDateString(),
      appointment_time: '',
      complaint: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (open) {
      setUseManualTime(false);
      form.reset({
        patient_mode: 'existing',
        patient_id: initialData?.patient_id ? String(initialData.patient_id) : '',
        new_patient_name: '',
        new_patient_birth_date: '',
        new_patient_gender_id: '',
        new_patient_patient_category_id: '',
        new_patient_phone: '',
        new_patient_nik: '',
        new_patient_address: '',
        physiotherapist_id: initialData?.physiotherapist_id ? String(initialData.physiotherapist_id) : '',
        service_master_id: initialData?.service_master_id ? String(initialData.service_master_id) : '',
        appointment_date: initialData?.appointment_date
          ? initialData.appointment_date.slice(0, 10)
          : getTodayDateString(),
        appointment_time: initialData?.appointment_time
          ? initialData.appointment_time.slice(0, 5)
          : '',
        complaint: initialData?.complaint || '',
        notes: initialData?.notes || '',
      });
    }
  }, [open, initialData, form]);

  const patientMode = form.watch('patient_mode');
  const selectedCategory = form.watch('new_patient_patient_category_id');

  // Pilih otomatis kategori "Umum" bila tersedia agar input pasien baru lebih ringkas
  useEffect(() => {
    if (patientMode === 'new' && !selectedCategory && patientCategories.length > 0) {
      const defaultCat =
        patientCategories.find((c) => c.name.toLowerCase() === 'umum') || patientCategories[0];
      if (defaultCat?.id) {
        form.setValue('new_patient_patient_category_id', String(defaultCat.id), {
          shouldValidate: false,
        });
      }
    }
  }, [patientMode, selectedCategory, patientCategories, form]);

  const selectedDate = form.watch('appointment_date');
  const selectedPhysio = form.watch('physiotherapist_id');

  const { data: clinicScheduleList = [] } = useQuery({
    queryKey: ['clinic-schedules'],
    queryFn: () => etiketService.getClinicSchedules(),
    enabled: open,
  });

  const { data: dateSlotInfo } = useQuery({
    queryKey: ['clinic-available-slots', selectedDate],
    queryFn: () => etiketService.getAvailableSlots(selectedDate),
    enabled: open && Boolean(selectedDate),
  });

  const selectedDayOfWeek = selectedDate
    ? new Date(`${selectedDate}T00:00:00`).getDay()
    : null;
  const fallbackDaySchedule =
    selectedDayOfWeek !== null
      ? clinicScheduleList.find((d) => d.day_of_week === selectedDayOfWeek)
      : undefined;

  const activeDaySchedule = dateSlotInfo ?? fallbackDaySchedule;
  const isClinicOpenOnDate = activeDaySchedule ? activeDaySchedule.is_open : true;
  const availableSlots = activeDaySchedule
    ? activeDaySchedule.slots || []
    : FALLBACK_TIME_SLOTS;

  const currentAppointmentTime = form.watch('appointment_time');
  const selectSlots =
    currentAppointmentTime &&
    !availableSlots.includes(currentAppointmentTime) &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(currentAppointmentTime)
      ? [currentAppointmentTime, ...availableSlots]
      : availableSlots;

  const { data: bookedResp } = useQuery({
    queryKey: ['booked-slots', selectedDate, selectedPhysio],
    queryFn: () =>
      etiketService.getAppointments({
        per_page: 100,
        start_date: selectedDate,
        end_date: selectedDate,
        physiotherapist_id: selectedPhysio,
      }),
    enabled: open && Boolean(selectedDate) && Boolean(selectedPhysio),
  });

  const bookedList: AppointmentItem[] = Array.isArray(bookedResp?.data) ? bookedResp.data : [];
  const bookedTimes = new Set(
    bookedList
      .filter((item) => item.id !== initialData?.id && item.status !== 'cancelled')
      .map((item) => String(item.appointment_time || '').slice(0, 5))
  );

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      if (isEditing && initialData) {
        return etiketService.updateAppointment(initialData.id, {
          patient_id: values.patient_id || String(initialData.patient_id),
          physiotherapist_id: values.physiotherapist_id,
          service_master_id: values.service_master_id,
          appointment_date: values.appointment_date,
          appointment_time: values.appointment_time,
          status: initialData.status || 'pending',
          complaint: values.complaint,
          notes: values.notes,
        });
      }

      let targetPatientId = values.patient_id || '';
      let justCreatedPatient: PatientSummary | null = null;

      if (values.patient_mode === 'new') {
        const cleanOptional = (v?: string) => {
          const trimmed = (v || '').trim();
          return trimmed.length > 0 ? trimmed : undefined;
        };

        try {
          justCreatedPatient = await etiketService.createPatient({
            name: (values.new_patient_name || '').trim(),
            birth_date: (values.new_patient_birth_date || '').trim(),
            gender_id: (values.new_patient_gender_id || '').trim(),
            patient_category_id: (values.new_patient_patient_category_id || '').trim(),
            phone: cleanOptional(values.new_patient_phone),
            nik: cleanOptional(values.new_patient_nik),
            address: cleanOptional(values.new_patient_address),
          });
        } catch (patientErr: any) {
          throw { step: 'patient', original: patientErr };
        }

        targetPatientId = String(justCreatedPatient.id);

        // Langsung simpan ke cache & ubah ke mode terdaftar agar submit ulang tidak membuat pasien ganda
        queryClient.setQueryData<PatientSummary[]>(['master-patients'], (prev = []) => {
          if (prev.some((p) => String(p.id) === targetPatientId)) return prev;
          return [justCreatedPatient!, ...prev];
        });
        queryClient.invalidateQueries({ queryKey: ['master-patients'] });
        form.setValue('patient_mode', 'existing', { shouldValidate: false });
        form.setValue('patient_id', targetPatientId, { shouldValidate: true });
      }

      try {
        return await etiketService.createAppointment({
          patient_id: targetPatientId,
          physiotherapist_id: values.physiotherapist_id,
          service_master_id: values.service_master_id,
          appointment_date: values.appointment_date,
          appointment_time: values.appointment_time,
          complaint: values.complaint,
          notes: values.notes,
        });
      } catch (aptErr: any) {
        throw {
          step: 'appointment',
          justCreatedPatient,
          original: aptErr,
        };
      }
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['tickets-summary'] });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['appointment-detail'] });
      queryClient.invalidateQueries({ queryKey: ['booked-slots'] });
      queryClient.invalidateQueries({ queryKey: ['master-patients'] });
      toast.success(
        isEditing
          ? 'Jadwal berhasil diperbarui'
          : `Jadwal & e-tiket ${result.ticket?.booking_code || ''} berhasil dibuat`
      );
      onOpenChange(false);
      if (!isEditing && onCreated) {
        onCreated(result);
      }
    },
    onError: (wrapped: any) => {
      const step = wrapped?.step;
      const err = wrapped?.original ?? wrapped;

      if (step === 'patient') {
        const status = err?.response?.status;
        const errors = err?.response?.data?.errors;
        if (status === 422 && errors) {
          Object.keys(errors).forEach((key) => {
            const first = errors[key]?.[0];
            if (first) {
              form.setError(`new_patient_${key}` as keyof FormValues, {
                type: 'server',
                message: first,
              });
            }
          });
          toast.error(extractApiErrorMessage(err, 'Periksa kembali data pasien baru Anda.'));
          return;
        }
        toast.error(extractApiErrorMessage(err, 'Gagal mendaftarkan pasien baru.'));
        return;
      }

      if (step === 'appointment' && wrapped?.justCreatedPatient) {
        const reason = extractApiErrorMessage(err, 'Jadwal gagal disimpan.');
        toast.error(
          `Pasien "${wrapped.justCreatedPatient.name}" sudah masuk ke data RME, tetapi jadwal belum tersimpan: ${reason}`
        );
        if (err?.response?.status === 422 && err?.response?.data?.errors) {
          Object.keys(err.response.data.errors).forEach((key) => {
            const first = err.response.data.errors[key]?.[0];
            if (first) {
              form.setError(key as keyof FormValues, { type: 'server', message: first });
            }
          });
        }
        return;
      }

      handleApiError(err, form.setError);
    },
  });

  const onSubmit = (values: FormValues) => {
    mutation.mutate(values);
  };

  const handleModeChange = (mode: 'existing' | 'new') => {
    form.setValue('patient_mode', mode, { shouldValidate: false });
    form.clearErrors([
      'patient_id',
      'new_patient_name',
      'new_patient_birth_date',
      'new_patient_gender_id',
      'new_patient_patient_category_id',
      'new_patient_nik',
    ]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[580px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Ubah Jadwal Terapi' : 'Buat Jadwal & E-Tiket Baru'}</DialogTitle>
          <DialogDescription>
            Pilih pasien terdaftar atau daftarkan pasien baru sekaligus agar otomatis tercatat di Rekam Medis.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor={patientMode === 'existing' ? 'patient_id' : 'new_patient_name'}>
                Pasien *
              </Label>

              {!isEditing && canCreatePatient && (
                <div
                  role="tablist"
                  aria-label="Sumber data pasien"
                  className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={patientMode === 'existing'}
                    onClick={() => handleModeChange('existing')}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      patientMode === 'existing'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    )}
                  >
                    <Users className="w-3.5 h-3.5" />
                    Pasien Terdaftar
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={patientMode === 'new'}
                    onClick={() => handleModeChange('new')}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      patientMode === 'new'
                        ? 'bg-white text-primary shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    )}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Pasien Baru
                  </button>
                </div>
              )}
            </div>

            {patientMode === 'existing' ? (
              <div className="space-y-1.5">
                <Select
                  value={form.watch('patient_id') || ''}
                  onValueChange={(v) => form.setValue('patient_id', v, { shouldValidate: true })}
                >
                  <SelectTrigger id="patient_id">
                    <SelectValue placeholder="Pilih pasien terdaftar..." />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.name} {p.medical_record_number ? `(${p.medical_record_number})` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.patient_id && (
                  <p className="text-xs text-red-600">{form.formState.errors.patient_id.message}</p>
                )}
                {!isEditing && !canCreatePatient && (
                  <p className="text-xs text-slate-600">
                    Pasien belum terdaftar? Minta Admin/Staff mendaftarkan pasien baru di RME atau Portal E-Tiket.
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Data pasien baru otomatis disimpan ke master Data Pasien RME dengan nomor rekam medis baru.
                </p>

                <div className="space-y-1.5">
                  <Label htmlFor="new_patient_name">Nama Lengkap Pasien *</Label>
                  <Input
                    id="new_patient_name"
                    placeholder="Contoh: Siti Rahmawati"
                    className="bg-white"
                    {...form.register('new_patient_name')}
                  />
                  {form.formState.errors.new_patient_name && (
                    <p className="text-xs text-red-600">
                      {form.formState.errors.new_patient_name.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="new_patient_birth_date">Tanggal Lahir *</Label>
                    <Input
                      id="new_patient_birth_date"
                      type="date"
                      max={getTodayDateString()}
                      className="bg-white"
                      {...form.register('new_patient_birth_date')}
                    />
                    {form.formState.errors.new_patient_birth_date && (
                      <p className="text-xs text-red-600">
                        {form.formState.errors.new_patient_birth_date.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="new_patient_gender_id">Jenis Kelamin *</Label>
                    <Select
                      value={form.watch('new_patient_gender_id') || ''}
                      onValueChange={(v) =>
                        form.setValue('new_patient_gender_id', v, { shouldValidate: true })
                      }
                    >
                      <SelectTrigger id="new_patient_gender_id" className="bg-white">
                        <SelectValue placeholder="Pilih jenis kelamin..." />
                      </SelectTrigger>
                      <SelectContent>
                        {genders.map((g) => (
                          <SelectItem key={g.id} value={String(g.id)}>
                            {g.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.new_patient_gender_id && (
                      <p className="text-xs text-red-600">
                        {form.formState.errors.new_patient_gender_id.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="new_patient_patient_category_id">Kategori Pasien *</Label>
                    <Select
                      value={form.watch('new_patient_patient_category_id') || ''}
                      onValueChange={(v) =>
                        form.setValue('new_patient_patient_category_id', v, { shouldValidate: true })
                      }
                    >
                      <SelectTrigger id="new_patient_patient_category_id" className="bg-white">
                        <SelectValue placeholder="Pilih kategori..." />
                      </SelectTrigger>
                      <SelectContent>
                        {patientCategories.map((c) => (
                          <SelectItem key={c.id} value={String(c.id)}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.new_patient_patient_category_id && (
                      <p className="text-xs text-red-600">
                        {form.formState.errors.new_patient_patient_category_id.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="new_patient_phone">No. HP / WhatsApp</Label>
                    <Input
                      id="new_patient_phone"
                      type="tel"
                      placeholder="Contoh: 081234567890"
                      className="bg-white"
                      {...form.register('new_patient_phone')}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="new_patient_nik">NIK (Opsional)</Label>
                    <Input
                      id="new_patient_nik"
                      maxLength={20}
                      placeholder="16 digit NIK"
                      className="bg-white"
                      {...form.register('new_patient_nik')}
                    />
                    {form.formState.errors.new_patient_nik && (
                      <p className="text-xs text-red-600">
                        {form.formState.errors.new_patient_nik.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="new_patient_address">Alamat (Opsional)</Label>
                    <Input
                      id="new_patient_address"
                      placeholder="Alamat singkat pasien"
                      className="bg-white"
                      {...form.register('new_patient_address')}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="physiotherapist_id">Fisioterapis *</Label>
            <Select
              value={form.watch('physiotherapist_id')}
              onValueChange={(v) => form.setValue('physiotherapist_id', v, { shouldValidate: true })}
            >
              <SelectTrigger id="physiotherapist_id">
                <SelectValue placeholder="Pilih fisioterapis..." />
              </SelectTrigger>
              <SelectContent>
                {physios.map((t) => (
                  <SelectItem key={t.id} value={String(t.id)}>
                    {t.name} {t.specialization ? `— ${t.specialization}` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.physiotherapist_id && (
              <p className="text-xs text-red-600">{form.formState.errors.physiotherapist_id.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="service_master_id">Layanan Fisioterapi *</Label>
            <Select
              value={form.watch('service_master_id')}
              onValueChange={(v) => form.setValue('service_master_id', v, { shouldValidate: true })}
            >
              <SelectTrigger id="service_master_id">
                <SelectValue placeholder="Pilih layanan..." />
              </SelectTrigger>
              <SelectContent>
                {services.map((s) => (
                  <SelectItem key={s.id} value={String(s.id)}>
                    {s.name} ({s.duration || 60} mnt — {formatCurrency(s.price ?? s.base_price)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.service_master_id && (
              <p className="text-xs text-red-600">{form.formState.errors.service_master_id.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="appointment_date">Tanggal *</Label>
              <Input
                id="appointment_date"
                type="date"
                min={isEditing ? undefined : getTodayDateString()}
                {...form.register('appointment_date')}
              />
              {form.formState.errors.appointment_date && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.appointment_date.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="appointment_time">Jam Mulai *</Label>
                <button
                  type="button"
                  onClick={() => setUseManualTime((prev) => !prev)}
                  className="text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                >
                  {useManualTime ? 'Pilih dari slot' : 'Input jam khusus'}
                </button>
              </div>

              {useManualTime ? (
                <Input
                  id="appointment_time"
                  type="time"
                  disabled={!selectedDate || !selectedPhysio}
                  value={form.watch('appointment_time') || ''}
                  onChange={(e) => {
                    const val = e.target.value.slice(0, 5);
                    form.setValue('appointment_time', val, { shouldValidate: true });
                  }}
                />
              ) : (
                <Select
                  value={form.watch('appointment_time')}
                  onValueChange={(v) => form.setValue('appointment_time', v, { shouldValidate: true })}
                  disabled={!selectedDate || !selectedPhysio || selectSlots.length === 0}
                >
                  <SelectTrigger id="appointment_time">
                    <SelectValue
                      placeholder={
                        !isClinicOpenOnDate || selectSlots.length === 0
                          ? 'Tidak ada slot reguler'
                          : 'Pilih jam...'
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {selectSlots.map((slot) => {
                      const isBooked = bookedTimes.has(slot);
                      return (
                        <SelectItem key={slot} value={slot} disabled={isBooked}>
                          {slot} WIB {isBooked ? '(Terisi)' : ''}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              )}

              {!isClinicOpenOnDate && (
                <p className="text-xs text-amber-700">
                  Hari ini ditandai libur pada jadwal reguler. Gunakan &ldquo;Input jam khusus&rdquo; jika ada janji khusus.
                </p>
              )}
              {form.formState.errors.appointment_time && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.appointment_time.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="complaint">Keluhan / Catatan Awal</Label>
            <Input
              id="complaint"
              placeholder="Contoh: Nyeri bahu kanan..."
              {...form.register('complaint')}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending
                ? 'Menyimpan...'
                : isEditing
                ? 'Simpan Perubahan'
                : patientMode === 'new'
                ? 'Simpan Pasien & Buat E-Tiket'
                : 'Buat Jadwal & E-Tiket'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
