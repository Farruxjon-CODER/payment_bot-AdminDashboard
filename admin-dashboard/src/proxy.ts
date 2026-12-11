import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const isLoggedIn = (await verifySessionToken(token)) !== null;
  const { pathname } = request.nextUrl;

  const isLoginPage = pathname === "/login";

  // Not logged in (or forged / expired cookie) and trying to access a protected route
  if (!isLoggedIn && !isLoginPage) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    if (token) response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  // Already logged in and trying to access the login page
  if (isLoggedIn && isLoginPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Protect all routes EXCEPT API routes, static assets, next internals, etc.
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
