<?php
namespace Tests\Feature;
use App\Models\{User,Post,Plan,Subscription};
use App\Services\Paymob;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Tests\TestCase;
class BillingApiTest extends TestCase {
 use RefreshDatabase;
 private function setupPay():void{config(['paymob.hmac_secret'=>'test-hmac-only','paymob.secret_key'=>'test-key','paymob.public_key'=>'test-public','paymob.integration_id'=>123,'paymob.notification_url'=>'https://example.test/webhook']);}
 private function plan():Plan{return Plan::create(['name'=>'Test plan','price_cents'=>9900,'days'=>30]);}
 private function payload(array $over=[]):array{return array_replace_recursive(['id'=>88,'amount_cents'=>9900,'created_at'=>'2026-11-30T18:00:00','currency'=>'EGP','error_occured'=>false,'has_parent_transaction'=>false,'integration_id'=>123,'is_3d_secure'=>true,'is_auth'=>false,'is_capture'=>false,'is_refunded'=>false,'is_standalone_payment'=>true,'is_voided'=>false,'order'=>['id'=>77,'merchant_order_id'=>'untrusted-reference'],'owner'=>12,'pending'=>false,'source_data'=>['pan'=>'2346','sub_type'=>'MasterCard','type'=>'card'],'success'=>true],$over);}
 private function sendCallback(array $obj,string $sig='auto') { $sig=$sig==='auto'?app(Paymob::class)->signature($obj):$sig;return $this->postJson('/api/v1/paymob/webhook?hmac='.$sig,['type'=>'TRANSACTION','obj'=>$obj]); }
 public function test_checkout_uses_server_price_and_saves_order_id():void{
  $this->setupPay();Http::preventStrayRequests();Http::fake(['accept.paymob.com/*'=>Http::response(['intention_order_id'=>77,'client_secret'=>'test-client-secret'],201)]);
  $u=User::factory()->create();$p=$this->plan();
  $this->actingAs($u,'sanctum')->postJson('/api/v1/checkout',['plan_id'=>$p->id,'amount'=>1,'first_name'=>'Test','last_name'=>'Reader','phone_number'=>'+201000000000'])->assertOk()->assertJsonPath('subscription_id',1);
  Http::assertSent(fn($r)=>$r['amount']===9900&&$r['special_reference']==='subscription-1'&&$r['payment_methods']===[123]);
  $this->assertDatabaseHas('subscriptions',['paymob_order_id'=>'77','amount_cents'=>9900,'status'=>'pending']);
 }
 public function test_signed_callback_activates_once_and_paywall_expires():void{
  $this->setupPay();$author=User::factory()->create();$reader=User::factory()->create();$p=$this->plan();
  $sub=$reader->subscriptions()->create(['plan_id'=>$p->id,'amount_cents'=>9900,'duration_days'=>30,'paymob_order_id'=>'77']);
  $post=Post::factory()->create(['user_id'=>$author->id,'is_premium'=>true,'status'=>'published','published_at'=>now()->subMinute()]);
  $this->actingAs($reader,'sanctum')->getJson('/api/v1/posts/'.$post->slug)->assertJsonPath('data.locked',true)->assertJsonMissingPath('data.content');
  $this->sendCallback($this->payload(),'bad')->assertUnauthorized();$this->assertSame('pending',$sub->fresh()->status);
  $this->sendCallback($this->payload())->assertOk();$end=$sub->fresh()->ends_at->toISOString();
  $this->travel(1)->days();$this->sendCallback($this->payload())->assertOk();$this->assertSame($end,$sub->fresh()->ends_at->toISOString());
  $this->getJson('/api/v1/posts/'.$post->slug)->assertJsonPath('data.locked',false)->assertJsonStructure(['data'=>['content']]);
  $this->travel(31)->days();$this->getJson('/api/v1/posts/'.$post->slug)->assertJsonPath('data.locked',true);
  $this->artisan('subscriptions:expire')->assertSuccessful();$this->assertSame('expired',$sub->fresh()->status);
  $this->sendCallback($this->payload())->assertOk();$this->assertSame('expired',$sub->fresh()->status);
 }
 public function test_signed_mismatches_and_refunds_are_checked():void{
  $this->setupPay();$u=User::factory()->create();$sub=$u->subscriptions()->create(['amount_cents'=>9900,'duration_days'=>30,'paymob_order_id'=>'77']);
  foreach([['amount_cents'=>1],['currency'=>'USD'],['integration_id'=>666]]as $over)$this->sendCallback($this->payload($over))->assertStatus(422);
  $this->sendCallback($this->payload(['order'=>['id'=>999]]))->assertNotFound();
  $this->sendCallback($this->payload(['pending'=>true]))->assertOk();$this->assertSame('pending',$sub->fresh()->status);
  $this->sendCallback($this->payload())->assertOk();$this->sendCallback($this->payload(['is_refunded'=>true]))->assertOk();$this->assertSame('expired',$sub->fresh()->status);
 }
 public function test_other_user_cannot_read_billing_status():void{
  $u=User::factory()->create();$sub=$u->subscriptions()->create(['amount_cents'=>9900]);
  $this->actingAs(User::factory()->create(),'sanctum')->getJson('/api/v1/subscriptions/'.$sub->id)->assertForbidden();
 }
 public function test_view_deduplication_aggregate_search_and_stats():void{
  $u=User::factory()->create();$p=Post::factory()->create(['user_id'=>$u->id,'title'=>'Unique search needle','status'=>'published','published_at'=>now()->subMinute()]);
  $session=(string)Str::uuid();foreach([1,2]as $i)$this->postJson('/api/v1/posts/'.$p->slug.'/view',['session_id'=>$session])->assertNoContent();
  $this->assertSame(1,$p->fresh()->views);$this->artisan('stats:aggregate')->assertSuccessful();$this->artisan('stats:aggregate')->assertSuccessful();$this->assertDatabaseCount('daily_stats',1);
  $this->getJson('/api/v1/search?q=needle&sort=relevance')->assertOk()->assertJsonPath('meta.total',1);
  $this->actingAs($u,'sanctum')->getJson('/api/v1/me/stats')->assertOk()->assertJsonPath('views',1)->assertJsonPath('daily.0.views',1);
 }
}
