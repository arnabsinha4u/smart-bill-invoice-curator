import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  if (process.env.AUTH_MODE !== "auth0") {
    return NextResponse.next();
  }

  const { auth0 } = await import("./lib/auth0");
  return auth0.middleware(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|icon.svg).*)",
  ],
};
