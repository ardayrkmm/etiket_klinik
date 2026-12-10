<?php

namespace Database\Seeders;

use App\Models\Patient;
use App\Models\Service;
use App\Models\Therapist;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed data awal untuk kebutuhan operasional klinik.
     */
    public function run(): void
    {
        if (app()->isProduction() && empty(env('SEED_DEFAULT_PASSWORD'))) {
            $this->command?->warn('DatabaseSeeder dilewati di production tanpa SEED_DEFAULT_PASSWORD.');

            return;
        }

        $defaultPassword = (string) env('SEED_DEFAULT_PASSWORD', 'password123');

        User::updateOrCreate(
            ['email' => 'admin@klinik.local'],
            [
                'name' => 'Admin Klinik',
                'password' => Hash::make($defaultPassword),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'staf@klinik.local'],
            [
                'name' => 'Staf Resepsionis',
                'password' => Hash::make($defaultPassword),
                'role' => 'staf',
                'email_verified_at' => now(),
            ]
        );

        $therapists = [
            ['nama' => 'Ftr. Andi Pratama', 'no_wa' => '081234567001', 'aktif' => true],
            ['nama' => 'Ftr. Sinta Dewi', 'no_wa' => '081234567002', 'aktif' => true],
            ['nama' => 'Ftr. Budi Santoso', 'no_wa' => '081234567003', 'aktif' => true],
        ];
        foreach ($therapists as $item) {
            Therapist::firstOrCreate(['nama' => $item['nama']], $item);
        }

        $services = [
            ['nama' => 'Fisioterapi Manual', 'durasi_menit' => 45, 'harga' => 150000],
            ['nama' => 'Terapi Cedera Olahraga', 'durasi_menit' => 60, 'harga' => 200000],
            ['nama' => 'Elektroterapi & Ultrasound', 'durasi_menit' => 30, 'harga' => 120000],
        ];
        foreach ($services as $item) {
            Service::firstOrCreate(['nama' => $item['nama']], $item);
        }

        $patients = [
            ['nama' => 'Rina Kusuma', 'no_wa' => '081298765432', 'tgl_lahir' => '1990-05-14', 'alamat' => 'Jl. Merdeka No. 12'],
            ['nama' => 'Dedi Kurniawan', 'no_wa' => '081345678901', 'tgl_lahir' => '1985-11-02', 'alamat' => 'Jl. Sudirman No. 45'],
        ];
        foreach ($patients as $item) {
            Patient::firstOrCreate(['nama' => $item['nama'], 'no_wa' => $item['no_wa']], $item);
        }
    }
}
