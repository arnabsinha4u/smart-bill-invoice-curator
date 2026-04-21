import { createHmac, timingSafeEqual } from "crypto";

const SESSION_DURATION_MS = 1000 * 60 * 60 * 12;
const MIN_SESSION_SECRET_LENGTH = 32;

export const APP_SESSION_COOKIE = "sbic_session";

type SessionPayload = {
  exp: number;
  usr: string;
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

export function isAppAuthConfigured() {
  return Boolean(
    process.env.APP_USERNAME &&
      process.env.APP_PASSWORD_HASH &&
      process.env.APP_SESSION_SECRET &&
      process.env.APP_SESSION_SECRET.length >= MIN_SESSION_SECRET_LENGTH
  );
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

  const payload: SessionPayload = {
    usr: username,
    exp: Date.now() + SESSION_DURATION_MS,
  };
  const encodedPayload = encodeBase64Url(JSON.stringify(payload));
  const signature = signValue(encodedPayload, secret);

  return `${encodedPayload}.${signature}`;
}

export async function verifySessionToken(token: string | undefined | null) {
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
    const payload = JSON.parse(decodeBase64Url(encodedPayload)) as SessionPayload;

    if (!payload.usr || !payload.exp || payload.exp <= Date.now()) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
