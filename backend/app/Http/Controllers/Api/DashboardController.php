<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Destination;
use App\Models\Province;
use App\Models\Review;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $stats = [
            'destinations' => Destination::count(),
            'provinces' => Province::count(),
            'categories' => Category::count(),
            'users' => User::count(),
            'reviews' => Review::count(),
        ];

        $recentDestinations = Destination::with([
            'province',
            'category',
        ])
            ->latest()
            ->take(5)
            ->get();

        $popularDestinations = Destination::with([
            'province',
            'category',
        ])
            ->withCount('reviews')
            ->orderByDesc('reviews_count')
            ->take(5)
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Dashboard data loaded successfully',
            'data' => [
                'stats' => $stats,
                'recent_destinations' => $recentDestinations,
                'popular_destinations' => $popularDestinations,
            ],
        ]);
    }
}
