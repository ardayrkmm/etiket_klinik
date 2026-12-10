<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PatientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isStaff();
    }

    public function rules(): array
    {
        $patientId = $this->route('pasien')?->id;

        return [
            'nama' => [
                'required',
                'string',
                'max:150',
                Rule::unique('pasien', 'nama')
                    ->where('no_wa', (string) $this->input('no_wa'))
                    ->ignore($patientId),
            ],
            'no_wa' => ['required', 'string', 'min:9', 'max:20', 'regex:/^[0-9+\-\s]+$/'],
            'tgl_lahir' => ['nullable', 'date', 'before_or_equal:today'],
            'alamat' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'nama.required' => 'Nama pasien wajib diisi.',
            'nama.max' => 'Nama pasien maksimal 150 karakter.',
            'nama.unique' => 'Pasien dengan nama dan nomor WhatsApp tersebut sudah terdaftar.',
            'no_wa.required' => 'Nomor WhatsApp wajib diisi.',
            'no_wa.min' => 'Nomor WhatsApp minimal 9 karakter.',
            'no_wa.max' => 'Nomor WhatsApp maksimal 20 karakter.',
            'no_wa.regex' => 'Format nomor WhatsApp tidak valid.',
            'tgl_lahir.date' => 'Tanggal lahir tidak valid.',
            'tgl_lahir.before_or_equal' => 'Tanggal lahir tidak boleh melebihi hari ini.',
            'alamat.max' => 'Alamat maksimal 500 karakter.',
        ];
    }
}
