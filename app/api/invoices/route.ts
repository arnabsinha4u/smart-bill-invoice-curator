import { APP_SESSION_COOKIE, getCookieValue, getWorkspaceProtection, isAppAuthConfigured, verifySessionToken } from "@/lib/app-auth";
import { assertSameOrigin, enforceRateLimit, getClientAddress, handleRouteError, HttpError, jsonNoStore, readJsonBody } from "@/lib/http";
import { listInvoices, saveInvoice } from "@/lib/invoice-store";
import { ensurePersistableInvoiceRecord } from "@/lib/persistable-invoice";
import { validateInvoicePayload } from "@/lib/validation";
import { InvoiceApiPayload, InvoiceRecord } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function requireDatabaseSession(request: Request) {
  const protection = getWorkspaceProtection();

  if (!protection.database) {
    return null;
  }

  if (!isAppAuthConfigured()) {
    throw new HttpError(
      503,
      "Database access is protected but application authentication is not configured.",
      "auth_not_configured"
    );
  }

  const token = getCookieValue(request.headers.get("cookie"), APP_SESSION_COOKIE);
  const session = await verifySessionToken(token);

  if (!session) {
    throw new HttpError(401, "Sign in to access the secure workspace.", "auth_required");
  }

  return session;
}

export async function GET(request: Request) {
  try {
    enforceRateLimit({
      key: `invoices:get:${getClientAddress(request)}`,
      limit: 90,
      windowMs: 60_000,
    });
    await requireDatabaseSession(request);

    const payload = await listInvoices();
    return jsonNoStore(payload);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    enforceRateLimit({
      key: `invoices:post:${getClientAddress(request)}`,
      limit: 20,
      windowMs: 10 * 60_000,
    });
    await requireDatabaseSession(request);

    const body = readJsonBody<InvoiceApiPayload>(request, 300_000);
    const validated = validateInvoicePayload(await body);

    const invoice: InvoiceRecord = {
      ...ensurePersistableInvoiceRecord(validated.invoice),
      updatedAt: new Date().toISOString(),
    };

    const result = await saveInvoice(invoice);
    return jsonNoStore(result);
  } catch (error) {
    return handleRouteError(error);
  }
}
