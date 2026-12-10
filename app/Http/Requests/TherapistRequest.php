<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TherapistRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isStaff();
    }

    public function rules(): array
    {
        return [
            'nama' => ['required', 'string', 'max:150'],
            'no_wa' => ['nullable', 'string', 'min:9', 'max:20', 'regex:/^[0-9+\-\s]+$/'],
            'aktif' => ['nullable', 'boolean'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'aktif' => $this->boolean('aktif'),
        ]);
    }

    public function messages(): array
    {
        return [
            'nama.required' => 'Nama terapis wajib diisi.',
            'nama.max' => 'Nama terapis maksimal 150 karakter.',
            'no_wa.min' => 'Nomor WhatsApp minimal 9 karakter.',
            'no_wa.max' => 'Nomor WhatsApp maksimal 20 karakter.',
            'no_wa.regex' => 'Format nomor WhatsApp tidak valid.',
        ];
    }
}
