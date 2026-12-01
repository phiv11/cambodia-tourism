<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Province;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProvinceController extends Controller
{
    public function index(Request $request)
    {
        $query = Province::query();

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name_km', 'like', "%{$search}%")
                    ->orWhere('name_en', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        return response()->json([
            'success' => true,
            'data' => $query->orderByDesc('id')->paginate(10),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name_km' => 'required|string|max:255',
            'name_en' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255',
        ]);

        $slug = Str::slug($validated['slug'] ?: $validated['name_en']);

        if (Province::where('slug', $slug)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Slug already exists.',
            ], 422);
        }

        $validated['slug'] = $slug;
        $province = Province::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Province created successfully.',
            'data' => $province,
        ], 201);
    }

    public function show(Province $province)
    {
        return response()->json([
            'success' => true,
            'data' => $province,
        ]);
    }

    public function update(Request $request, Province $province)
    {
        $validated = $request->validate([
            'name_km' => 'required|string|max:255',
            'name_en' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255',
        ]);

        $slug = Str::slug($validated['slug'] ?: $validated['name_en']);

        $exists = Province::where('slug', $slug)
            ->where('id', '!=', $province->id)
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'Slug already exists.',
            ], 422);
        }

        $validated['slug'] = $slug;
        $province->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Province updated successfully.',
            'data' => $province->fresh(),
        ]);
    }

    public function destroy(Province $province)
    {
        $province->delete();

        return response()->json([
            'success' => true,
            'message' => 'Province deleted successfully.',
        ]);
    }
}
