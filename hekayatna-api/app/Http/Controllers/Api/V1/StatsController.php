<?php
namespace App\Http\Controllers\Api\V1;
use App\Http\Controllers\Controller;
use App\Models\{Post,Comment,Like};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
class StatsController extends Controller {
 public function __invoke(Request $r){
  $ids=$r->user()->posts()->pluck('id');$since=now()->subDays(29)->startOfDay();
  return ['views'=>DB::table('post_views')->whereIn('post_id',$ids)->where('created_at','>=',$since)->count(),
   'likes'=>Like::whereIn('post_id',$ids)->where('created_at','>=',$since)->count(),
   'comments'=>Comment::whereIn('post_id',$ids)->where('created_at','>=',$since)->count(),
   'followers'=>$r->user()->followers()->wherePivot('created_at','>=',$since)->count(),
   'daily'=>DB::table('daily_stats')->whereIn('post_id',$ids)->where('day','>=',$since->toDateString())->selectRaw('day, SUM(views) as views')->groupBy('day')->orderBy('day')->get(),
   'posts'=>$r->user()->posts()->withCount('likes','comments')->latest()->limit(50)->get(['id','title','slug','views','status'])];
 }
}
