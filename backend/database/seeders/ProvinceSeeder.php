<?php

namespace Database\Seeders;

use App\Models\Province;
use Illuminate\Database\Seeder;

class ProvinceSeeder extends Seeder
{
    public function run(): void
    {
        $provinces = [
            ['name_km' => 'ភ្នំពេញ', 'name_en' => 'Phnom Penh', 'slug' => 'phnom-penh'],
            ['name_km' => 'សៀមរាប', 'name_en' => 'Siem Reap', 'slug' => 'siem-reap'],
            ['name_km' => 'កំពត', 'name_en' => 'Kampot', 'slug' => 'kampot'],
            ['name_km' => 'បាត់ដំបង', 'name_en' => 'Battambang', 'slug' => 'battambang'],
            ['name_km' => 'ព្រះសីហនុ', 'name_en' => 'Preah Sihanouk', 'slug' => 'preah-sihanouk'],
        ];

        foreach ($provinces as $province) {
            Province::updateOrCreate(
                ['slug' => $province['slug']],
                $province
            );
        }
    }
}
