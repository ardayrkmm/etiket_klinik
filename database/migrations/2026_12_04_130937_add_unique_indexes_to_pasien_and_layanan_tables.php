<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pasien', function (Blueprint $table) {
            $table->unique(['nama', 'no_wa'], 'pasien_nama_no_wa_unique');
        });

        Schema::table('layanan', function (Blueprint $table) {
            $table->unique('nama', 'layanan_nama_unique');
        });
    }

    public function down(): void
    {
        Schema::table('pasien', function (Blueprint $table) {
            $table->dropUnique('pasien_nama_no_wa_unique');
        });

        Schema::table('layanan', function (Blueprint $table) {
            $table->dropUnique('layanan_nama_unique');
        });
    }
};
