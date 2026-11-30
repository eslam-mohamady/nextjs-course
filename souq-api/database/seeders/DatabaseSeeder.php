<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $names = ['إلكترونيات' => 'electronics', 'منزل' => 'home', 'ملابس' => 'clothes', 'كتب' => 'books', 'رياضة' => 'sports', 'هدايا' => 'gifts'];

        User::factory()->create(['name' => 'Eslam', 'email' => 'eslam@example.com', 'password' => 'password123', 'role' => 'admin']);

        foreach ($names as $name => $slug) {
            $category = Category::create(['name' => $name, 'slug' => $slug]);
            Product::factory()->count(10)->create(['category_id' => $category->id]);
        }

        Product::query()->first()->update(['is_active' => false]);
    }
}
