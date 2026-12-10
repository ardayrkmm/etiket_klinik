import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: {
    label: 'Menunggu',
    className: 'bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-100',
  },
  confirmed: {
    label: 'Terkonfirmasi',
    className: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50',
  },
  rescheduled: {
    label: 'Dijadwalkan Ulang',
    className: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-50',
  },
  telah_tiba: {
    label: 'Telah Tiba',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50',
  },
  completed: {
    label: 'Selesai',
    className: 'bg-primary text-primary-foreground border-primary hover:bg-primary',
  },
  cancelled: {
    label: 'Dibatalkan',
    className: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-50',
  },
};

export function getStatusLabel(status: string): string {
  return STATUS_CONFIG[status]?.label ?? status;
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const cfg = STATUS_CONFIG[status] ?? {
    label: status,
    className: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <Badge variant="outline" className={cn('font-medium whitespace-nowrap', cfg.className, className)}>
      {cfg.label}
    </Badge>
  );
}
