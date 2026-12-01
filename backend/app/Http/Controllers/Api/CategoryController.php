<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    // GET: api/categories
    public function index(Request $request)
    {
        $query = Category::query();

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
            'data' => $query->orderBy('id', 'desc')->get(),
        ]);
    }

    // GET: api/categories/{category}
    public function show(Category $category)
    {
        return response()->json([
            'data' => $category,
        ]);
    }

    // POST: api/categories
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name_km' => ['required', 'string', 'max:255'],
            'name_en' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'unique:categories,slug'],
        ]);

        $category = Category::create($validated);

        return response()->json([
            'message' => 'Category created successfully!',
            'data' => $category,
        ], 201);
    }

    // PUT: api/categories/{category}
    public function update(Request $request, Category $category)
    {
        $validated = $request->validate([
            'name_km' => ['required', 'string', 'max:255'],
            'name_en' => ['required', 'string', 'max:255'],
            'slug' => [
                'required',
                'string',
                'max:255',
                Rule::unique('categories', 'slug')->ignore($category->id),
            ],
        ]);

        $category->update($validated);

        return response()->json([
            'message' => 'Category updated successfully!',
            'data' => $category,
        ]);
    }

    // DELETE: api/categories/{category}
    public function destroy(Category $category)
    {
        if ($category->destinations()->exists()) {
            return response()->json([
                'message' => 'Cannot delete this category because destinations are using it.',
            ], 422);
        }

        $category->delete();

        return response()->json([
            'message' => 'Category deleted successfully!',
        ]);
    }
}
