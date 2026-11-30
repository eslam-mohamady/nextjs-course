<?php
namespace App\Http\Controllers\Api\V1;
use App\Http\Controllers\Controller;
use App\Models\{Plan,Subscription};
use App\Services\Paymob;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
class PaymentController extends Controller {
 public function plans(){return ['data'=>Plan::orderBy('price_cents')->get(['id','name','price_cents','days'])];}
 public function checkout(Request $r, Paymob $paymob){
  $data=$r->validate(['plan_id'=>'required|exists:plans,id','first_name'=>'required|string|max:80','last_name'=>'required|string|max:80','phone_number'=>['required','regex:/^\+?[0-9]{10,15}$/']]);
  abort_unless(config('paymob.secret_key')&&config('paymob.public_key')&&config('paymob.integration_id')&&config('paymob.notification_url'),503,'Payment setup required');
  $plan=Plan::findOrFail($data['plan_id']);
  $sub=$r->user()->subscriptions()->create(['plan_id'=>$plan->id,'amount_cents'=>$plan->price_cents,'duration_days'=>$plan->days,'status'=>'pending']);
  try{return $paymob->intention($sub,$plan,$r->user(),$data);}catch(\Throwable $e){report($e);abort(502,'Payment provider unavailable. Check status before retrying.');}
 }
 public function status(Request $r,Subscription $subscription){
  abort_unless($subscription->user_id===$r->user()->id,403);
  return ['id'=>$subscription->id,'status'=>$subscription->status,'active'=>$subscription->status==='active'&&$subscription->ends_at?->isFuture(),'ends_at'=>$subscription->ends_at];
 }
 public function webhook(Request $r,Paymob $paymob){
  $obj=$r->input('obj',[]);
  abort_unless($r->input('type')==='TRANSACTION'&&is_array($obj)&&$paymob->verified($obj,(string)$r->query('hmac')),401);
  // merchant_order_id مش موقّع. الربط على order.id الموقّع والمحفوظ وقت إنشاء intention.
  return DB::transaction(function()use($obj){
   $sub=Subscription::where('paymob_order_id',(string)data_get($obj,'order.id'))->lockForUpdate()->firstOrFail();
   abort_unless((int)$obj['amount_cents']===$sub->amount_cents&&$obj['currency']==='EGP'&&(int)$obj['integration_id']===(int)config('paymob.integration_id'),422);
   if($obj['is_refunded']===true || $obj['is_voided']===true){$sub->update(['status'=>'expired','ends_at'=>now(),'transaction_id'=>$sub->transaction_id??(string)$obj['id']]);return ['received'=>true];}
   if($sub->transaction_id)return ['received'=>true]; // idempotent، حتى بعد انتهاء الاشتراك
   if($obj['success']===true&&$obj['pending']===false&&$obj['error_occured']===false&&$obj['is_auth']===false&&($obj['is_standalone_payment']===true||$obj['is_capture']===true)){
    $sub->update(['status'=>'active','transaction_id'=>(string)$obj['id'],'starts_at'=>now(),'ends_at'=>now()->addDays($sub->duration_days)]);
   }
   return ['received'=>true];
  });
 }
}
