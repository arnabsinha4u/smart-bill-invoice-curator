import { APP_SESSION_COOKIE, getCookieValue, getWorkspaceProtection, isAppAuthConfigured, verifySessionToken } from "@/lib/app-auth";
import { assertSameOrigin, enforceRateLimit, getClientAddress, handleRouteError, HttpError, jsonNoStore, readJsonBody } from "@/lib/http";
import { extractInvoiceDraft } from "@/lib/groq";
import { ExtractionApiResponse } from "@/lib/types";
import { validateExtractPayload } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function requireExtractionSession(request: Request) {
  const protection = getWorkspaceProtection();

  if (!protection.extraction) {
    return null;
  }

  if (!isAppAuthConfigured()) {
    throw new HttpError(
      503,
      "Live extraction is protected but application authentication is not configured.",
      "auth_not_configured"
    );
  }

  const token = getCookieValue(request.headers.get("cookie"), APP_SESSION_COOKIE);
  const session = await verifySessionToken(token);

  if (!session) {
    throw new HttpError(401, "Sign in to use live extraction.", "auth_required");
  }

  return session;
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    enforceRateLimit({
      key: `extract:${getClientAddress(request)}`,
      limit: 8,
      windowMs: 10 * 60_000,
    });
    await requireExtractionSession(request);

    const body = await readJsonBody<{
      fileName?: string;
      mimeType?: string;
      dataUrl?: string;
    }>(request, 12_000_000);

    const validated = validateExtractPayload(body);
    const draft = await extractInvoiceDraft(validated);

    const response: ExtractionApiResponse = { draft };
    return jsonNoStore(response);
  } catch (error) {
    return handleRouteError(error);
  }
}
