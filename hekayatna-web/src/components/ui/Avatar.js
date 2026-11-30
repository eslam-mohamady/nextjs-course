import Image from "next/image";
import { initials } from "@/lib/utils";

export default function Avatar({ user, size = 32 }) {
  if (user.avatar) {
    return <Image src={user.avatar} alt={user.name} width={size} height={size} className="rounded-full" />;
  }
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size / 2.6 }}
      className="inline-flex items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700"
    >
      {initials(user.name)}
    </span>
  );
}
