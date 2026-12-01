<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name_km' => 'ប្រាសាទ', 'name_en' => 'Temple', 'slug' => 'temple'],
            ['name_km' => 'ឆ្នេរសមុទ្រ', 'name_en' => 'Beach', 'slug' => 'beach'],
            ['name_km' => 'ភ្នំ', 'name_en' => 'Mountain', 'slug' => 'mountain'],
            ['name_km' => 'វប្បធម៌', 'name_en' => 'Culture', 'slug' => 'culture'],
            ['name_km' => 'ធម្មជាតិ', 'name_en' => 'Nature', 'slug' => 'nature'],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(
                ['slug' => $category['slug']],
                $category
            );
        }
    }
}
