<?php

namespace Tests\Feature;

use App\Models\Patient;
use App\Models\Schedule;
use App\Models\Service;
use App\Models\Therapist;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClinicWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_access_staff_routes(): void
    {
        $this->get(route('dashboard'))->assertRedirect(route('login'));
        $this->get(route('pasien.index'))->assertRedirect(route('login'));
        $this->get(route('terapis.index'))->assertRedirect(route('login'));
        $this->get(route('layanan.index'))->assertRedirect(route('login'));
        $this->get(route('jadwal.index'))->assertRedirect(route('login'));
        $this->get(route('validasi.index'))->assertRedirect(route('login'));
    }

    public function test_staff_can_crud_master_data(): void
    {
        $staff = User::factory()->create(['role' => 'staf']);
        $this->actingAs($staff);

        $this->post(route('pasien.store'), [
            'nama' => 'Bapak Ahmad',
            'no_wa' => '081234567890',
            'tgl_lahir' => '1980-01-10',
            'alamat' => 'Jl. Melati No. 1',
        ])->assertRedirect(route('pasien.index'));

        $this->assertDatabaseHas('pasien', ['nama' => 'Bapak Ahmad']);

        $this->post(route('terapis.store'), [
            'nama' => 'Ftr. Riko',
            'no_wa' => '081211112222',
            'aktif' => '1',
        ])->assertRedirect(route('terapis.index'));

        $this->assertDatabaseHas('terapis', ['nama' => 'Ftr. Riko', 'aktif' => 1]);

        $this->post(route('layanan.store'), [
            'nama' => 'Fisioterapi Lutut',
            'durasi_menit' => 45,
            'harga' => 150000,
        ])->assertRedirect(route('layanan.index'));

        $this->assertDatabaseHas('layanan', ['nama' => 'Fisioterapi Lutut', 'durasi_menit' => 45]);
    }

    public function test_schedule_creation_prevents_therapist_conflict_and_generates_ticket(): void
    {
        $staff = User::factory()->create(['role' => 'staf']);
        $patient1 = Patient::create(['nama' => 'Pasien Satu', 'no_wa' => '081200001111', 'alamat' => 'Alamat Rahasia 99']);
        $patient2 = Patient::create(['nama' => 'Pasien Dua', 'no_wa' => '081200002222']);
        $therapist = Therapist::create(['nama' => 'Ftr. Sari', 'aktif' => true]);
        $service = Service::create(['nama' => 'Terapi Punggung', 'durasi_menit' => 60, 'harga' => 180000]);

        $this->actingAs($staff);

        // Buat jadwal 09:00 - 10:00
        $response = $this->post(route('jadwal.store'), [
            'pasien_id' => $patient1->id,
            'terapis_id' => $therapist->id,
            'layanan_id' => $service->id,
            'tanggal' => '2026-12-10',
            'jam_mulai' => '09:00',
            'catatan' => 'Catatan Internal Rahasia',
        ]);

        $schedule = Schedule::firstOrFail();
        $response->assertRedirect(route('jadwal.show', $schedule));

        $this->assertSame('09:00:00', $schedule->jam_mulai);
        $this->assertSame('10:00:00', $schedule->jam_selesai);
        $this->assertNotNull($schedule->ticket);
        $this->assertSame('FSX-20261210-001', $schedule->ticket->kode_booking);
        $this->assertSame(40, strlen($schedule->ticket->token));

        // Bentrok di 09:30 untuk terapis yang sama
        $conflictResponse = $this->post(route('jadwal.store'), [
            'pasien_id' => $patient2->id,
            'terapis_id' => $therapist->id,
            'layanan_id' => $service->id,
            'tanggal' => '2026-12-10',
            'jam_mulai' => '09:30',
        ]);

        $conflictResponse->assertSessionHasErrors('jam_mulai');
        $this->assertSame(1, Schedule::count());

        // Slot setelahnya 10:00 tidak bentrok
        $this->post(route('jadwal.store'), [
            'pasien_id' => $patient2->id,
            'terapis_id' => $therapist->id,
            'layanan_id' => $service->id,
            'tanggal' => '2026-12-10',
            'jam_mulai' => '10:00',
        ])->assertRedirect();

        $this->assertSame(2, Schedule::count());
        $this->assertDatabaseHas('tiket', ['kode_booking' => 'FSX-20261210-002']);
    }

    public function test_public_ticket_and_pdf_export_work_and_hide_private_data(): void
    {
        $staff = User::factory()->create(['role' => 'admin']);
        $patient = Patient::create([
            'nama' => 'Ibu Ratna',
            'no_wa' => '081299998888',
            'alamat' => 'Jl. Rahasia No. 77',
        ]);
        $therapist = Therapist::create(['nama' => 'Ftr. Dimas', 'aktif' => true]);
        $service = Service::create(['nama' => 'Terapi Bahu', 'durasi_menit' => 45, 'harga' => 175000]);

        $this->actingAs($staff)->post(route('jadwal.store'), [
            'pasien_id' => $patient->id,
            'terapis_id' => $therapist->id,
            'layanan_id' => $service->id,
            'tanggal' => '2026-12-11',
            'jam_mulai' => '13:00',
            'catatan' => 'Catatan Internal Khusus Staf',
        ]);

        $schedule = Schedule::with('ticket')->firstOrFail();
        $ticket = $schedule->ticket;

        // Logout untuk menguji akses publik tanpa login
        $this->post(route('logout'));

        $publicResponse = $this->get(route('tiket.show', $ticket->token));
        $publicResponse->assertOk();
        $publicResponse->assertSee('Ibu Ratna');
        $publicResponse->assertSee('Terapi Bahu');
        $publicResponse->assertSee('Ftr. Dimas');
        $publicResponse->assertSee($ticket->kode_booking);
        $publicResponse->assertSee('Unduh PDF');
        $publicResponse->assertSee('Unduh JPG');
        // Data sensitif / internal tidak boleh muncul di e-tiket publik
        $publicResponse->assertDontSee('081299998888');
        $publicResponse->assertDontSee('Jl. Rahasia No. 77');
        $publicResponse->assertDontSee('Catatan Internal Khusus Staf');
        $publicResponse->assertDontSee('175.000');

        $pdfResponse = $this->get(route('tiket.pdf', $ticket->token));
        $pdfResponse->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $pdfResponse->headers->get('Content-Type'));
        $this->assertStringContainsString(
            "etiket-{$ticket->kode_booking}.pdf",
            (string) $pdfResponse->headers->get('Content-Disposition')
        );
    }

    public function test_staff_can_validate_and_checkin_ticket_once(): void
    {
        $staff = User::factory()->create(['role' => 'staf']);
        $patient = Patient::create(['nama' => 'Pak Hendra', 'no_wa' => '081377776666']);
        $therapist = Therapist::create(['nama' => 'Ftr. Maya', 'aktif' => true]);
        $service = Service::create(['nama' => 'Fisioterapi Leher', 'durasi_menit' => 30, 'harga' => 120000]);

        $this->actingAs($staff)->post(route('jadwal.store'), [
            'pasien_id' => $patient->id,
            'terapis_id' => $therapist->id,
            'layanan_id' => $service->id,
            'tanggal' => '2026-12-12',
            'jam_mulai' => '10:30',
        ]);

        $ticket = Schedule::with('ticket')->firstOrFail()->ticket;

        // Cari lewat URL penuh hasil scan QR
        $this->get(route('validasi.index', ['kode' => route('tiket.show', $ticket->token)]))
            ->assertOk()
            ->assertSee($ticket->kode_booking)
            ->assertSee('Konfirmasi Hadir / Check-In');

        // Check-in pertama berhasil
        $this->post(route('validasi.checkin', $ticket))
            ->assertRedirect(route('validasi.index', ['kode' => $ticket->kode_booking]));

        $ticket->refresh();
        $this->assertNotNull($ticket->waktu_checkin);
        $this->assertSame($staff->id, $ticket->divalidasi_oleh);
        $this->assertSame(Schedule::STATUS_HADIR, $ticket->schedule->status);

        // Check-in kedua ditolak
        $this->post(route('validasi.checkin', $ticket))
            ->assertSessionHasErrors('kode');
    }

    public function test_duplicate_master_submission_does_not_create_duplicate_records(): void
    {
        $staff = User::factory()->create(['role' => 'staf']);
        $this->actingAs($staff);

        // Submit pasien ganda
        $patientPayload = ['nama' => 'Pasien Unik', 'no_wa' => '081233334444'];
        $this->post(route('pasien.store'), $patientPayload)->assertRedirect(route('pasien.index'));
        $this->post(route('pasien.store'), $patientPayload)->assertSessionHasErrors('nama');
        $this->assertSame(1, Patient::where('nama', 'Pasien Unik')->count());

        // Submit layanan ganda
        $servicePayload = ['nama' => 'Layanan Unik', 'durasi_menit' => 45, 'harga' => 150000];
        $this->post(route('layanan.store'), $servicePayload)->assertRedirect(route('layanan.index'));
        $this->post(route('layanan.store'), $servicePayload)->assertSessionHasErrors('nama');
        $this->assertSame(1, Service::where('nama', 'Layanan Unik')->count());

        // Submit terapis ganda cepat (deduplikasi 5 detik)
        $therapistPayload = ['nama' => 'Ftr. Ganda', 'no_wa' => '081255556666', 'aktif' => '1'];
        $this->post(route('terapis.store'), $therapistPayload)->assertRedirect(route('terapis.index'));
        $this->post(route('terapis.store'), $therapistPayload)->assertRedirect(route('terapis.index'));
        $this->assertSame(1, Therapist::where('nama', 'Ftr. Ganda')->count());
    }

    public function test_public_ticket_and_pdf_endpoints_are_rate_limited(): void
    {
        $staff = User::factory()->create(['role' => 'staf']);
        $patient = Patient::create(['nama' => 'Pasien Limit', 'no_wa' => '081211110000']);
        $therapist = Therapist::create(['nama' => 'Ftr. Limit', 'aktif' => true]);
        $service = Service::create(['nama' => 'Terapi Limit', 'durasi_menit' => 30, 'harga' => 100000]);

        $this->actingAs($staff)->post(route('jadwal.store'), [
            'pasien_id' => $patient->id,
            'terapis_id' => $therapist->id,
            'layanan_id' => $service->id,
            'tanggal' => '2026-12-15',
            'jam_mulai' => '08:00',
        ]);

        $ticket = Schedule::with('ticket')->firstOrFail()->ticket;
        $this->post(route('logout'));

        // Uji throttle PDF (batas 10/menit)
        for ($i = 0; $i < 10; $i++) {
            $this->get(route('tiket.pdf', $ticket->token))->assertOk();
        }
        $this->get(route('tiket.pdf', $ticket->token))->assertStatus(429);

        // Uji throttle halaman publik (batas 30/menit)
        for ($i = 0; $i < 30; $i++) {
            $this->get(route('tiket.show', $ticket->token))->assertOk();
        }
        $this->get(route('tiket.show', $ticket->token))->assertStatus(429);
    }

    public function test_login_post_is_rate_limited_per_ip(): void
    {
        for ($i = 0; $i < 20; $i++) {
            $this->post('/login', [
                'email' => "user{$i}@example.com",
                'password' => 'wrong-password',
            ])->assertStatus(302);
        }

        $this->post('/login', [
            'email' => 'user21@example.com',
            'password' => 'wrong-password',
        ])->assertStatus(429);
    }

    public function test_schedule_index_avoids_n_plus_one_and_validates_query_filters(): void
    {
        $staff = User::factory()->create(['role' => 'staf']);
        $therapist = Therapist::create(['nama' => 'Ftr. Query', 'aktif' => true]);
        $service = Service::create(['nama' => 'Terapi Query', 'durasi_menit' => 30, 'harga' => 100000]);

        $this->actingAs($staff);

        for ($i = 1; $i <= 5; $i++) {
            $patient = Patient::create(['nama' => "Pasien {$i}", 'no_wa' => "08120000000{$i}"]);
            $hour = str_pad((string) (8 + $i), 2, '0', STR_PAD_LEFT);
            $this->post(route('jadwal.store'), [
                'pasien_id' => $patient->id,
                'terapis_id' => $therapist->id,
                'layanan_id' => $service->id,
                'tanggal' => '2026-12-20',
                'jam_mulai' => "{$hour}:00",
            ])->assertRedirect();
        }

        \Illuminate\Support\Facades\DB::flushQueryLog();
        \Illuminate\Support\Facades\DB::enableQueryLog();

        $this->get(route('jadwal.index', ['tanggal' => '2026-12-20']))->assertOk();
        $queryCount = count(\Illuminate\Support\Facades\DB::getQueryLog());
        \Illuminate\Support\Facades\DB::disableQueryLog();

        // Dengan 5 jadwal, jumlah query tetap konstan (tanpa N+1 per tiket)
        $this->assertLessThanOrEqual(10, $queryCount);

        // Parameter tanggal/status/terapis tidak valid tetap aman (tidak 500)
        $this->get(route('jadwal.index', [
            'view' => 'calendar',
            'tanggal' => 'bukan-tanggal',
            'terapis_id' => 'abc',
            'status' => 'invalid-status',
        ]))->assertOk();

        // Wildcard LIKE di-escape sehingga "%" tidak mengembalikan semua pasien
        $this->get(route('pasien.index', ['q' => '%']))
            ->assertOk()
            ->assertDontSee('Pasien 1');
    }

    public function test_dashboard_paginates_today_schedules_and_search_indexes_exist(): void
    {
        $staff = User::factory()->create(['role' => 'staf']);
        $therapist = Therapist::create(['nama' => 'Ftr. Dash', 'aktif' => true]);
        $service = Service::create(['nama' => 'Terapi Dash', 'durasi_menit' => 20, 'harga' => 90000]);

        $this->actingAs($staff);

        $today = now()->toDateString();
        for ($i = 0; $i < 17; $i++) {
            $patient = Patient::create(['nama' => "Pasien Dash {$i}", 'no_wa' => '08128888'.str_pad((string) $i, 4, '0', STR_PAD_LEFT)]);
            $hour = 7 + intdiv($i * 20, 60);
            $minute = ($i * 20) % 60;
            $jamMulai = str_pad((string) $hour, 2, '0', STR_PAD_LEFT).':'.str_pad((string) $minute, 2, '0', STR_PAD_LEFT);

            $this->post(route('jadwal.store'), [
                'pasien_id' => $patient->id,
                'terapis_id' => $therapist->id,
                'layanan_id' => $service->id,
                'tanggal' => $today,
                'jam_mulai' => $jamMulai,
            ])->assertRedirect();
        }

        $response = $this->get(route('dashboard'));
        $response->assertOk();
        $todaySchedules = $response->viewData('todaySchedules');
        $stats = $response->viewData('stats');

        $this->assertInstanceOf(\Illuminate\Contracts\Pagination\LengthAwarePaginator::class, $todaySchedules);
        $this->assertSame(15, $todaySchedules->count());
        $this->assertSame(17, $stats['total_hari_ini']);

        $pasienIndexes = collect(\Illuminate\Support\Facades\DB::select('SHOW INDEX FROM pasien'))->pluck('Key_name');
        $terapisIndexes = collect(\Illuminate\Support\Facades\DB::select('SHOW INDEX FROM terapis'))->pluck('Key_name');
        $tiketIndexes = collect(\Illuminate\Support\Facades\DB::select('SHOW INDEX FROM tiket'))->pluck('Key_name');

        $this->assertTrue($pasienIndexes->contains('pasien_nama_index'));
        $this->assertTrue($pasienIndexes->contains('pasien_no_wa_index'));
        $this->assertTrue($terapisIndexes->contains('terapis_aktif_index'));
        $this->assertTrue($tiketIndexes->contains('tiket_waktu_checkin_index'));
    }
}
