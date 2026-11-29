import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/session";

/**
 * First line of defence for every /admin page and every /api/admin route.
 * Server actions and route handlers ALSO verify the session themselves (requireAdmin / getAdminForApi).
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isLogin = pathname === "/admin/login";
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/api/admin")) {
    if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    return withNoStore(NextResponse.next());
  }

  if (isLogin) {
    if (session) return NextResponse.redirect(new URL("/admin", req.url));
    return withNoStore(NextResponse.next());
  }

  if (!session) {
    const url = new URL("/admin/login", req.url);
    if (pathname !== "/admin") url.searchParams.set("next", pathname);
    const res = NextResponse.redirect(url);
    res.cookies.delete(SESSION_COOKIE);
    return res;
  }
  return withNoStore(NextResponse.next());
}

function withNoStore(res: NextResponse) {
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
