<?php

namespace App\Http\Controllers;

use App\Http\Requests\ServiceRequest;
use App\Models\Service;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\View\View;

class ServiceController extends Controller
{
    public function index(): View
    {
        $services = Service::orderBy('nama')->paginate(15);

        return view('layanan.index', compact('services'));
    }

    public function create(): View
    {
        return view('layanan.create');
    }

    public function store(ServiceRequest $request): RedirectResponse
    {
        try {
            Service::create($request->validated());
        } catch (QueryException $e) {
            if ((string) $e->getCode() === '23000') {
                return back()->withInput()->withErrors([
                    'nama' => 'Nama layanan tersebut sudah terdaftar.',
                ]);
            }

            throw $e;
        }

        return redirect()
            ->route('layanan.index')
            ->with('success', 'Data layanan berhasil ditambahkan.');
    }

    public function edit(Service $layanan): View
    {
        return view('layanan.edit', ['service' => $layanan]);
    }

    public function update(ServiceRequest $request, Service $layanan): RedirectResponse
    {
        $layanan->update($request->validated());

        return redirect()
            ->route('layanan.index')
            ->with('success', 'Data layanan berhasil diperbarui.');
    }

    public function destroy(Service $layanan): RedirectResponse
    {
        if ($layanan->schedules()->exists()) {
            return back()->with('error', 'Layanan tidak dapat dihapus karena sudah digunakan pada jadwal.');
        }

        $layanan->delete();

        return redirect()
            ->route('layanan.index')
            ->with('success', 'Data layanan berhasil dihapus.');
    }
}
