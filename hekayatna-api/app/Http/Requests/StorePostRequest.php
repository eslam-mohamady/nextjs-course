<?php

namespace App\Http\Requests;

use App\Rules\SafeTiptapDoc;
use Illuminate\Foundation\Http\FormRequest;

class StorePostRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        // تنضيف الـ tags: trim وlowercase وشيل الرموز، وبلا تكرار
        $tags = collect($this->input('tags', []))
            ->filter(fn ($t) => is_string($t))
            ->map(fn ($t) => mb_strtolower(trim(preg_replace('/[^\p{L}\p{N}\s-]/u', '', $t))))
            ->filter()->unique()->values()->all();
        $this->merge(['tags' => $tags]);
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'min:3', 'max:150'],
            'excerpt' => ['nullable', 'string', 'max:300'],
            'content' => ['required', 'array', new SafeTiptapDoc],
            'cover_path' => ['nullable', 'url', 'max:500'],
            'status' => ['required', 'in:draft,published,scheduled'],
            'is_premium' => ['boolean'],
            'publish_at' => ['required_if:status,scheduled', 'nullable', 'date', 'after:now'],
            'tags' => ['array', 'max:5'],
            'tags.*' => ['string', 'min:2', 'max:30'],
        ];
    }
}
