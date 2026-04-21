import { NextResponse } from "next/server";

const textEncoder = new TextEncoder();

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

declare global {
  var smartBillRateLimitStore: Map<string, RateLimitEntry> | undefined;
}

export class HttpError extends Error {
  status: number;
  code: string;

  constructor(status: number, message: string, code = "bad_request") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function getRateLimitStore() {
  if (!globalThis.smartBillRateLimitStore) {
    globalThis.smartBillRateLimitStore = new Map<string, RateLimitEntry>();
  }

  return globalThis.smartBillRateLimitStore;
}

export function getRequestOrigin(request: Request) {
  return new URL(request.url).origin;
}

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const expectedOrigin = getRequestOrigin(request);

  if (origin && origin !== expectedOrigin) {
    throw new HttpError(403, "Cross-origin requests are not allowed.", "origin_forbidden");
  }

  if (!origin && referer) {
    try {
      if (new URL(referer).origin !== expectedOrigin) {
        throw new HttpError(403, "Cross-origin requests are not allowed.", "origin_forbidden");
      }
    } catch {
      throw new HttpError(403, "Cross-origin requests are not allowed.", "origin_forbidden");
    }
  }
}

export async function readJsonBody<T>(request: Request, maxBytes: number): Promise<T> {
  const contentLength = Number(request.headers.get("content-length") || "0");

  if (contentLength > maxBytes) {
    throw new HttpError(413, "Request body is too large.", "payload_too_large");
  }

  const text = await request.text();
  const bytes = textEncoder.encode(text).byteLength;

  if (bytes > maxBytes) {
    throw new HttpError(413, "Request body is too large.", "payload_too_large");
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.", "invalid_json");
  }
}

export function getClientAddress(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return realIp || "unknown";
}

export function enforceRateLimit(input: {
  key: string;
  limit: number;
  windowMs: number;
}) {
  const store = getRateLimitStore();
  const now = Date.now();
  const current = store.get(input.key);

  if (!current || current.resetAt <= now) {
    store.set(input.key, {
      count: 1,
      resetAt: now + input.windowMs,
    });
    return;
  }

  if (current.count >= input.limit) {
    throw new HttpError(429, "Too many requests. Try again later.", "rate_limited");
  }

  current.count += 1;
  store.set(input.key, current);
}

export function jsonNoStore(body: unknown, init?: ResponseInit) {
  const headers = new Headers(init?.headers);
  headers.set("Cache-Control", "no-store, max-age=0");
  headers.set("Pragma", "no-cache");

  return NextResponse.json(body, {
    ...init,
    headers,
  });
}

export function handleRouteError(error: unknown) {
  if (error instanceof HttpError) {
    return jsonNoStore(
      {
        code: error.code,
        message: error.message,
      },
      { status: error.status }
    );
  }

  return jsonNoStore(
    {
      code: "internal_error",
      message: "The request could not be completed.",
    },
    { status: 500 }
  );
}
