import ProfileForm from "@/components/ProfileForm";
import { requireUser, toPublicUser } from "@/lib/dal";

export const metadata = { title: "الإعدادات" };

export default async function Page() {
  const user = await requireUser();
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">الإعدادات</h1>
      <ProfileForm user={{ ...toPublicUser(user), bio: user.bio }} />
    </>
  );
}
