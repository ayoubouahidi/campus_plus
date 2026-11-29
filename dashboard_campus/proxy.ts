// Route guard (Next.js 16 renamed the `middleware` file convention to `proxy`).
// Signed-out visitors go to /login; each area only opens for its role.
import { auth } from "@/auth";

export default auth((req) => {
  const pathname = req.nextUrl.pathname;

  if (!req.auth) {
    const url = new URL("/login", req.nextUrl);
    url.searchParams.set("callbackUrl", pathname);
    return Response.redirect(url);
  }

  const role = req.auth.user?.role;
  const wrongArea =
    (pathname.startsWith("/super_admin") && role !== "SUPERADMIN") ||
    (pathname.startsWith("/admin") && role !== "BOARD_MEMBER");
  if (wrongArea) {
    // A board member or super admin in the other role's area: back to their own area (/ routes each role).
    // Only an account with no dashboard role sees the notice on /login (DOCS.md §36).
    const home = role === "SUPERADMIN" || role === "BOARD_MEMBER" ? "/" : "/login?error=AccessDenied";
    return Response.redirect(new URL(home, req.nextUrl));
  }
});

export const config = { matcher: ["/admin/:path*", "/super_admin/:path*"] };
