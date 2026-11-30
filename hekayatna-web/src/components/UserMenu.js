import NotificationBell from "@/components/notifications/NotificationBell";
import Link from "next/link";
import Avatar from "@/components/ui/Avatar";
import { logoutAction } from "@/actions/auth";
import { getUser, toPublicUser } from "@/lib/dal";

export default async function UserMenu() {
  const full = await getUser();

  if (!full) {
    return (
      <Link href="/login" className="rounded-lg bg-brand-700 px-3 py-1.5 font-heading text-base font-bold text-white">
        دخول
      </Link>
    );
  }
  const user = toPublicUser(full);
  return (
    <div className="flex items-center gap-3 font-heading text-base">
      <Link href={`/u/${user.username}`} className="flex items-center gap-2">
        <Avatar user={user} size={32} />
        {user.name}
      </Link>
      <NotificationBell userId={user.id} />
      <form action={logoutAction}>
        <button className="text-sm text-muted underline">خروج</button>
      </form>
    </div>
  );
}
