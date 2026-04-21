import { requireExtractionSession } from "@/lib/app-auth";
import { assertSameOrigin, enforceRateLimit, getClientAddress, handleRouteError, jsonNoStore, readJsonBody } from "@/lib/http";
import { extractInvoiceDraft } from "@/lib/groq";
import { ExtractionApiResponse } from "@/lib/types";
import { validateExtractPayload } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
