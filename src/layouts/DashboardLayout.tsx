import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';
import { etiketService } from '@/services/etiketService';
import { useAuthStore } from '@/store/useAuthStore';
import { getTodayDateString } from '@/utils/dateFormat';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  // Pre-warm cache master data secara bertahap (sequential) agar tidak membebani server lokal
  useEffect(() => {
    if (!isAuthenticated || (typeof navigator !== 'undefined' && !navigator.onLine)) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const tasks = [
        () => etiketService.getPatients(),
        () => etiketService.getGenders(),
        () => etiketService.getPatientCategories(),
        () => etiketService.getPhysiotherapists(),
        () => etiketService.getServices(),
        () => etiketService.getClinicSchedules(),
        () => etiketService.getAvailableSlots(getTodayDateString()),
      ];
      for (const task of tasks) {
        if (cancelled || (typeof navigator !== 'undefined' && !navigator.onLine)) break;
        try {
          await task();
        } catch {
          // Abaikan error pre-warm
        }
      }
    }, 2500);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isAuthenticated]);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50 p-4 md:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
