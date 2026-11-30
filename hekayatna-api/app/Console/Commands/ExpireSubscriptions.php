<?php
namespace App\Console\Commands;
use Illuminate\Console\Command;
use App\Models\Subscription;
class ExpireSubscriptions extends Command {
 protected $signature='subscriptions:expire';
 protected $description='Expire ended subscriptions';
 public function handle():int {$count=Subscription::where('status','active')->where('ends_at','<=',now())->update(['status'=>'expired']);$this->info("Expired: $count");return self::SUCCESS;}
}
