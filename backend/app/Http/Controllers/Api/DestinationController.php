<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Destination;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class DestinationController extends Controller
{
    public function index(Request $request)
    {
        $query = Destination::with([
            'province',
            'category',
        ]);

        // Search Khmer and English titles
        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('title_km', 'like', "%{$search}%")
                    ->orWhere('title_en', 'like', "%{$search}%")
                    ->orWhere('address', 'like', "%{$search}%");
            });
        }

        // Filter Province
        if ($request->filled('province_id')) {
            $query->where(
                'province_id',
                $request->province_id
            );
        }

        // Filter Category
        if ($request->filled('category_id')) {
            $query->where(
                'category_id',
                $request->category_id
            );
        }

        // Filter Status
        if ($request->filled('status')) {
            $query->where(
                'status',
                $request->status
            );
        }

        return response()->json([
            'success' => true,
            'data' => $query->latest()->paginate(10),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'province_id' => 'required|exists:provinces,id',
            'category_id' => 'required|exists:categories,id',
            'title_km' => 'required|string|max:255',
            'title_en' => 'required|string|max:255',
            'description_km' => 'nullable|string',
            'description_en' => 'nullable|string',
            'address' => 'nullable|string|max:255',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'status' => 'required|in:published,draft',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')
                ->store('destinations', 'public');
        }

        $destination = Destination::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Destination created successfully',
            'data' => $destination,
        ], 201);
    }

    public function show(Destination $destination)
    {
        return response()->json([
            'success' => true,
            'data' => $destination->load(['province', 'category']),
        ]);
    }

    public function update(Request $request, Destination $destination)
    {

        $validated = $request->validate([
            'province_id' => 'sometimes|required|exists:provinces,id',
            'category_id' => 'sometimes|required|exists:categories,id',
            'title_km' => 'sometimes|required|string|max:255',
            'title_en' => 'sometimes|required|string|max:255',
            'description_km' => 'nullable|string',
            'description_en' => 'nullable|string',
            'address' => 'nullable|string|max:255',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'status' => 'sometimes|required|in:published,draft',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        if ($request->hasFile('image')) {

            if ($destination->image) {
                Storage::disk('public')->delete($destination->image);
            }

            $validated['image'] = $request->file('image')
                ->store('destinations', 'public');
        }

        $destination->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Destination updated successfully',
            'data' => $destination,
        ]);
    }

    public function destroy(Destination $destination)
    {

        if ($destination->image) {
            Storage::disk('public')->delete($destination->image);
        }

        $destination->delete();

        return response()->json([
            'success' => true,
            'message' => 'Destination deleted successfully',
        ]);
    }
}
