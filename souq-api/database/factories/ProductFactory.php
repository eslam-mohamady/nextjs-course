<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ProductFactory extends Factory
{
    public function definition(): array
    {
        $kinds = ['سماعة', 'كوب', 'شنطة', 'ساعة', 'كتاب', 'لمبة', 'حافظة', 'مفرش', 'نظارة', 'مج'];
        $adj = ['أنيقة', 'عملية', 'خفيفة', 'فاخرة', 'كلاسيك', 'عصرية'];
        $name = fake()->randomElement($kinds) . ' ' . fake()->randomElement($adj) . ' ' . fake()->numberBetween(1, 99);

        return [
            'category_id' => Category::factory(),
            'name' => $name,
            'slug' => Str::slug(fake('en_US')->unique()->words(3, true)) . '-' . fake()->unique()->numberBetween(100, 9999),
            'description' => 'منتج ' . $name . ' بجودة عالية وضمان سنة، مناسب للاستخدام اليومي وهدية مميزة.',
            'price_cents' => fake()->numberBetween(5000, 500000),
            'stock' => fake()->numberBetween(0, 50),
            'image_path' => 'products/' . fake()->numberBetween(1, 6) . '.png',
            'is_active' => true,
        ];
    }
}
