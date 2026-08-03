import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    if (path.startsWith("/users") && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;
        if (path.startsWith("/login")) return true;
        if (path.startsWith("/install")) return true;
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/pages/:path*",
    "/plans/:path*",
    "/banners/:path*",
    "/content/:path*",
    "/media/:path*",
    "/articles/:path*",
    "/news/:path*",
    "/menus/:path*",
    "/contacts/:path*",
    "/forms/:path*",
    "/feedback/:path*",
    "/users/:path*",
    "/settings/:path*",
    "/profile/:path*",
    "/embed/:path*",
  ],
};
