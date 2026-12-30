import apiClient from '@/api/axios';
import type {
  AppointmentItem,
  ClinicScheduleDay,
  ClinicScheduleUpdatePayload,
  ClinicSlotsResponse,
  CreatePatientPayload,
  DashboardSummary,
  LookupOption,
  PatientSummary,
  PhysiotherapistSummary,
  PublicTicketData,
  RoomItem,
  ServiceSummary,
  TicketInfo,
} from '@/types/etiket';

export const etiketService = {
  // Ringkasan dashboard harian + daftar jadwal hari ini
  getSummary: async (date?: string): Promise<DashboardSummary> => {
    const params = date ? `?date=${encodeURIComponent(date)}` : '';
    const res = await apiClient.get(`/tickets/summary${params}`);
    return res.data.data;
  },

  // Jadwal / Appointments (dari backend_rekammedis)
  getAppointments: async (params: {
    page?: number;
    per_page?: number;
    search?: string;
    status?: string;
    start_date?: string;
    end_date?: string;
    physiotherapist_id?: string;
  }) => {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.per_page) query.set('per_page', String(params.per_page));
    if (params.search) query.set('search', params.search);
    if (params.status) query.set('status', params.status);
    if (params.start_date) query.set('start_date', params.start_date);
    if (params.end_date) query.set('end_date', params.end_date);
    if (params.physiotherapist_id) query.set('physiotherapist_id', params.physiotherapist_id);

    const res = await apiClient.get(`/appointments?${query.toString()}`);
    return res.data.data;
  },

  getAppointmentById: async (id: string): Promise<AppointmentItem> => {
    const res = await apiClient.get(`/appointments/${id}`);
    return res.data.data;
  },

  createAppointment: async (payload: {
    patient_id: string;
    physiotherapist_id: string;
    service_master_id: string;
    appointment_date: string;
    appointment_time: string;
    bed_number?: string;
    complaint?: string;
    notes?: string;
  }): Promise<AppointmentItem> => {
    const res = await apiClient.post('/appointments', payload);
    return res.data.data;
  },

  updateAppointment: async (
    id: string,
    payload: {
      patient_id: string;
      physiotherapist_id: string;
      service_master_id: string;
      appointment_date: string;
      appointment_time: string;
      bed_number?: string;
      status: string;
      complaint?: string;
      notes?: string;
    }
  ): Promise<AppointmentItem> => {
    const res = await apiClient.put(`/appointments/${id}`, payload);
    return res.data.data;
  },

  rescheduleAppointment: async (
    id: string,
    payload: { appointment_date: string; appointment_time: string }
  ): Promise<AppointmentItem> => {
    const res = await apiClient.post(`/appointments/${id}/reschedule`, payload);
    return res.data.data;
  },

  cancelAppointment: async (id: string, notes?: string): Promise<AppointmentItem> => {
    const res = await apiClient.post(`/appointments/${id}/cancel`, notes ? { notes } : {});
    return res.data.data;
  },

  // E-Tiket endpoints
  getTicketByAppointment: async (appointmentId: string): Promise<TicketInfo> => {
    const res = await apiClient.get(`/appointments/${appointmentId}/ticket`);
    return res.data.data;
  },

  lookupTicket: async (code: string): Promise<TicketInfo> => {
    const res = await apiClient.post('/tickets/lookup', { code });
    return res.data.data;
  },

  checkInTicket: async (codeOrId: string): Promise<{ ticket: TicketInfo; message: string }> => {
    const res = await apiClient.post(`/tickets/${encodeURIComponent(codeOrId)}/checkin`);
    return {
      ticket: res.data.data,
      message: res.data.message,
    };
  },

  // Master data & registrasi cepat pasien ke pusat RME (backend_rekammedis)
  getPatients: async (search = ''): Promise<PatientSummary[]> => {
    const query = new URLSearchParams({ per_page: '1000' });
    if (search) query.set('search', search);
    const res = await apiClient.get(`/patients?${query.toString()}`);
    return res.data?.data?.data || [];
  },

  createPatient: async (payload: CreatePatientPayload): Promise<PatientSummary> => {
    const res = await apiClient.post('/patients', payload);
    return res.data.data;
  },

  getGenders: async (): Promise<LookupOption[]> => {
    const res = await apiClient.get('/genders');
    return res.data?.data || [];
  },

  getPatientCategories: async (): Promise<LookupOption[]> => {
    const res = await apiClient.get('/patient-categories');
    return res.data?.data || [];
  },

  // Pengaturan jam layanan & slot tersedia klinik
  getClinicSchedules: async (): Promise<ClinicScheduleDay[]> => {
    const res = await apiClient.get('/clinic-schedules');
    return res.data?.data || [];
  },

  getAvailableSlots: async (date: string): Promise<ClinicSlotsResponse> => {
    const res = await apiClient.get(`/clinic-schedules/slots?date=${encodeURIComponent(date)}`);
    return res.data.data;
  },

  updateClinicSchedules: async (days: ClinicScheduleUpdatePayload[]): Promise<ClinicScheduleDay[]> => {
    const res = await apiClient.put('/clinic-schedules', { days });
    return res.data?.data || [];
  },

  getPhysiotherapists: async (): Promise<PhysiotherapistSummary[]> => {
    const res = await apiClient.get('/physiotherapists?per_page=1000&status=active');
    return res.data?.data?.data || [];
  },

  getServices: async (): Promise<ServiceSummary[]> => {
    const res = await apiClient.get('/service-masters?per_page=1000&is_active=true');
    return res.data?.data?.data || [];
  },

  getRooms: async (): Promise<RoomItem[]> => {
    const res = await apiClient.get('/rooms');
    return res.data?.data || [];
  },

  createRoom: async (name: string): Promise<RoomItem> => {
    const res = await apiClient.post('/rooms', { name });
    return res.data.data;
  },

  deleteRoom: async (id: string): Promise<void> => {
    await apiClient.delete(`/rooms/${id}`);
  },

  // Publik (tanpa login)
  getPublicTicket: async (token: string): Promise<PublicTicketData> => {
    const res = await apiClient.get(`/public/tickets/${encodeURIComponent(token)}`);
    return res.data.data;
  },
};
