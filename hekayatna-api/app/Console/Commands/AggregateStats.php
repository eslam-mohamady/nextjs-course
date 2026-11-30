<?php
namespace App\Console\Commands;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
class AggregateStats extends Command {
 protected $signature='stats:aggregate';
 protected $description='Rebuild daily view aggregates, safe to run again';
 public function handle():int {
  DB::table('post_views')->selectRaw('post_id, day, COUNT(*) as views')->groupBy('post_id','day')->orderBy('post_id')->get()->each(fn($r)=>DB::table('daily_stats')->updateOrInsert(['post_id'=>$r->post_id,'day'=>$r->day],['views'=>$r->views]));
  $this->info('Daily stats updated');return self::SUCCESS;
 }
}
