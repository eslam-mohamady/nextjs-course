<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderEvent;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    private const FLOW = [
        'pending' => ['paid', 'canceled'],
        'paid' => ['shipped', 'canceled'],
        'shipped' => ['delivered'],
        'delivered' => [],
        'canceled' => [],
    ];

    public function index(Request $request)
    {
        $query = Order::latest();
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return $query->paginate(15)->withQueryString();
    }

    public function show(int $id)
    {
        return Order::with('items')->findOrFail($id);
    }

    public function updateStatus(Request $request, int $id)
    {
        $to = $request->validate(['status' => 'required|in:pending,paid,shipped,delivered,canceled'])['status'];

        return DB::transaction(function () use ($id, $to, $request) {
            $order = Order::with('items')->lockForUpdate()->findOrFail($id);

            if (! in_array($to, self::FLOW[$order->status], true)) {
                abort(response()->json(['message' => "مينفعش تنتقل من {$order->status} إلى {$to}"], 422));
            }

            if ($to === 'canceled') {
                foreach ($order->items as $item) {
                    Product::withTrashed()->where('id', $item->product_id)->increment('stock', $item->qty);
                }
            }

            OrderEvent::create([
                'order_id' => $order->id,
                'user_id' => $request->user()->id,
                'from_status' => $order->status,
                'to_status' => $to,
            ]);
            $order->update(['status' => $to]);

            return $order;
        });
    }

    public function export()
    {
        return response()->streamDownload(function () {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['id', 'name', 'total_cents', 'status', 'created_at']);
            Order::orderBy('id')->each(fn ($o) => fputcsv($out, [$o->id, $o->name, $o->total_cents, $o->status, $o->created_at]));
            fclose($out);
        }, 'orders.csv', ['Content-Type' => 'text/csv']);
    }
}
