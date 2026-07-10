import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth/auth";

const PROTECTED_CUSTOMER_ROUTES = ["/account", "/checkout", "/orders"];
const PROTECTED_ADMIN_ROUTES = ["/admin"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await auth();

  const isAdminRoute = PROTECTED_ADMIN_ROUTES.some((route) => pathname.startsWith(route));
  const isCustomerRoute = PROTECTED_CUSTOMER_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  if (isAdminRoute) {
    if (!session || (session.user as { role?: string })?.role !== "admin") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  if (isCustomerRoute && !session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*", "/checkout/:path*", "/orders/:path*"],
};
