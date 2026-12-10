<?php

namespace App\Http\Requests;

use App\Models\Schedule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isStaff();
    }

    public function rules(): array
    {
        $isUpdate = $this->isMethod('PUT') || $this->isMethod('PATCH');

        $rules = [
            'pasien_id' => ['required', 'integer', 'exists:pasien,id'],
            'terapis_id' => [
                'required',
                'integer',
                $isUpdate
                    ? 'exists:terapis,id'
                    : Rule::exists('terapis', 'id')->where('aktif', true),
            ],
            'layanan_id' => ['required', 'integer', 'exists:layanan,id'],
            'tanggal' => ['required', 'date'],
            'jam_mulai' => ['required', 'date_format:H:i'],
            'catatan' => ['nullable', 'string', 'max:500'],
        ];

        if ($isUpdate) {
            $rules['status'] = ['required', Rule::in(array_keys(Schedule::STATUSES))];
        }

        return $rules;
    }

    public function messages(): array
    {
        return [
            'pasien_id.required' => 'Pasien wajib dipilih.',
            'pasien_id.exists' => 'Data pasien tidak ditemukan.',
            'terapis_id.required' => 'Terapis wajib dipilih.',
            'terapis_id.exists' => 'Terapis tidak ditemukan atau sedang nonaktif.',
            'layanan_id.required' => 'Layanan wajib dipilih.',
            'layanan_id.exists' => 'Data layanan tidak ditemukan.',
            'tanggal.required' => 'Tanggal sesi wajib diisi.',
            'tanggal.date' => 'Format tanggal tidak valid.',
            'jam_mulai.required' => 'Jam mulai wajib diisi.',
            'jam_mulai.date_format' => 'Format jam mulai harus JJ:MM (contoh 09:00).',
            'status.required' => 'Status jadwal wajib dipilih.',
            'status.in' => 'Status jadwal tidak valid.',
            'catatan.max' => 'Catatan maksimal 500 karakter.',
        ];
    }
}
