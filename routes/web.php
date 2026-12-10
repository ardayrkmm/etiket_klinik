<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PublicTicketController;
use App\Http\Controllers\ScheduleController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\TherapistController;
use App\Http\Controllers\TicketValidationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

Route::get('/', function () {
    return auth()->check()
        ? redirect()->route('dashboard')
        : redirect()->route('login');
});

// Halaman e-tiket publik (akses lewat token acak, tanpa login)
Route::get('/tiket/{tiket}', [PublicTicketController::class, 'show'])
    ->middleware('throttle:30,1,tiket_show')
    ->name('tiket.show');
Route::get('/tiket/{tiket}/pdf', [PublicTicketController::class, 'pdf'])
    ->middleware('throttle:10,1,tiket_pdf')
    ->name('tiket.pdf');

// Area Staf & Admin Klinik
Route::middleware(['auth', 'staff'])->group(function () {
    Route::get('/dashboard', DashboardController::class)->name('dashboard');

    Route::resource('pasien', PatientController::class)->except(['show']);
    Route::resource('terapis', TherapistController::class)->except(['show']);
    Route::resource('layanan', ServiceController::class)->except(['show']);

    Route::resource('jadwal', ScheduleController::class)->except(['destroy']);
    Route::patch('/jadwal/{jadwal}/status', [ScheduleController::class, 'updateStatus'])->name('jadwal.status');

    Route::get('/validasi', [TicketValidationController::class, 'index'])->name('validasi.index');
    Route::post('/validasi/cek', [TicketValidationController::class, 'lookup'])->name('validasi.lookup');
    Route::post('/validasi/{tiket}/checkin', [TicketValidationController::class, 'checkIn'])->name('validasi.checkin');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
