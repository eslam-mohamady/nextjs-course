import { cookies } from "next/headers";

export default async function UserMenu() {
  const name = (await cookies()).get("name")?.value ?? "زائر";
  return <p>أهلاً {name}</p>;
}
