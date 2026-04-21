import { cookies } from "next/headers";

import {
  APP_SESSION_COOKIE,
  createSessionToken,
  getAuthMode,
  getLegacySessionCookieConfig,
  getSessionState,
  getWorkspaceProtection,
  isLegacyAuthConfigured,
} from "@/lib/app-auth";
import { assertSameOrigin, enforceRateLimit, getClientAddress, handleRouteError, HttpError, jsonNoStore, readJsonBody } from "@/lib/http";
import { verifyPassword } from "@/lib/password";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    return jsonNoStore(await getSessionState(request));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    enforceRateLimit({
      key: `session:post:${getClientAddress(request)}`,
      limit: 8,
      windowMs: 10 * 60_000,
    });

    if (getAuthMode() !== "legacy") {
      throw new HttpError(405, "Use /auth/login when Auth0 mode is enabled.", "auth_mode_forbidden");
    }

    if (!isLegacyAuthConfigured()) {
      throw new HttpError(
        503,
        "Legacy authentication is not configured. Set APP_USERNAME, APP_PASSWORD_HASH, and a 32+ character APP_SESSION_SECRET.",
        "auth_not_configured"
      );
    }

    const body = await readJsonBody<{ username?: string; password?: string }>(request, 10_000);
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!username || !password) {
      throw new HttpError(400, "username and password are required.", "invalid_payload");
    }

    if (username !== process.env.APP_USERNAME || !verifyPassword(password, process.env.APP_PASSWORD_HASH || "")) {
      throw new HttpError(401, "Invalid credentials.", "invalid_credentials");
    }

    const token = await createSessionToken(username);

    if (!token) {
      throw new HttpError(503, "Application authentication is not configured.", "auth_not_configured");
    }

    const cookieStore = await cookies();
    cookieStore.set(APP_SESSION_COOKIE, token, getLegacySessionCookieConfig());

    return jsonNoStore({
      configured: true,
      authenticated: true,
      provider: "legacy",
      subject: username,
      displayName: username,
      email: undefined,
      username,
      protection: getWorkspaceProtection(),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    assertSameOrigin(request);
    enforceRateLimit({
      key: `session:delete:${getClientAddress(request)}`,
      limit: 20,
      windowMs: 10 * 60_000,
    });

    if (getAuthMode() !== "legacy") {
      throw new HttpError(405, "Use /auth/logout when Auth0 mode is enabled.", "auth_mode_forbidden");
    }

    const cookieStore = await cookies();
    cookieStore.set(APP_SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(0),
    });

    return jsonNoStore({
      configured: isLegacyAuthConfigured(),
      authenticated: false,
      provider: "legacy",
      protection: getWorkspaceProtection(),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
