<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    protected $fillable = [
        'name_km',
        'name_en',
        'slug',
    ];

    public function destinations()
    {
        return $this->hasMany(Destination::class);
    }
}
