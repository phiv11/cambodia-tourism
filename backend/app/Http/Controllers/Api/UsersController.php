<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UsersController extends Controller
{
    private function authorizeAdmin(Request $request)
    {
        abort_unless(
            $request->user()?->role === 'admin',
            403,
            'Only administrators can manage users.'
        );
    }

    // GET /api/users
    public function index(Request $request)
    {
        $this->authorizeAdmin($request);

        $users = User::query()
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $users,
        ]);
    }

    // POST /api/users
    public function store(Request $request)
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', Rule::in(['admin', 'user'])],
        ]);

        $user = User::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'User created successfully.',
            'data' => $user,
        ], 201);
    }

    // GET /api/users/{user}
    public function show(Request $request, User $user)
    {
        $this->authorizeAdmin($request);

        return response()->json([
            'success' => true,
            'data' => $user,
        ]);
    }

    // PUT /api/users/{user}
    public function update(Request $request, User $user)
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => [
                'sometimes',
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'password' => ['sometimes', 'nullable', 'string', 'min:8'],
            'role' => ['sometimes', 'required', Rule::in(['admin', 'user'])],
        ]);

        // Protect the last administrator.
        if (
            $user->role === 'admin' &&
            ($validated['role'] ?? null) === 'user'
        ) {
            $adminCount = User::where('role', 'admin')->count();

            abort_if(
                $adminCount <= 1,
                422,
                'Cannot remove the last administrator.'
            );
        }

        if (! isset($validated['password']) || $validated['password'] === null || $validated['password'] === '') {
            unset($validated['password']);
        }

        $user->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'User updated successfully.',
            'data' => $user->fresh(),
        ]);
    }

    // DELETE /api/users/{user}
    public function destroy(Request $request, User $user)
    {
        $this->authorizeAdmin($request);

        abort_if(
            $request->user()->id === $user->id,
            422,
            'You cannot delete your own account.'
        );

        if ($user->role === 'admin') {
            abort_if(
                User::where('role', 'admin')->count() <= 1,
                422,
                'Cannot delete the last administrator.'
            );
        }

        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully.',
        ]);
    }
}
