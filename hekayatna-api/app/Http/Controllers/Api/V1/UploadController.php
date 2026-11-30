<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class UploadController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'file' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'], // 2 ميجا
        ]);

        // الاسم بيتولّد عشوائي: اسم الملف الأصلي مبيتثقش فيه
        $path = $request->file('file')->store('uploads/' . $request->user()->id, 'public');

        return response()->json(['url' => asset('storage/' . $path)], 201);
    }
}
