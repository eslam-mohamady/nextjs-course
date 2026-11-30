"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/actions/profile";
import Avatar from "@/components/ui/Avatar";
import Input from "@/components/ui/Input";
import SubmitButton from "@/components/auth/SubmitButton";

export default function ProfileForm({ user }) {
  const [state, action] = useActionState(updateProfileAction, { errors: {} });
  const err = (f) => state.errors?.[f]?.[0];

  return (
    <form action={action} className="flex max-w-md flex-col gap-3">
      <div className="flex items-center gap-3">
        <Avatar user={user} size={64} />
        <input name="avatar" type="file" accept="image/png,image/jpeg,image/webp" aria-label="الصورة" />
      </div>
      {err("avatar") && <p className="text-sm text-red-600">{err("avatar")}</p>}
      <Input name="name" defaultValue={user.name} aria-label="الاسم" error={err("name")} />
      <Input name="username" defaultValue={user.username} aria-label="اسم المستخدم" dir="ltr" error={err("username")} />
      <textarea name="bio" defaultValue={user.bio ?? ""} rows={3} aria-label="النبذة" className="rounded-lg border border-line p-2" />
      {err("bio") && <p className="text-sm text-red-600">{err("bio")}</p>}
      <SubmitButton>احفظ</SubmitButton>
    </form>
  );
}
