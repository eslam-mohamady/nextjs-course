<?php

namespace Database\Factories;

class ArabicText
{
    private const WORDS = ['الحياة', 'الكتابة', 'القهوة', 'السفر', 'الطريق', 'الذاكرة', 'المدينة', 'البحر', 'الصباح', 'الحكاية',
        'الصديق', 'الأمل', 'الكتاب', 'الليل', 'النافذة', 'الشارع', 'القلب', 'الوقت', 'الحلم', 'البيت', 'الفكرة', 'التجربة', 'الصبر', 'البداية'];

    public static function words(int $n): string
    {
        $out = [];
        for ($i = 0; $i < $n; $i++) {
            $out[] = self::WORDS[array_rand(self::WORDS)];
        }
        return implode(' ', $out);
    }

    public static function title(): string
    {
        return self::words(random_int(3, 6)) . ' ' . random_int(1, 999);
    }

    /** مستند بشكل Tiptap/ProseMirror: فقرات من نص */
    public static function doc(int $paragraphs = 4): array
    {
        $content = [];
        for ($i = 0; $i < $paragraphs; $i++) {
            $content[] = ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => self::words(random_int(40, 90)) . '.']]];
        }
        return ['type' => 'doc', 'content' => $content];
    }
}
