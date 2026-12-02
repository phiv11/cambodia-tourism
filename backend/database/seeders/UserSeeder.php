<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'phiv123@gmail.com'],
            [
                'name' => 'Phiv',
                'email' => 'phiv123@gmail.com',
                'password' => Hash::make('phiv123'),
                'role' => 'admin',
            ]
        );
    }
}
