import "server-only";
import { cookies } from "next/headers";

export async function createSession(token) {
  const store = await cookies();
  store.set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getToken() {
  const store = await cookies();
  return store.get("token")?.value ?? null;
}

export async function deleteSession() {
  const store = await cookies();
  store.delete("token");
}
