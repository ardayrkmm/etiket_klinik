<?php

namespace App\Http\Controllers;

use App\Http\Requests\TherapistRequest;
use App\Models\Therapist;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\View\View;

class TherapistController extends Controller
{
    public function index(Request $request): View
    {
        $statusFilter = $request->query('aktif');

        $therapists = Therapist::query()
            ->when($statusFilter === '1', fn ($q) => $q->where('aktif', true))
            ->when($statusFilter === '0', fn ($q) => $q->where('aktif', false))
            ->orderByDesc('aktif')
            ->orderBy('nama')
            ->paginate(15)
            ->withQueryString();

        return view('terapis.index', compact('therapists', 'statusFilter'));
    }

    public function create(): View
    {
        return view('terapis.create');
    }

    public function store(TherapistRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $dedupKey = 'therapist:store:'.$request->user()->id.':'.md5($data['nama'].'|'.($data['no_wa'] ?? ''));

        if (! Cache::add($dedupKey, true, 5)) {
            return redirect()
                ->route('terapis.index')
                ->with('success', 'Data terapis berhasil ditambahkan.');
        }

        Therapist::create($data);

        return redirect()
            ->route('terapis.index')
            ->with('success', 'Data terapis berhasil ditambahkan.');
    }

    public function edit(Therapist $terapi): View
    {
        return view('terapis.edit', ['therapist' => $terapi]);
    }

    public function update(TherapistRequest $request, Therapist $terapi): RedirectResponse
    {
        $terapi->update($request->validated());

        return redirect()
            ->route('terapis.index')
            ->with('success', 'Data terapis berhasil diperbarui.');
    }

    public function destroy(Therapist $terapi): RedirectResponse
    {
        if ($terapi->schedules()->exists()) {
            return back()->with('error', 'Terapis tidak dapat dihapus karena sudah memiliki riwayat jadwal. Nonaktifkan saja jika sudah tidak bertugas.');
        }

        $terapi->delete();

        return redirect()
            ->route('terapis.index')
            ->with('success', 'Data terapis berhasil dihapus.');
    }
}
