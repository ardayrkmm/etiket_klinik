import { useState, useRef, useEffect } from 'react';
import { LogOut, Menu, User } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { SyncConflictIndicator } from '@/components/SyncConflictIndicator';
import apiClient from '@/api/axios';

interface TopbarProps {
  setSidebarOpen: (open: boolean) => void;
}

const PAGE_TITLES: Record<string, string> = {
  dashboard: 'Beranda Operasional',
  jadwal: 'Jadwal & E-Tiket',
  validasi: 'Validasi Check-in',
};

export default function Topbar({ setSidebarOpen }: TopbarProps) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setIsProfileOpen(false);
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Abaikan jika token sudah expired
    } finally {
      logout();
      navigate('/login');
    }
  };

  const firstSegment = location.pathname.split('/').filter(Boolean)[0] || 'dashboard';
  const title = PAGE_TITLES[firstSegment] || 'E-Tiket Klinik';

  return (
    <header className="h-16 lg:h-20 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 flex items-center justify-between px-4 sm:px-8 z-10 sticky top-0">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Buka menu navigasi"
          className="lg:hidden min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900">{title}</h1>
      </div>

      <div className="flex items-center gap-3 ml-auto">
        <SyncConflictIndicator />
        <div className="hidden sm:flex flex-col text-right">
          <span className="text-sm font-semibold text-slate-800">{user?.name || 'Staf Klinik'}</span>
          <span className="text-xs font-medium text-slate-600 capitalize">{user?.role || 'staff'}</span>
        </div>

        <div className="relative" ref={profileRef}>
          <button
            type="button"
            aria-label="Menu akun"
            aria-expanded={isProfileOpen}
            onClick={() => setIsProfileOpen((prev) => !prev)}
            className="flex items-center justify-center w-11 h-11 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <User className="w-5 h-5" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg py-2 border border-slate-200 z-50">
              <div className="px-4 py-3 border-b border-slate-100 sm:hidden">
                <p className="text-sm font-semibold text-slate-900">{user?.name || 'Staf Klinik'}</p>
                <p className="text-xs font-medium text-slate-600 capitalize mt-0.5">{user?.role || 'staff'}</p>
              </div>
              <div className="px-2 py-1">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center px-3 py-2.5 min-h-10 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <LogOut className="w-4 h-4 mr-3" />
                  Keluar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
