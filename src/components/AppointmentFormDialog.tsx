import { useEffect, useMemo, useRef, useState } from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BedDouble, Check, ChevronsUpDown, Plus, Search, UserPlus, Users, X } from 'lucide-react';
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
    bed_number: z.string().optional(),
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
  const [isAddingBed, setIsAddingBed] = useState(false);
  const [newBedName, setNewBedName] = useState('');
  const [patientSearch, setPatientSearch] = useState('');
  const [patientDropdownOpen, setPatientDropdownOpen] = useState(false);
  const [highlightedPatientIdx, setHighlightedPatientIdx] = useState(0);
  const patientComboboxRef = useRef<HTMLDivElement>(null);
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

  const { data: rooms = [] } = useQuery({
    queryKey: ['master-rooms'],
    queryFn: () => etiketService.getRooms(),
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
      bed_number: '',
      complaint: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (open) {
      setUseManualTime(false);
      setIsAddingBed(false);
      setNewBedName('');
      setPatientSearch('');
      setPatientDropdownOpen(false);
      setHighlightedPatientIdx(0);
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
        bed_number: initialData?.bed_number || '',
        complaint: initialData?.complaint || '',
        notes: initialData?.notes || '',
      });
    }
  }, [open, initialData, form]);

  const patientMode = form.watch('patient_mode');
  const selectedPatientId = form.watch('patient_id') || '';
  const selectedCategory = form.watch('new_patient_patient_category_id');

  const selectedPatient = useMemo(
    () => patients.find((p) => String(p.id) === String(selectedPatientId)) || null,
    [patients, selectedPatientId]
  );

  const filteredPatients = useMemo(() => {
    const q = patientSearch.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => {
      const name = (p.name || '').toLowerCase();
      const mrn = (p.medical_record_number || '').toLowerCase();
      const nik = (p.nik || '').toLowerCase();
      const phone = (p.phone || '').toLowerCase();
      return name.includes(q) || mrn.includes(q) || nik.includes(q) || phone.includes(q);
    });
  }, [patients, patientSearch]);

  useEffect(() => {
    setHighlightedPatientIdx(0);
  }, [patientSearch, patientDropdownOpen]);

  useEffect(() => {
    if (!patientDropdownOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        patientComboboxRef.current &&
        !patientComboboxRef.current.contains(event.target as Node)
      ) {
        setPatientDropdownOpen(false);
        setPatientSearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [patientDropdownOpen]);

  const formatPatientLabel = (p: PatientSummary) =>
    `${p.name}${p.medical_record_number ? ` (${p.medical_record_number})` : ''}`;

  const handleSelectPatient = (p: PatientSummary) => {
    form.setValue('patient_id', String(p.id), { shouldValidate: true });
    setPatientSearch('');
    setPatientDropdownOpen(false);
  };

  const handleClearPatient = () => {
    form.setValue('patient_id', '', { shouldValidate: true });
    setPatientSearch('');
    setPatientDropdownOpen(true);
  };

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

  const { data: dayAllResp } = useQuery({
    queryKey: ['day-bed-occupancy', selectedDate],
    queryFn: () =>
      etiketService.getAppointments({
        per_page: 200,
        start_date: selectedDate,
        end_date: selectedDate,
      }),
    enabled: open && Boolean(selectedDate),
  });

  const hasSelectedTime = Boolean((currentAppointmentTime || '').slice(0, 5));

  const bedOccupants = useMemo(() => {
    const list: AppointmentItem[] = Array.isArray(dayAllResp?.data) ? dayAllResp.data : [];
    const map = new Map<string, { patientName: string; time: string; physioName?: string }[]>();
    const activeTime = (currentAppointmentTime || '').slice(0, 5);
    if (!activeTime) return map;

    list
      .filter(
        (item) =>
          item.id !== initialData?.id &&
          !['cancelled', 'telah_tiba', 'completed'].includes(item.status) &&
          Boolean(item.bed_number)
      )
      .forEach((item) => {
        const itemTime = String(item.appointment_time || '').slice(0, 5);
        if (itemTime !== activeTime) return;
        const key = String(item.bed_number).trim().toLowerCase();
        const existing = map.get(key) || [];
        existing.push({
          patientName: item.patient?.name || 'Pasien',
          time: itemTime,
          physioName: item.physiotherapist?.name,
        });
        map.set(key, existing);
      });

    return map;
  }, [dayAllResp, currentAppointmentTime, initialData?.id]);

  const selectedBed = form.watch('bed_number') || '';

  useEffect(() => {
    const trimmed = selectedBed.trim().toLowerCase();
    if (!trimmed) return;
    if ((bedOccupants.get(trimmed) || []).length > 0) {
      form.setValue('bed_number', '', { shouldValidate: true });
    }
  }, [bedOccupants, selectedBed, form]);

  const roomByName = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();
    rooms.forEach((room) => {
      map.set(room.name.trim().toLowerCase(), room);
    });
    return map;
  }, [rooms]);

  const bedOptions = useMemo(() => {
    const seen = new Set<string>();
    const result: string[] = [];
    const addUnique = (name?: string | null) => {
      const trimmed = (name || '').trim();
      if (!trimmed) return;
      const key = trimmed.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      result.push(trimmed);
    };

    rooms.forEach((room) => addUnique(room.name));

    const dayList: AppointmentItem[] = Array.isArray(dayAllResp?.data) ? dayAllResp.data : [];
    dayList.forEach((item) => addUnique(item.bed_number));
    addUnique(initialData?.bed_number);

    return result;
  }, [rooms, dayAllResp, initialData?.bed_number]);

  const getNextBedSuggestion = () => {
    let maxNum = 0;
    bedOptions.forEach((b) => {
      const match = /^(?:ruang|bed)\s+(\d+)$/i.exec(b.trim());
      if (match) {
        const num = Number(match[1]);
        if (num > maxNum) maxNum = num;
      }
    });
    return `Ruang ${maxNum + 1}`;
  };

  const createRoomMutation = useMutation({
    mutationFn: (name: string) => etiketService.createRoom(name),
    onSuccess: (room) => {
      queryClient.invalidateQueries({ queryKey: ['master-rooms'] });
      form.setValue('bed_number', room.name, { shouldValidate: true });
      setNewBedName('');
      setIsAddingBed(false);
      toast.success(`"${room.name}" berhasil disimpan`);
    },
    onError: (err) => handleApiError(err),
  });

  const deleteRoomMutation = useMutation({
    mutationFn: (room: { id: string; name: string }) => etiketService.deleteRoom(room.id),
    onSuccess: (_res, room) => {
      queryClient.invalidateQueries({ queryKey: ['master-rooms'] });
      if (selectedBed.trim().toLowerCase() === room.name.trim().toLowerCase()) {
        form.setValue('bed_number', '', { shouldValidate: true });
      }
      toast.success(`"${room.name}" berhasil dihapus`);
    },
    onError: (err) => handleApiError(err),
  });

  const handleStartAddBed = () => {
    setNewBedName(getNextBedSuggestion());
    setIsAddingBed(true);
  };

  const handleConfirmAddBed = () => {
    const trimmed = newBedName.trim();
    if (!trimmed) return;

    const matchedExisting = bedOptions.find((b) => b.toLowerCase() === trimmed.toLowerCase());
    if (matchedExisting) {
      form.setValue('bed_number', matchedExisting, { shouldValidate: true });
      setNewBedName('');
      setIsAddingBed(false);
      return;
    }

    createRoomMutation.mutate(trimmed);
  };

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      if (isEditing && initialData) {
        return etiketService.updateAppointment(initialData.id, {
          patient_id: values.patient_id || String(initialData.patient_id),
          physiotherapist_id: values.physiotherapist_id,
          service_master_id: values.service_master_id,
          appointment_date: values.appointment_date,
          appointment_time: values.appointment_time,
          bed_number: values.bed_number?.trim() || undefined,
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
          bed_number: values.bed_number?.trim() || undefined,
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
      queryClient.invalidateQueries({ queryKey: ['day-bed-occupancy'] });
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
    setPatientSearch('');
    setPatientDropdownOpen(false);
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
              <div className="space-y-1.5" ref={patientComboboxRef}>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    id="patient_id"
                    role="combobox"
                    aria-expanded={patientDropdownOpen}
                    aria-autocomplete="list"
                    autoComplete="off"
                    value={
                      patientDropdownOpen
                        ? patientSearch
                        : selectedPatient
                          ? formatPatientLabel(selectedPatient)
                          : ''
                    }
                    placeholder={
                      selectedPatient
                        ? `Terpilih: ${formatPatientLabel(selectedPatient)} — ketik untuk ganti...`
                        : 'Ketik nama, No. RM, NIK, atau No. HP pasien...'
                    }
                    onFocus={() => setPatientDropdownOpen(true)}
                    onClick={() => setPatientDropdownOpen(true)}
                    onChange={(e) => {
                      setPatientSearch(e.target.value);
                      if (!patientDropdownOpen) setPatientDropdownOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (!patientDropdownOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
                        e.preventDefault();
                        setPatientDropdownOpen(true);
                        return;
                      }
                      if (!patientDropdownOpen) return;

                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setHighlightedPatientIdx((prev) =>
                          filteredPatients.length > 0 ? (prev + 1) % filteredPatients.length : 0
                        );
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setHighlightedPatientIdx((prev) =>
                          filteredPatients.length > 0
                            ? (prev - 1 + filteredPatients.length) % filteredPatients.length
                            : 0
                        );
                      } else if (e.key === 'Enter') {
                        e.preventDefault();
                        const target = filteredPatients[highlightedPatientIdx];
                        if (target) {
                          handleSelectPatient(target);
                        }
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        setPatientDropdownOpen(false);
                        setPatientSearch('');
                      }
                    }}
                    className="pl-9 pr-16"
                  />
                  <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                    {(selectedPatientId || patientSearch) && (
                      <button
                        type="button"
                        onClick={handleClearPatient}
                        aria-label="Hapus pilihan pasien"
                        className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setPatientDropdownOpen((prev) => !prev)}
                      aria-label="Tampilkan daftar pasien"
                      className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                    >
                      <ChevronsUpDown className="h-4 w-4" />
                    </button>
                  </div>

                  {patientDropdownOpen && (
                    <div
                      role="listbox"
                      className="absolute z-50 mt-1 w-full rounded-md border border-slate-200 bg-white shadow-lg max-h-60 overflow-y-auto py-1"
                    >
                      {filteredPatients.length === 0 ? (
                        <div className="px-3 py-4 text-center text-xs text-slate-500">
                          Pasien tidak ditemukan untuk &ldquo;{patientSearch}&rdquo;.
                        </div>
                      ) : (
                        filteredPatients.map((p, idx) => {
                          const isSelected = String(p.id) === String(selectedPatientId);
                          const isHighlighted = idx === highlightedPatientIdx;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onMouseEnter={() => setHighlightedPatientIdx(idx)}
                              onClick={() => handleSelectPatient(p)}
                              className={cn(
                                'w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors',
                                isHighlighted ? 'bg-slate-100' : 'hover:bg-slate-50',
                                isSelected && 'font-medium text-primary'
                              )}
                            >
                              <div className="min-w-0">
                                <div className="truncate">
                                  {p.name}{' '}
                                  {p.medical_record_number && (
                                    <span className="text-xs text-slate-500 font-normal">
                                      ({p.medical_record_number})
                                    </span>
                                  )}
                                </div>
                                {(p.phone || p.nik) && (
                                  <div className="text-xs text-slate-400 truncate">
                                    {[p.phone, p.nik ? `NIK: ${p.nik}` : null]
                                      .filter(Boolean)
                                      .join(' • ')}
                                  </div>
                                )}
                              </div>
                              {isSelected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                            </button>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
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

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="bed_number" className="inline-flex items-center gap-1.5">
                <BedDouble className="h-4 w-4 text-slate-500" />
                Pilih Ruang / Bed
              </Label>
              <div className="flex items-center gap-3">
                {selectedBed && (
                  <button
                    type="button"
                    onClick={() => form.setValue('bed_number', '', { shouldValidate: true })}
                    className="text-xs text-slate-500 hover:text-slate-800 hover:underline"
                  >
                    Kosongkan pilihan
                  </button>
                )}
                {!isAddingBed && (
                  <button
                    type="button"
                    onClick={handleStartAddBed}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Ruang
                  </button>
                )}
              </div>
            </div>

            {isAddingBed && (
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
                <Input
                  id="bed_number"
                  value={newBedName}
                  onChange={(e) => setNewBedName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleConfirmAddBed();
                    } else if (e.key === 'Escape') {
                      e.preventDefault();
                      setIsAddingBed(false);
                    }
                  }}
                  placeholder="Contoh: Ruang 4 atau Ruang VIP"
                  className="bg-white h-8 text-sm"
                  autoFocus
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={handleConfirmAddBed}
                  disabled={createRoomMutation.isPending}
                  className="h-8"
                >
                  {createRoomMutation.isPending ? 'Menyimpan...' : 'Tambah'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsAddingBed(false)}
                  className="h-8"
                >
                  Batal
                </Button>
              </div>
            )}

            {!hasSelectedTime && (
              <p className="text-xs text-slate-500">
                Pilih Jam Mulai terlebih dahulu untuk melihat ketersediaan ruang di jam tersebut.
              </p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {bedOptions.map((bed) => {
                const isSelected = selectedBed.trim().toLowerCase() === bed.toLowerCase();
                const occupants = bedOccupants.get(bed.toLowerCase()) || [];
                const isOccupied = occupants.length > 0;
                const matchedRoom = roomByName.get(bed.toLowerCase());

                return (
                  <div key={bed} className="relative group">
                    <button
                      type="button"
                      disabled={isOccupied}
                      onClick={() =>
                        form.setValue('bed_number', isSelected ? '' : bed, { shouldValidate: true })
                      }
                      className={cn(
                        'w-full flex flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        isSelected
                          ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary'
                          : isOccupied
                            ? 'border-amber-200 bg-amber-50/70 text-slate-800 opacity-75 cursor-not-allowed'
                            : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                      )}
                    >
                      <div className="flex w-full items-center justify-between gap-1 pr-4">
                        <span className="text-sm font-semibold truncate">{bed}</span>
                        {isSelected && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                      </div>
                      <span
                        className={cn(
                          'mt-0.5 text-[11px] leading-tight line-clamp-1',
                          isOccupied ? 'text-amber-800 font-medium' : 'text-slate-500'
                        )}
                        title={
                          isOccupied
                            ? occupants.map((o) => `${o.patientName} (${o.time})`).join(', ')
                            : hasSelectedTime
                              ? 'Kosong / Tersedia'
                              : 'Pilih jam mulai terlebih dahulu'
                        }
                      >
                        {isOccupied
                          ? `Terisi: ${occupants[0].patientName}${occupants.length > 1 ? ` +${occupants.length - 1}` : ''}`
                          : hasSelectedTime
                            ? 'Kosong / Tersedia'
                            : 'Pilih jam dulu'}
                      </span>
                    </button>

                    {matchedRoom && !isOccupied && (
                      <button
                        type="button"
                        onClick={() => deleteRoomMutation.mutate(matchedRoom)}
                        disabled={deleteRoomMutation.isPending}
                        aria-label={`Hapus ${bed}`}
                        title={`Hapus ${bed}`}
                        className="absolute right-1.5 top-1.5 rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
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
