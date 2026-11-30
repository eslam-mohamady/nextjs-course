import crypto from "node:crypto";

const seen = new Set();

export async function POST(request) {
  const raw = await request.text();
  const signature = request.headers.get("x-signature") ?? "";
  const expected = crypto
    .createHmac("sha256", process.env.WEBHOOK_SECRET)
    .update(raw)
    .digest("hex");

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return new Response("invalid signature", { status: 401 });
  }

  const event = JSON.parse(raw);
  if (seen.has(event.id)) {
    return Response.json({ duplicate: true });
  }
  seen.add(event.id);
  return Response.json({ received: event.type });
}
