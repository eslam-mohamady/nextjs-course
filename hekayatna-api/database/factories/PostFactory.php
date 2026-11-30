<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class PostFactory extends Factory
{
    public function definition(): array
    {
        $doc = ArabicText::doc(random_int(3, 8));
        $words = str_word_count(json_encode($doc, JSON_UNESCAPED_UNICODE)) + count($doc['content']) * 60;

        return [
            'user_id' => User::factory(),
            'title' => ArabicText::title(),
            'excerpt' => ArabicText::words(20),
            'content_json' => $doc,
            'cover_path' => 'http://localhost:8000/covers/c' . random_int(1, 6) . '.png',
            'status' => 'published',
            'is_premium' => fake()->boolean(20),
            'published_at' => fake()->dateTimeBetween('-60 days', '-1 minute'),
            'reading_minutes' => max(1, (int) round($words / 200)),
        ];
    }

    public function draft(): static
    {
        return $this->state(['status' => 'draft', 'published_at' => null]);
    }
}
