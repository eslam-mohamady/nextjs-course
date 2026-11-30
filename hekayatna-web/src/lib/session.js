import "server-only";
import { cookies } from "next/headers";

const isProd = process.env.NODE_ENV === "production";
// __Host- بيمنع أي sub-domain من إنه يكتب الكوكي. بيتطلب secure وpath=/ وmن غير domain.
export const COOKIE_NAME = isProd ? "__Host-token" : "token";

export async function setSession(token) {
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getToken() {
  const store = await cookies();
  return store.get(COOKIE_NAME)?.value ?? null;
}

export async function clearSession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
