<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Favorite;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function index(Request $request)
    {
        return response()->json([
            'success' => true,
            'data' => $request->user()->favorites()->with('destination')->latest()->paginate(10),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'destination_id' => 'required|exists:destinations,id',
        ]);

        $favorite = $request->user()->favorites()->updateOrCreate(
            ['destination_id' => $validated['destination_id']]
        );

        return response()->json([
            'success' => true,
            'message' => 'Added to favorites',
            'data' => $favorite->load('destination'),
        ], 201);
    }

    public function destroy(Request $request, Favorite $favorite)
    {
        if (! $request->user()?->is($favorite->user)) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized.',
            ], 403);
        }

        $favorite->delete();

        return response()->json([
            'success' => true,
            'message' => 'Removed from favorites',
        ]);
    }
}
