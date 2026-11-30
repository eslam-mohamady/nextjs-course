import Link from "next/link";
import { getUser } from "@/lib/dal";
import { logout } from "@/app/actions/auth";

export default async function UserMenu() {
  const user = await getUser();
  if (!user) return <Link href="/login">دخول</Link>;
  return (
    <div className="flex items-center gap-3">
      <Link href="/orders">طلباتي</Link>
      <span>أهلاً {user.name}</span>
      <form action={logout}>
        <button>خروج</button>
      </form>
    </div>
  );
}
