import { requireDatabaseSession } from "@/lib/app-auth";
import { assertSameOrigin, enforceRateLimit, getClientAddress, handleRouteError, HttpError, jsonNoStore, readJsonBody } from "@/lib/http";
import { listInvoices, saveInvoice } from "@/lib/invoice-store";
import { ensurePersistableInvoiceRecord } from "@/lib/persistable-invoice";
import { validateInvoicePayload } from "@/lib/validation";
import { InvoiceApiPayload, InvoiceRecord } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
