<?php
namespace App\Services;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;
class Paymob {
 // ترتيب حقول الـ processed callback حسب وثائق Paymob. هنا $obj هو body.obj.
 public const FIELDS=['amount_cents','created_at','currency','error_occured','has_parent_transaction','id','integration_id','is_3d_secure','is_auth','is_capture','is_refunded','is_standalone_payment','is_voided','order.id','owner','pending','source_data.pan','source_data.sub_type','source_data.type','success'];
 public function signature(array $obj): string {
  $message='';
  foreach(self::FIELDS as $key){
   $value=data_get($obj,$key);
   if($value===null || is_array($value) || is_object($value)) throw ValidationException::withMessages(['hmac'=>'Missing signed field']);
   $message.=is_bool($value)?($value?'true':'false'):(string)$value;
  }
  return hash_hmac('sha512',$message,(string)config('paymob.hmac_secret'));
 }
 public function verified(array $obj,string $received): bool {
  if(!config('paymob.hmac_secret') || !preg_match('/^[a-f0-9]{128}$/i',$received))return false;
  try{return hash_equals($this->signature($obj),strtolower($received));}catch(ValidationException){return false;}
 }
 public function intention(Subscription $sub, Plan $plan, User $user, array $billing): array {
  // ممنوع الـ client يختار المبلغ. الـ plan snapshot من السيرفر.
  $json=Http::timeout(15)->withHeaders(['Authorization'=>'Token '.config('paymob.secret_key')])->post('https://accept.paymob.com/v1/intention/',[
   'amount'=>$sub->amount_cents,'currency'=>'EGP','payment_methods'=>[config('paymob.integration_id')],
   'items'=>[['name'=>$plan->name,'amount'=>$sub->amount_cents,'quantity'=>1]],
   'billing_data'=>['first_name'=>$billing['first_name'],'last_name'=>$billing['last_name'],'email'=>$user->email,'phone_number'=>$billing['phone_number']],
   'special_reference'=>'subscription-'.$sub->id,
   'notification_url'=>config('paymob.notification_url'),
   'redirection_url'=>config('paymob.return_url').'?subscription='.$sub->id,
  ])->throw()->json();
  if(empty($json['intention_order_id'])||empty($json['client_secret']))throw new \RuntimeException('Invalid Paymob response');
  $sub->update(['paymob_order_id'=>(string)$json['intention_order_id']]);
  return ['subscription_id'=>$sub->id,'checkout_url'=>'https://eg.checkout.paymob.com/?'.http_build_query(['publicKey'=>config('paymob.public_key'),'clientSecret'=>$json['client_secret']])];
 }
}
