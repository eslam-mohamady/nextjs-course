<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up(): void {
  Schema::create('plans', function(Blueprint $t){$t->id();$t->string('name');$t->unsignedInteger('price_cents');$t->unsignedInteger('days')->default(30);$t->timestamps();});
  Schema::table('subscriptions',function(Blueprint $t){$t->foreignId('plan_id')->nullable()->constrained();$t->unsignedInteger('duration_days')->default(30);$t->string('transaction_id')->nullable()->unique();$t->unique('paymob_order_id');});
  Schema::create('post_views',function(Blueprint $t){$t->id();$t->foreignId('post_id')->constrained()->cascadeOnDelete();$t->string('session_hash',64);$t->date('day');$t->timestamps();$t->unique(['post_id','session_hash','day']);$t->index(['day','post_id']);});
  Schema::create('daily_stats',function(Blueprint $t){$t->id();$t->foreignId('post_id')->constrained()->cascadeOnDelete();$t->date('day');$t->unsignedInteger('views');$t->unique(['post_id','day']);});
 }
 public function down(): void {Schema::dropIfExists('daily_stats');Schema::dropIfExists('post_views');Schema::table('subscriptions',function(Blueprint $t){$t->dropConstrainedForeignId('plan_id');$t->dropColumn(['duration_days','transaction_id']);});Schema::dropIfExists('plans');}
};
