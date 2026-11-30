import { requireAdmin, authFetch } from "@/lib/dal";

export async function GET() {
  await requireAdmin();
  const res = await authFetch("/admin/orders/export");
  return new Response(res.body, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="orders.csv"',
    },
  });
}
