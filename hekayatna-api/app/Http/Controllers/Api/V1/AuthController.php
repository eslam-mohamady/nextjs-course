<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    private function issueToken(User $user): string
    {
        // صلاحيات محددة وانتهاء بعد 7 أيام
        return $user->createToken('web', ['posts:write', 'profile:write', 'social'], now()->addDays(7))->plainTextToken;
    }

    public function register(RegisterRequest $request)
    {
        $data = $request->validated();
        $data['username'] = $data['username'] ?? User::uniqueUsername($data['name']);
        $user = User::create($data);
        $user->sendEmailVerificationNotification();

        return response()->json(['token' => $this->issueToken($user), 'user' => new UserResource($user)], 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate(['email' => 'required|email', 'password' => 'required']);

        // رسالة واحدة للإيميل الغلط والباسورد الغلط، عشان مفيش كشف لوجود الحسابات
        if (! Auth::validate($data)) {
            throw ValidationException::withMessages(['email' => 'بيانات الدخول غلط']);
        }
        $user = User::where('email', $data['email'])->first();

        return ['token' => $this->issueToken($user), 'user' => new UserResource($user)];
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }

    public function me(Request $request)
    {
        $user = $request->user();

        return (new UserResource($user))->additional(['private' => [
            'email' => $user->email,
            'email_verified' => $user->hasVerifiedEmail(),
        ]]);
    }

    public function updatePassword(Request $request)
    {
        $data = $request->validate(['current_password' => 'required', 'password' => 'required|string|min:8|confirmed']);
        $user = $request->user();

        if (! Hash::check($data['current_password'], $user->password)) {
            throw ValidationException::withMessages(['current_password' => 'الباسورد الحالي غلط']);
        }
        $user->update(['password' => $data['password']]);

        return response()->noContent();
    }

    public function destroy(Request $request)
    {
        $request->validate(['password' => 'required']);
        $user = $request->user();

        if (! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages(['password' => 'الباسورد غلط']);
        }
        $user->tokens()->delete();
        $user->delete();

        return response()->noContent();
    }
}
