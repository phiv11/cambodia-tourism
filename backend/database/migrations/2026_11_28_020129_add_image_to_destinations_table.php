<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('destinations', 'image')) {
            Schema::table('destinations', function (Blueprint $table) {
                $table->string('image')->nullable();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('destinations', 'image')) {
            Schema::table('destinations', function (Blueprint $table) {
                $table->dropColumn('image');
            });
        }
    }
};
