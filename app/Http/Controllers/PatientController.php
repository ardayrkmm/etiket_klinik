<?php

namespace App\Http\Controllers;

use App\Http\Requests\PatientRequest;
use App\Models\Patient;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class PatientController extends Controller
{
    public function index(Request $request): View
    {
        $search = mb_substr(trim((string) $request->query('q', '')), 0, 100);
        $escapedSearch = addcslashes($search, '%_\\');

        $patients = Patient::query()
            ->when($search !== '', function ($query) use ($escapedSearch) {
                $query->where(function ($sub) use ($escapedSearch) {
                    $sub->where('nama', 'like', "%{$escapedSearch}%")
                        ->orWhere('no_wa', 'like', "%{$escapedSearch}%");
                });
            })
            ->orderBy('nama')
            ->paginate(15)
            ->withQueryString();

        return view('pasien.index', compact('patients', 'search'));
    }

    public function create(): View
    {
        return view('pasien.create');
    }

    public function store(PatientRequest $request): RedirectResponse
    {
        try {
            Patient::create($request->validated());
        } catch (QueryException $e) {
            if ((string) $e->getCode() === '23000') {
                return back()->withInput()->withErrors([
                    'nama' => 'Pasien dengan nama dan nomor WhatsApp tersebut sudah terdaftar.',
                ]);
            }

            throw $e;
        }

        return redirect()
            ->route('pasien.index')
            ->with('success', 'Data pasien berhasil ditambahkan.');
    }

    public function edit(Patient $pasien): View
    {
        return view('pasien.edit', ['patient' => $pasien]);
    }

    public function update(PatientRequest $request, Patient $pasien): RedirectResponse
    {
        $pasien->update($request->validated());

        return redirect()
            ->route('pasien.index')
            ->with('success', 'Data pasien berhasil diperbarui.');
    }

    public function destroy(Patient $pasien): RedirectResponse
    {
        if ($pasien->schedules()->exists()) {
            return back()->with('error', 'Pasien tidak dapat dihapus karena sudah memiliki riwayat jadwal.');
        }

        $pasien->delete();

        return redirect()
            ->route('pasien.index')
            ->with('success', 'Data pasien berhasil dihapus.');
    }
}
