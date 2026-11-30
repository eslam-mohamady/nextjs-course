<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;

class StatsController extends Controller
{
    public function summary()
    {
        $monthStart = now()->startOfMonth();

        return [
            'revenue_cents' => (int) Order::where('status', '!=', 'canceled')->where('created_at', '>=', $monthStart)->sum('total_cents'),
            'orders_count' => Order::where('created_at', '>=', $monthStart)->count(),
            'new_orders' => Order::where('status', 'pending')->count(),
        ];
    }

    public function lowStock()
    {
        return Product::where('is_active', true)->orderBy('stock')->limit(5)->get(['id', 'name', 'stock']);
    }

    public function revenue()
    {
        return Order::selectRaw('date(created_at) as day, sum(total_cents) as revenue_cents')
            ->where('status', '!=', 'canceled')
            ->where('created_at', '>=', now()->subDays(30))
            ->groupBy('day')
            ->orderBy('day')
            ->get();
    }
}
