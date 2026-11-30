<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;
use App\Mail\NewOrderMail;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        return $request->user()->orders()->latest()->get();
    }

    public function show(Request $request, int $id)
    {
        $order = $request->user()->orders()->with('items')->findOrFail($id);

        return $order;
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'phone' => 'required|string|max:20',
            'city' => 'required|string|max:100',
            'address' => 'required|string|max:300',
            'idempotency_key' => 'required|uuid',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer',
            'items.*.qty' => 'required|integer|min:1|max:20',
        ]);

        $existing = $request->user()->orders()
            ->where('idempotency_key', $data['idempotency_key'])
            ->first();
        if ($existing) {
            return response()->json($existing->load('items'), 200);
        }

        $order = DB::transaction(function () use ($data, $request) {
            $total = 0;
            $lines = [];

            foreach ($data['items'] as $item) {
                $product = Product::where('id', $item['product_id'])
                    ->where('is_active', true)
                    ->lockForUpdate()
                    ->first();

                if (! $product || $product->stock < $item['qty']) {
                    abort(response()->json([
                        'message' => 'الكمية غير كافية',
                        'product_id' => $item['product_id'],
                        'product_name' => $product?->name,
                    ], 422));
                }

                $product->decrement('stock', $item['qty']);
                $total += $product->price_cents * $item['qty'];
                $lines[] = [
                    'product_id' => $product->id,
                    'name' => $product->name,
                    'price_cents' => $product->price_cents,
                    'qty' => $item['qty'],
                ];
            }

            $order = Order::create([
                'user_id' => $request->user()->id,
                'name' => $data['name'],
                'phone' => $data['phone'],
                'city' => $data['city'],
                'address' => $data['address'],
                'total_cents' => $total,
                'idempotency_key' => $data['idempotency_key'],
            ]);
            $order->items()->createMany($lines);

            return $order;
        });

        Mail::to(config('mail.admin_address', 'admin@example.com'))->send(new NewOrderMail($order));

        return response()->json($order->load('items'), 201);
    }
}
