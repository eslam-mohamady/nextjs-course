import { NextResponse } from "next/server";

// بسيط جدًا: بيبص على وجود الكوكي بس. التحقق الحقيقي في الـ DAL.
export function proxy(request) {
  const hasSession = request.cookies.has("token") || request.cookies.has("__Host-token");
  const { pathname, search } = request.nextUrl;

  if (!hasSession && pathname.startsWith("/dashboard")) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (hasSession && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
