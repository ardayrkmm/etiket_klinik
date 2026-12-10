<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TicketLookupRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isStaff();
    }

    public function rules(): array
    {
        return [
            'kode' => ['required', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'kode.required' => 'Masukkan kode booking atau pindai QR e-tiket terlebih dahulu.',
        ];
    }
}
