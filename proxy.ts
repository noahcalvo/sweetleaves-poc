import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { AGE_GATE_COOKIE_NAME, verifyAgeGateToken } from "./lib/age-gate";

const PUBLIC_FILE = /\.[^/]+$/;

function isBypassedPath(pathname: string): boolean {
  if (
    pathname === "/age-gate" ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    PUBLIC_FILE.test(pathname)
  ) {
    return true;
  }

  return false;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (isBypassedPath(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(AGE_GATE_COOKIE_NAME)?.value;
  if (await verifyAgeGateToken(token)) {
    return NextResponse.next();
  }

  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = "/age-gate";
  redirectUrl.searchParams.set("next", `${pathname}${search}`);

  return NextResponse.redirect(redirectUrl);
}

export const config = {
  matcher: ["/:path*"],
};
