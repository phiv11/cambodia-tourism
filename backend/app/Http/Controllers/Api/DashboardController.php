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
            'total_destinations' => Destination::count(),
            'total_provinces' => Province::count(),
            'total_categories' => Category::count(),
            'total_users' => User::count(),
            'total_reviews' => Review::count(),
            'published' => Destination::where('status', 'published')->count(),
            'draft' => Destination::where('status', 'draft')->count(),
            'avg_rating' => round((float) Review::avg('rating'), 1),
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
