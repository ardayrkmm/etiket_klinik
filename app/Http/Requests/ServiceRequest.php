<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isStaff();
    }

    public function rules(): array
    {
        $serviceId = $this->route('layanan')?->id;

        return [
            'nama' => [
                'required',
                'string',
                'max:150',
                Rule::unique('layanan', 'nama')->ignore($serviceId),
            ],
            'durasi_menit' => ['required', 'integer', 'min:10', 'max:480'],
            'harga' => ['required', 'integer', 'min:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'nama.required' => 'Nama layanan wajib diisi.',
            'nama.max' => 'Nama layanan maksimal 150 karakter.',
            'nama.unique' => 'Nama layanan tersebut sudah terdaftar.',
            'durasi_menit.required' => 'Durasi sesi wajib diisi.',
            'durasi_menit.integer' => 'Durasi harus berupa angka bulat (menit).',
            'durasi_menit.min' => 'Durasi minimal 10 menit.',
            'durasi_menit.max' => 'Durasi maksimal 480 menit.',
            'harga.required' => 'Harga layanan wajib diisi.',
            'harga.integer' => 'Harga harus berupa angka bulat.',
            'harga.min' => 'Harga tidak boleh negatif.',
        ];
    }
}
