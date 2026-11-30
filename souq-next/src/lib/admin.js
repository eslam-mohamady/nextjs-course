import "server-only";
import { authFetch, requireAdmin } from "@/lib/dal";

export async function adminGet(path) {
  await requireAdmin();
  const res = await authFetch(`/admin${path}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Admin API ${res.status}`);
  return res.json();
}
