# CLAUDE.md: E-Tiket Klinik Fisioterapi

Baca file ini sebelum mengerjakan apa pun. Jika permintaan bertentangan dengan file ini, **tanyakan dulu**, jangan langsung mengerjakan.

## 1. Konteks proyek

Aplikasi web untuk klinik fisioterapi. Staf klinik menginput jadwal sesi terapi pasien, lalu sistem menghasilkan **e-tiket** sebagai bukti reservasi. Pasien menunjukkan e-tiket saat datang, staf memvalidasinya.

- Skala: klinik kecil (1-2 admin, 1-5 terapis, puluhan pasien/bulan)
- Pengguna sistem: **staf/admin saja**. Pasien tidak login, hanya membuka link e-tiket.
- Bahasa UI: Indonesia

## 2. Tech stack (jangan diganti)

- Laravel (versi terbaru yang stabil) + PHP
- MySQL
- Blade + Tailwind CSS (Livewire/Alpine hanya jika benar-benar perlu)
- Auth: Laravel Breeze
- QR code: `simplesoftwareio/simple-qrcode`
- Kirim e-tiket: link `wa.me` (tanpa API WhatsApp berbayar)
- Export PDF: `barryvdh/laravel-dompdf` (server-side)
- Export JPG: `html2canvas` (client-side, di halaman e-tiket publik)

Jangan menambah framework, library besar, atau mengganti stack tanpa persetujuan.

## 3. Scope

### Termasuk (MVP)
1. Login admin/staf
2. CRUD pasien, terapis, layanan
3. Input jadwal + cek bentrok terapis
4. Generate e-tiket (kode booking + QR + token)
5. Halaman e-tiket publik (akses lewat link bertoken)
6. Validasi tiket (scan QR / cari kode) dan ubah status
7. Daftar/kalender jadwal
8. Export e-tiket ke **PDF** dan **JPG** (lihat bagian 5)

### TIDAK termasuk (jangan dibuat kecuali diminta)
- Pasien daftar/reservasi sendiri lewat website
- Pembayaran online / payment gateway
- Aplikasi manajemen keuangan (tahap berikutnya, terpisah)
- Rekam medis, diagnosis, catatan klinis pasien
- Aplikasi mobile, notifikasi push, integrasi WhatsApp API
- Fitur "bagus tapi tidak diminta" (dashboard analitik, multi-cabang, dll.)

## 4. Database

Tabel: `users`, `pasien`, `terapis`, `layanan`, `jadwal`, `tiket`.

| Tabel | Kolom penting |
|---|---|
| users | id, name, email, password, role (`admin`/`staf`) |
| pasien | id, nama, no_wa, tgl_lahir, alamat |
| terapis | id, nama, no_wa, aktif |
| layanan | id, nama, durasi_menit, harga |
| jadwal | id, pasien_id, terapis_id, layanan_id, dibuat_oleh, tanggal, jam_mulai, jam_selesai, status, catatan |
| tiket | id, jadwal_id (unik), kode_booking (unik), token (unik), divalidasi_oleh, waktu_checkin |

Relasi:
- pasien, terapis, layanan 1:N jadwal
- users 1:N jadwal (`dibuat_oleh`) dan 1:N tiket (`divalidasi_oleh`)
- jadwal 1:1 tiket

Aturan:
- Status jadwal: `terjadwal`, `hadir`, `selesai`, `batal`, `tidak_hadir`
- Unique index `(terapis_id, tanggal, jam_mulai)` untuk mencegah bentrok
- `kode_booking` format mudah dibaca, contoh `FSX-20261204-001`
- `token` acak panjang (`Str::random(40)`), dipakai untuk URL publik
- Semua perubahan skema lewat **migration baru**, jangan edit migration lama yang sudah dijalankan
- Jangan ubah nama tabel/kolom di atas tanpa konfirmasi

## 5. Export e-tiket (PDF dan JPG)

Tampilan e-tiket harus **satu desain** yang dipakai bersama oleh halaman web, PDF, dan JPG.

- Halaman publik: `GET /tiket/{token}` (tampil di browser)
- PDF: `GET /tiket/{token}/pdf`, dibuat server-side pakai DomPDF dari view Blade khusus cetak (`tiket/pdf.blade.php`), ukuran A5 portrait
- JPG: tombol "Unduh JPG" di halaman `/tiket/{token}`. Elemen kartu e-tiket di-render ke gambar pakai `html2canvas`, lalu diunduh sebagai `.jpg` (client-side, tanpa endpoint server)
- Nama file unduhan: `etiket-{kode_booking}.pdf` / `.jpg`
- Isi e-tiket: nama klinik, kode booking, QR code, nama pasien, layanan, terapis, tanggal, jam
- Semua endpoint export memakai **token**, bukan ID jadwal/tiket
- Batasan DomPDF: CSS terbatas (tanpa flex/grid modern). Pakai tabel atau float sederhana dan font bawaan di view PDF
- QR untuk PDF disisipkan sebagai gambar base64 (jangan link eksternal)
- Jangan pakai Browsershot/Puppeteer/headless Chrome (butuh dependensi server tambahan)
- Jangan simpan file PDF/JPG hasil export di server. Generate saat diminta, lalu langsung dikirim ke pengguna

## 6. Konvensi kode

- Nama tabel dan kolom: Indonesia, snake_case (sesuai skema di atas)
- Nama class/method/variabel: Inggris, mengikuti konvensi Laravel
- Controller tipis: validasi pakai **Form Request**, logika bisnis di **Service/Action class**
- Pakai Eloquent dan relasi, hindari raw query kecuali perlu
- Pesan validasi dan teks UI dalam Bahasa Indonesia
- Timezone `Asia/Jakarta` (`config/app.php`)
- Jangan ada logika bisnis di Blade

## 7. Keamanan dan privasi

- Data pasien (nama, no. WA) bersifat pribadi: jangan di-log, jangan masuk URL
- Halaman e-tiket publik dan hasil export (PDF/JPG) hanya menampilkan data minimum: nama, jadwal, terapis, layanan, kode booking
- Halaman admin wajib di balik middleware `auth`; validasi tiket hanya untuk staf
- Jangan hardcode kredensial. Pakai `.env`, dan jangan commit `.env`
- Wajib validasi input di server, gunakan CSRF, hindari mass assignment tanpa `$fillable`

## 8. Aturan untuk AI

1. **Tetap dalam scope** (bagian 3). Fitur di luar daftar = tanya dulu.
2. **Jangan berasumsi.** Kalau kebutuhan ambigu, ajukan satu pertanyaan singkat sebelum menulis kode.
3. **Perubahan minimal.** Ubah hanya file yang relevan. Jangan refactor, rename, atau merapikan kode di luar permintaan.
4. **Jangan mengarang** package, method, atau fitur Laravel. Jika tidak yakin, katakan tidak yakin.
5. **Jangan menghapus** data, tabel, atau file tanpa konfirmasi eksplisit. Hindari `migrate:fresh` / `db:wipe`.
6. **Jelaskan singkat** apa yang diubah dan file mana yang tersentuh.
7. Jika permintaan menyangkut data medis atau pembayaran, berhenti dan konfirmasi (di luar scope MVP).
8. Jawab dan beri komentar dalam **Bahasa Indonesia**, ringkas dan praktis.

## 9. Perintah umum

```bash
php artisan serve
php artisan migrate
php artisan make:migration nama_migration
php artisan make:model Nama -mfc
php artisan test
```
