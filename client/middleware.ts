import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./src/i18n/routing";

const intlMiddleware = createMiddleware(routing);

const PORTAL_PREFIXES = ["/ba/", "/applications/"];
const BLOCKED_ROLES = new Set(["CASE_MANAGER_HEAD"]);

function resolveLocale(pathname: string): string {
  const segment = pathname.split("/")[1];
  return routing.locales.includes(segment as "en" | "ar")
    ? (segment as string)
    : routing.defaultLocale;
}

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    return NextResponse.redirect(new URL(`/${routing.defaultLocale}`, request.url));
  }

  const response = intlMiddleware(request);
  const locale = resolveLocale(pathname);
  const pathAfterLocale =
    pathname === `/${locale}` ? "/" : pathname.slice(`/${locale}`.length) || "/";

  const isPortalRoute = PORTAL_PREFIXES.some((p) => pathAfterLocale.startsWith(p));
  const sessionRaw = request.cookies.get("rcoc_session")?.value;

  if (isPortalRoute) {
    if (!sessionRaw) {
      return NextResponse.redirect(new URL(`/${locale}`, request.url));
    }
    try {
      const session = JSON.parse(sessionRaw) as { role?: string };
      if (session.role && BLOCKED_ROLES.has(session.role)) {
        return NextResponse.redirect(new URL(`/${locale}/unauthorized`, request.url));
      }
    } catch {
      return NextResponse.redirect(new URL(`/${locale}`, request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/", "/(en|ar)", "/(en|ar)/:path*"],
};