import type { AppointmentItem } from '@/types/etiket';

export function formatIndonesianDate(dateStr?: string | null): string {
  if (!dateStr) return '-';
  const clean = dateStr.slice(0, 10);
  const [y, m, d] = clean.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatShortDate(dateStr?: string | null): string {
  if (!dateStr) return '-';
  const clean = dateStr.slice(0, 10);
  const [y, m, d] = clean.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatTimeRange(appointment: AppointmentItem): string {
  const raw = String(appointment.appointment_time || '').slice(0, 5);
  if (!raw || !raw.includes(':')) return '-';

  const [hh, mm] = raw.split(':').map(Number);
  const duration = Number(appointment.service_master?.duration || 60) || 60;

  const startMinutes = hh * 60 + mm;
  const endMinutes = startMinutes + duration;
  const endH = Math.floor(endMinutes / 60) % 24;
  const endM = endMinutes % 60;

  const startStr = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  const endStr = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
  return `${startStr} - ${endStr} WIB`;
}

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatCurrency(value?: number | string | null): string {
  const num = Number(value ?? 0);
  return `Rp ${num.toLocaleString('id-ID')}`;
}
