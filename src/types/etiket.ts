export interface TicketInfo {
  id: string;
  appointment_id: string;
  booking_code: string;
  token: string;
  checked_in_at: string | null;
  validated_by: string | null;
  validator?: {
    id: string;
    name: string;
  } | null;
  public_url: string;
  pdf_url: string;
  whatsapp_url: string | null;
  appointment?: AppointmentItem;
}

export interface PatientSummary {
  id: string;
  medical_record_number?: string;
  nik?: string | null;
  name: string;
  phone?: string | null;
  birth_date?: string | null;
  gender_id?: string;
  patient_category_id?: string;
  address?: string | null;
}

export interface LookupOption {
  id: string;
  name: string;
}

export interface CreatePatientPayload {
  name: string;
  birth_date: string;
  gender_id: string;
  patient_category_id: string;
  phone?: string;
  nik?: string;
  address?: string;
}

export interface ClinicScheduleDay {
  id?: string;
  day_of_week: number; // 0=Minggu .. 6=Sabtu
  day_name: string;
  is_open: boolean;
  open_time: string;
  close_time: string;
  slot_duration_minutes: number;
  excluded_slots: string[];
  custom_slots?: string[] | null;
  slots: string[];
}

export interface ClinicScheduleUpdatePayload {
  day_of_week: number;
  is_open: boolean;
  open_time: string;
  close_time: string;
  slot_duration_minutes: number;
  excluded_slots: string[];
  custom_slots?: string[] | null;
}

export interface ClinicSlotsResponse extends ClinicScheduleDay {
  date: string;
}

export interface PhysiotherapistSummary {
  id: string;
  name: string;
  specialization?: string | null;
  phone?: string | null;
  status?: string | null;
}

export interface ServiceSummary {
  id: string;
  name: string;
  code?: string;
  category?: string;
  duration?: number;
  price?: number | string;
  base_price?: number | string;
  is_active?: boolean;
}

export interface AppointmentItem {
  id: string;
  patient_id: string;
  patient?: PatientSummary | null;
  physiotherapist_id: string;
  physiotherapist?: PhysiotherapistSummary | null;
  service_master_id: string;
  service_master?: ServiceSummary | null;
  ticket?: TicketInfo | null;
  appointment_date: string;
  appointment_time: string;
  bed_number?: string | null;
  complaint?: string | null;
  status: string;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface DashboardSummary {
  stats: {
    date: string;
    total_hari_ini: number;
    terjadwal: number;
    telah_tiba: number;
    selesai: number;
    batal: number;
  };
  appointments: AppointmentItem[];
}

export interface PublicTicketData {
  booking_code: string;
  token: string;
  checked_in_at: string | null;
  clinic_name: string;
  patient_name: string;
  service_name: string;
  service_duration: number | null;
  physiotherapist_name: string;
  appointment_date: string | null;
  appointment_date_formatted: string;
  appointment_time: string | null;
  appointment_time_range: string;
  bed_number?: string | null;
  status: string;
  status_label: string;
  public_url: string;
  pdf_url: string;
}

export interface RoomItem {
  id: string;
  name: string;
  sort_order: number;
}
