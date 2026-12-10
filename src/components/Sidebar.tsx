import { Link, useLocation } from 'react-router-dom';
import { Calendar, LayoutDashboard, QrCode, Ticket, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const navigation = [
  { name: 'Beranda', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Jadwal & E-Tiket', href: '/jadwal', icon: Calendar },
  { name: 'Validasi Check-in', href: '/validasi', icon: QrCode },
];

export default function Sidebar({ open, setOpen }: SidebarProps) {
  const location = useLocation();
  const clinicName = import.meta.env.VITE_CLINIC_NAME || 'Arummy Fisioterapi';

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-200',
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={() => setOpen(false)}
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-out lg:relative lg:translate-x-0 flex flex-col',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="h-16 lg:h-20 flex items-center justify-between px-6 border-b border-slate-100">
          <Link
            to="/dashboard"
            className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => setOpen(false)}
          >
            <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
              <Ticket className="w-5 h-5 text-primary" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900 block leading-tight">
                {clinicName}
              </span>
              <span className="text-xs font-medium text-primary">Portal E-Tiket</span>
            </div>
          </Link>
          <button
            type="button"
            aria-label="Tutup navigasi"
            className="lg:hidden min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => setOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-5 pb-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Operasional</p>
        </div>

        <nav aria-label="Navigasi utama" className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = location.pathname.startsWith(item.href);
            return (
              <div key={item.name} className="relative group">
                <Link
                  to={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 px-4 py-2.5 min-h-11 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )}
                >
                  <item.icon
                    className={cn(
                      'w-5 h-5 shrink-0 transition-colors',
                      isActive ? 'text-primary' : 'text-slate-500 group-hover:text-slate-700'
                    )}
                  />
                  <span>{item.name}</span>
                  {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
                </Link>
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
