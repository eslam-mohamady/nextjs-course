<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class TagFactory extends Factory
{
    public function definition(): array
    {
        $n = fake()->unique()->bothify('tag-####');
        return ['name' => $n, 'slug' => $n];
    }
}
