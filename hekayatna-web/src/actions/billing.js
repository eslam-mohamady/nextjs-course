"use server";
import { fetchApi } from "@/lib/api";
import { getToken } from "@/lib/session";
import { redirect } from "next/navigation";
export async function checkout(previous,form) {
 const token=await getToken();if(!token)redirect("/login?next=/pricing");
 let result;
 try { result=await fetchApi("/checkout",{token,method:"POST",body:Object.fromEntries(form)}); }
 catch(e){return {error:e.status===503?"الدفع محتاج إعداد مفاتيح Paymob الاختبارية الأول":e.status===422?"راجع بيانات الفاتورة ورقم التليفون":"الدفع مش متاح حاليًا. راجع حالة الاشتراك قبل المحاولة تاني"};}
 const url=new URL(result.checkout_url);
 if(url.origin!=="https://eg.checkout.paymob.com")return {error:"رابط الدفع مش صالح"};
 redirect(url.href);
}
