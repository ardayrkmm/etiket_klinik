<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pasien', function (Blueprint $table) {
            $table->index('nama', 'pasien_nama_index');
            $table->index('no_wa', 'pasien_no_wa_index');
        });

        Schema::table('terapis', function (Blueprint $table) {
            $table->index('aktif', 'terapis_aktif_index');
        });

        Schema::table('tiket', function (Blueprint $table) {
            $table->index('waktu_checkin', 'tiket_waktu_checkin_index');
        });
    }

    public function down(): void
    {
        Schema::table('pasien', function (Blueprint $table) {
            $table->dropIndex('pasien_nama_index');
            $table->dropIndex('pasien_no_wa_index');
        });

        Schema::table('terapis', function (Blueprint $table) {
            $table->dropIndex('terapis_aktif_index');
        });

        Schema::table('tiket', function (Blueprint $table) {
            $table->dropIndex('tiket_waktu_checkin_index');
        });
    }
};
