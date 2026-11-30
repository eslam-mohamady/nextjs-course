export async function GET(){
 try {const r=await fetch(`${process.env.API_URL.replace(/\/api\/v1$/,'')}/up`,{cache:'no-store',signal:AbortSignal.timeout(3000)});return Response.json({status:r.ok?'ok':'degraded',api:r.ok},{status:r.ok?200:503});}
 catch{return Response.json({status:'degraded',api:false},{status:503});}
}
