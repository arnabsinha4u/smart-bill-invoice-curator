import { createHmac, timingSafeEqual } from "crypto";

import { HttpError } from "@/lib/http";
import type { AuthMode, SessionProvider, SessionState } from "@/lib/types";

const SESSION_DURATION_SECONDS = 60 * 60 * 12;
const SESSION_DURATION_MS = SESSION_DURATION_SECONDS * 1000;
const MIN_SESSION_SECRET_LENGTH = 32;

export const APP_SESSION_COOKIE = "sbic_session";

type LegacySessionPayload = {
  exp: number;
  usr: string;
};

type AuthIdentity = {
  provider: SessionProvider;
  subject?: string;
  displayName?: string;
  email?: string;
  username?: string;
};

function getSessionSecret() {
  return process.env.APP_SESSION_SECRET || "";
}

function encodeBase64Url(value: string) {
  return Buffer.from(value, "utf8").toString("base64url");
}

function decodeBase64Url(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function signValue(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function normalizeAuth0DisplayName(user: Record<string, unknown>) {
  const nameFields = [user.name, user.nickname, user.given_name]
    .filter((value): value is string => typeof value === "string" && value.length > 0);

  return nameFields[0];
}

function normalizeAuth0Identity(user: Record<string, unknown>): AuthIdentity {
  const subject = typeof user.sub === "string" ? user.sub : undefined;
  const email = typeof user.email === "string" ? user.email : undefined;
  const displayName = normalizeAuth0DisplayName(user);

  return {
    provider: "auth0",
    subject,
    displayName,
    email,
    username: displayName || email || subject,
  };
}

async function getAuth0Identity(): Promise<AuthIdentity | null> {
  const { auth0 } = await import("@/lib/auth0");
  const session = await auth0.getSession();

  if (!session?.user) {
    return null;
  }

  return normalizeAuth0Identity(session.user as Record<string, unknown>);
}

function getLegacyIdentityFromToken(token: string | undefined | null): AuthIdentity | null {
  const payload = verifySessionToken(token);

  if (!payload) {
    return null;
  }

  return {
    provider: "legacy",
    subject: payload.usr,
    displayName: payload.usr,
    username: payload.usr,
  };
}

export function getAuthMode(): AuthMode {
  return process.env.AUTH_MODE === "auth0" ? "auth0" : "legacy";
}

export function isLegacyAuthConfigured() {
  return Boolean(
    process.env.APP_USERNAME &&
      process.env.APP_PASSWORD_HASH &&
      process.env.APP_SESSION_SECRET &&
      process.env.APP_SESSION_SECRET.length >= MIN_SESSION_SECRET_LENGTH
  );
}

export function isAuth0Configured() {
  return Boolean(
    process.env.AUTH0_SECRET &&
      process.env.APP_BASE_URL &&
      process.env.AUTH0_DOMAIN &&
      process.env.AUTH0_CLIENT_ID &&
      process.env.AUTH0_CLIENT_SECRET
  );
}

export function isActiveAuthConfigured() {
  return getAuthMode() === "auth0" ? isAuth0Configured() : isLegacyAuthConfigured();
}

export function getWorkspaceProtection() {
  return {
    database: Boolean(process.env.DATABASE_URL),
    extraction: Boolean(process.env.GROQ_API_KEY),
  };
}

export function getCookieValue(cookieHeader: string | null, name: string) {
  if (!cookieHeader) {
    return null;
  }

  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
}

export async function createSessionToken(username: string) {
  const secret = getSessionSecret();

  if (!secret) {
    return null;
  }

  const payload: LegacySessionPayload = {
    usr: username,
    exp: Date.now() + SESSION_DURATION_MS,
  };
  const encodedPayload = encodeBase64Url(JSON.stringify(payload));
  const signature = signValue(encodedPayload, secret);

  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null) {
  const secret = getSessionSecret();

  if (!token || !secret) {
    return null;
  }

  const [encodedPayload, providedSignature] = token.split(".");

  if (!encodedPayload || !providedSignature) {
    return null;
  }

  const expectedSignature = signValue(encodedPayload, secret);
  const expectedBuffer = Buffer.from(expectedSignature);
  const providedBuffer = Buffer.from(providedSignature);

  if (
    expectedBuffer.byteLength !== providedBuffer.byteLength ||
    !timingSafeEqual(expectedBuffer, providedBuffer)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(decodeBase64Url(encodedPayload)) as LegacySessionPayload;

    if (!payload.usr || !payload.exp || payload.exp <= Date.now()) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function getCurrentIdentity(request?: Request | null): Promise<AuthIdentity | null> {
  if (getAuthMode() === "auth0") {
    if (!isAuth0Configured()) {
      return null;
    }
    return getAuth0Identity();
  }

  if (!isLegacyAuthConfigured()) {
    return null;
  }

  const token = request ? getCookieValue(request.headers.get("cookie"), APP_SESSION_COOKIE) : null;
  return getLegacyIdentityFromToken(token);
}

export async function getSessionState(request?: Request | null): Promise<SessionState> {
  const identity = await getCurrentIdentity(request);
  const provider = getAuthMode();

  return {
    configured: isActiveAuthConfigured(),
    authenticated: Boolean(identity),
    protection: getWorkspaceProtection(),
    provider,
    subject: identity?.subject,
    displayName: identity?.displayName,
    email: identity?.email,
    username: identity?.username,
  };
}

async function requireProtectedSession(request: Request, message: string) {
  if (!isActiveAuthConfigured()) {
    throw new HttpError(
      503,
      `Application authentication is not configured for ${getAuthMode()} mode.`,
      "auth_not_configured"
    );
  }

  const identity = await getCurrentIdentity(request);

  if (!identity) {
    throw new HttpError(401, message, "auth_required");
  }

  return identity;
}

export async function requireDatabaseSession(request: Request) {
  if (!getWorkspaceProtection().database) {
    return null;
  }

  return requireProtectedSession(request, "Sign in to access the secure workspace.");
}

export async function requireExtractionSession(request: Request) {
  if (!getWorkspaceProtection().extraction) {
    return null;
  }

  return requireProtectedSession(request, "Sign in to use live extraction.");
}

export function getLegacySessionCookieConfig() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  };
}
