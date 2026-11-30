<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/** بنقبل بس العقد والـ marks اللي المحرر بيطلّعها. أي حاجة تانية (زي script) بتترفض. */
class SafeTiptapDoc implements ValidationRule
{
    private const NODES = ['doc', 'paragraph', 'text', 'heading', 'bulletList', 'orderedList', 'listItem',
        'blockquote', 'codeBlock', 'image', 'hardBreak', 'horizontalRule'];
    private const MARKS = ['bold', 'italic', 'strike', 'code', 'link'];
    private const MAX_BYTES = 200_000;

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_array($value) || strlen(json_encode($value)) > self::MAX_BYTES) {
            $fail('المحتوى كبير أو غير صالح.');
            return;
        }
        if (($value['type'] ?? null) !== 'doc' || ! $this->nodeOk($value, 0)) {
            $fail('المحتوى فيه عناصر غير مسموحة.');
        }
    }

    private function nodeOk(array $node, int $depth): bool
    {
        if ($depth > 12 || ! in_array($node['type'] ?? null, self::NODES, true)) return false;

        foreach ($node['marks'] ?? [] as $mark) {
            if (! in_array($mark['type'] ?? null, self::MARKS, true)) return false;
            if (($mark['type'] === 'link') && ! preg_match('#^https?://#i', $mark['attrs']['href'] ?? '')) return false;
        }
        if ($node['type'] === 'image' && ! preg_match('#^https?://#i', $node['attrs']['src'] ?? '')) return false;

        foreach ($node['content'] ?? [] as $child) {
            if (! is_array($child) || ! $this->nodeOk($child, $depth + 1)) return false;
        }
        return true;
    }
}
