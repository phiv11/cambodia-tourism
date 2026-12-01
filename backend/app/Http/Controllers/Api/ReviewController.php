<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index(Request $request)
    {
        $query = Review::with(['user', 'destination'])->where('approved', true);

        if ($request->filled('destination_id')) {
            $query->where('destination_id', $request->destination_id);
        }

        return response()->json([
            'success' => true,
            'data' => $query->latest()->paginate(10),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'destination_id' => 'required|exists:destinations,id',
            'rating' => 'required|integer|between:1,5',
            'comment' => 'nullable|string',
        ]);

        $review = $request->user()->reviews()->updateOrCreate(
            ['destination_id' => $validated['destination_id']],
            [
                'rating' => $validated['rating'],
                'comment' => $validated['comment'] ?? null,
                'approved' => false,
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Review submitted successfully',
            'data' => $review->load(['user', 'destination']),
        ], 201);
    }

    public function show(Request $request, Review $review)
    {
        if (! $review->approved && ! $request->user()?->is($review->user)) {
            return response()->json([
                'success' => false,
                'message' => 'Review not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $review->load(['user', 'destination']),
        ]);
    }

    public function update(Request $request, Review $review)
    {
        if (! $request->user()?->is($review->user)) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized.',
            ], 403);
        }

        $validated = $request->validate([
            'rating' => 'sometimes|integer|between:1,5',
            'comment' => 'sometimes|nullable|string',
        ]);

        $review->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Review updated successfully',
            'data' => $review->load(['user', 'destination']),
        ]);
    }

    public function destroy(Request $request, Review $review)
    {
        if (! $request->user()?->is($review->user)) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized.',
            ], 403);
        }

        $review->delete();

        return response()->json([
            'success' => true,
            'message' => 'Review deleted successfully',
        ]);
    }
}
