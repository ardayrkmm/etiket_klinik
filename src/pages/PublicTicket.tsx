import { useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, FileDown, ImageDown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { TicketCard } from "@/components/TicketCard";
import { etiketService } from "@/services/etiketService";

export default function PublicTicket() {
  const { token } = useParams<{ token: string }>();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [isExportingJpg, setIsExportingJpg] = useState(false);

  const {
    data: ticket,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["public-ticket", token],
    queryFn: () => etiketService.getPublicTicket(token!),
    enabled: Boolean(token),
    retry: false,
  });

  // const handleDownloadJpg = async () => {
  //   if (!cardRef.current || !ticket) return;
  //   setIsExportingJpg(true);
  //   try {
  //     const { default: html2canvas } = await import('html2canvas');
  //     const canvas = await html2canvas(cardRef.current, {
  //       scale: 2,
  //       backgroundColor: '#ffffff',
  //       useCORS: true,
  //     });
  //     const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
  //     const link = document.createElement('a');
  //     link.href = dataUrl;
  //     link.download = `etiket-${ticket.booking_code}.jpg`;
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);
  //     toast.success('E-tiket JPG berhasil diunduh');
  //   } catch {
  //     toast.error('Gagal mengunduh gambar JPG. Silakan coba unduh versi PDF.');
  //   } finally {
  //     setIsExportingJpg(false);
  //   }
  // };

  const handleDownloadJpg = async () => {
    if (!cardRef.current || !ticket) return;
    setIsExportingJpg(true);
    try {
      const { toJpeg } = await import("html-to-image");
      const dataUrl = await toJpeg(cardRef.current, {
        quality: 0.95,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });

      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `etiket-${ticket.booking_code}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("E-tiket JPG berhasil diunduh");
    } catch {
      toast.error("Gagal mengunduh gambar JPG. Silakan coba unduh versi PDF.");
    } finally {
      setIsExportingJpg(false);
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background py-8 px-4 flex items-center justify-center">
        <div className="w-full max-w-[440px] rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse">
          <div className="h-20 bg-primary/20" />
          <div className="p-6 space-y-4">
            <div className="h-6 w-40 bg-slate-100 rounded mx-auto" />
            <div className="h-40 w-40 bg-slate-100 rounded-xl mx-auto" />
            <div className="space-y-2.5 pt-2">
              <div className="h-4 bg-slate-100 rounded" />
              <div className="h-4 bg-slate-100 rounded" />
              <div className="h-4 bg-slate-100 rounded" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (isError || !ticket) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-2">
          <h1 className="text-lg font-bold text-slate-900">
            E-Tiket Tidak Ditemukan
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Tautan e-tiket tidak valid atau jadwal sudah tidak berlaku. Silakan
            hubungi staf klinik untuk mendapatkan tautan terbaru.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-[460px] mx-auto space-y-4">
        {ticket.checked_in_at && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-medium text-emerald-900 tabular-nums"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Check-in terverifikasi pada{" "}
              {new Date(ticket.checked_in_at).toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              })}{" "}
              WIB
            </span>
          </div>
        )}

        <div ref={cardRef} className="p-1 bg-transparent">
          <TicketCard
            clinicName={ticket.clinic_name}
            bookingCode={ticket.booking_code}
            qrValue={window.location.href}
            patientName={ticket.patient_name}
            serviceName={ticket.service_name}
            physiotherapistName={ticket.physiotherapist_name}
            dateFormatted={ticket.appointment_date_formatted}
            timeRange={ticket.appointment_time_range}
            status={ticket.status}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" size="lg" asChild className="bg-white">
            <a href={ticket.pdf_url} target="_blank" rel="noopener noreferrer">
              <FileDown className="w-4 h-4" />
              Unduh PDF
            </a>
          </Button>

          <Button
            size="lg"
            onClick={handleDownloadJpg}
            disabled={isExportingJpg}
          >
            <ImageDown className="w-4 h-4" />
            {isExportingJpg ? "Memproses..." : "Unduh JPG"}
          </Button>
        </div>
      </div>
    </main>
  );
}
