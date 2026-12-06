import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  AUTH_COOKIE,
  AUTH_ROUTES,
  PROTECTED_ROUTE_PREFIXES,
} from "@/constants/routes";

/**
 * Edge proxy (erp-web-architecture.md §16, migrated to Next.js 16 proxy convention):
 * Gate protected routes before rendering. This is a fast first-line redirect based on token presence only —
 * the JWT is still validated by the backend on every API call, and
 * SessionGuard (app/(home)/layout.tsx) remains the in-app second layer that
 * verifies the session with GET /auth/me.
 */

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const hasSessionCookie = Boolean(request.cookies.get(AUTH_COOKIE)?.value);

  const isProtected = PROTECTED_ROUTE_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );

  if (isProtected && !hasSessionCookie) {
    const loginUrl = new URL("/login", request.url);
    // Preserve the intended destination so login can send the user back.
    const next = `${pathname}${search}`;
    if (next && next !== "/") loginUrl.searchParams.set("next", next);
    return NextResponse.redirect(loginUrl);
  }

  if (
    hasSessionCookie &&
    AUTH_ROUTES.includes(pathname as (typeof AUTH_ROUTES)[number])
  ) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Exclude static assets and API routes from proxy processing.
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|images|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico)$).*)",
  ],
};
