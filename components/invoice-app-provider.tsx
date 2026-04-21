"use client";

import {
  createContext,
  ReactNode,
  startTransition,
  useContext,
  useEffect,
  useState,
} from "react";

import { normalizeDraftExtraction, normalizeInvoiceRecord } from "@/lib/line-items";
import { mockInvoices } from "@/lib/mock-data";
import { ensurePersistableInvoiceRecord } from "@/lib/persistable-invoice";
import { DraftExtraction, InvoiceRecord, SessionState } from "@/lib/types";

const INVOICE_STORAGE_KEY = "billcurator:invoices";
const DRAFT_STORAGE_KEY = "billcurator:draft";

type SaveMode = "draft" | "archive";

interface InvoiceAppContextValue {
  invoices: InvoiceRecord[];
  draft: DraftExtraction | null;
  hydrated: boolean;
  source: "mock" | "database";
  session: SessionState;
  sessionReady: boolean;
  workspaceLocked: boolean;
  setDraft: (draft: DraftExtraction | null) => void;
  saveDraftAsInvoice: (draft: DraftExtraction, mode: SaveMode) => Promise<InvoiceRecord>;
  refreshInvoices: () => Promise<void>;
  refreshSession: () => Promise<SessionState>;
  signIn: (credentials: { username: string; password: string }) => Promise<SessionState>;
  signOut: () => Promise<SessionState>;
}

const InvoiceAppContext = createContext<InvoiceAppContextValue | null>(null);

function transformDraftToInvoice(draft: DraftExtraction, mode: SaveMode): InvoiceRecord {
  const now = new Date().toISOString();

  return normalizeInvoiceRecord({
    id: draft.id.replace(/^draft-/, "inv-"),
    vendorName: draft.vendorName,
    invoiceNumber: draft.invoiceNumber,
    invoiceDate: draft.invoiceDate,
    dueDate: draft.dueDate,
    category: draft.category,
    status: mode === "archive" ? "Verified" : "Draft",
    currency: "EUR",
    netAmount: draft.totalNet,
    taxAmount: draft.totalTax,
    grossAmount: draft.totalGross,
    confidence: draft.confidence,
    sourceType: draft.mimeType.startsWith("image/") ? "scan" : "upload",
    archived: mode === "archive",
    flagged: draft.issues.length > 2 || !draft.matched,
    notes: draft.notes,
    previewDataUrl: undefined,
    lineItems: draft.lineItems,
    createdAt: now,
    updatedAt: now,
  });
}

async function loadRemoteInvoices() {
  const response = await fetch("/api/invoices", { cache: "no-store" });

  if (!response.ok) {
    throw new Error("Failed to load invoices.");
  }

  return (await response.json()) as {
    source: "mock" | "database";
    invoices: InvoiceRecord[];
  };
}

async function loadSessionState() {
  const response = await fetch("/api/session", { cache: "no-store" });

  if (!response.ok) {
    throw new Error("Failed to load session status.");
  }

  return (await response.json()) as SessionState;
}

async function readSessionResponse(response: Response) {
  const payload = (await response.json().catch(() => null)) as
    | (SessionState & { message?: string })
    | { message?: string }
    | null;

  if (!response.ok) {
    throw new Error(payload?.message || "The session request failed.");
  }

  return payload as SessionState;
}

function readStoredInvoices() {
  const storedInvoices = window.localStorage.getItem(INVOICE_STORAGE_KEY);

  if (!storedInvoices) {
    return mockInvoices;
  }

  try {
    return (JSON.parse(storedInvoices) as InvoiceRecord[]).map(normalizeInvoiceRecord);
  } catch {
    return mockInvoices;
  }
}

export function InvoiceAppProvider({ children }: { children: ReactNode }) {
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(mockInvoices);
  const [draft, setDraftState] = useState<DraftExtraction | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [source, setSource] = useState<"mock" | "database">("mock");
  const [sessionReady, setSessionReady] = useState(false);
  const [session, setSession] = useState<SessionState>({
    authenticated: false,
    configured: false,
    provider: "legacy",
    protection: {
      database: false,
      extraction: false,
    },
  });

  useEffect(() => {
    const storedDraft = window.localStorage.getItem(DRAFT_STORAGE_KEY);

    setInvoices(readStoredInvoices());

    if (storedDraft) {
      try {
        setDraftState(normalizeDraftExtraction(JSON.parse(storedDraft) as DraftExtraction));
      } catch {
        setDraftState(null);
      }
    }

    setHydrated(true);
  }, []);

  const refreshInvoices = async () => {
    try {
      const payload = await loadRemoteInvoices();
      setSource(payload.source);

      startTransition(() => {
        setInvoices((current) => {
          if (payload.source === "database") {
            return payload.invoices.map(normalizeInvoiceRecord);
          }

          const stored = window.localStorage.getItem(INVOICE_STORAGE_KEY);
          if (stored) {
            try {
              return (JSON.parse(stored) as InvoiceRecord[]).map(normalizeInvoiceRecord);
            } catch {
              return current;
            }
          }

          return payload.invoices.map(normalizeInvoiceRecord);
        });
      });
    } catch {
      setSource("mock");
    }
  };

  const refreshSession = async () => {
    const nextSession = await loadSessionState();
    setSession(nextSession);
    setSessionReady(true);
    return nextSession;
  };

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    void refreshSession()
      .then((nextSession) => {
        if (!nextSession.protection.database || nextSession.authenticated || !nextSession.configured) {
          void refreshInvoices();
          return;
        }

        setSource("mock");
      })
      .catch(() => {
        setSource("mock");
        setSessionReady(true);
      });
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(INVOICE_STORAGE_KEY, JSON.stringify(invoices));
  }, [hydrated, invoices]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    if (draft) {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      return;
    }

    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  }, [draft, hydrated]);

  const setDraft = (nextDraft: DraftExtraction | null) => {
    setDraftState(nextDraft ? normalizeDraftExtraction(nextDraft) : null);
  };

  const saveDraftAsInvoice = async (nextDraft: DraftExtraction, mode: SaveMode) => {
    if (session.protection.database && (!session.configured || !session.authenticated)) {
      throw new Error("Sign in to save invoices to the secure workspace.");
    }

    const invoice = ensurePersistableInvoiceRecord(transformDraftToInvoice(nextDraft, mode));
    let persistedInvoice = normalizeInvoiceRecord(invoice);

    try {
      const response = await fetch("/api/invoices", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ invoice }),
      });

      if (!response.ok) {
        throw new Error("Invoice save failed.");
      }

      const payload = (await response.json()) as {
        source: "mock" | "database";
        invoice: InvoiceRecord;
      };

      setSource(payload.source);
      persistedInvoice = normalizeInvoiceRecord(payload.invoice);
    } catch (error) {
      if (!session.protection.database) {
        setSource("mock");
        setInvoices((current) => {
          const withoutOld = current.filter((item) => item.id !== persistedInvoice.id);
          return [persistedInvoice, ...withoutOld];
        });
        setDraftState(null);
        return persistedInvoice;
      }

      throw error;
    }

    setInvoices((current) => {
      const withoutOld = current.filter((item) => item.id !== persistedInvoice.id);
      return [persistedInvoice, ...withoutOld];
    });
    setDraftState(null);

    return persistedInvoice;
  };

  const signIn = async (credentials: { username: string; password: string }) => {
    if (session.provider !== "legacy") {
      throw new Error("Use /auth/login when Auth0 mode is enabled.");
    }

    const response = await fetch("/api/session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });

    const nextSession = await readSessionResponse(response);
    setSession(nextSession);

    if (nextSession.protection.database) {
      await refreshInvoices();
    }

    return nextSession;
  };

  const signOut = async () => {
    if (session.provider !== "legacy") {
      throw new Error("Use /auth/logout when Auth0 mode is enabled.");
    }

    const response = await fetch("/api/session", {
      method: "DELETE",
    });

    const nextSession = await readSessionResponse(response);
    setSession(nextSession);

    if (nextSession.protection.database) {
      setInvoices(readStoredInvoices());
      setSource("mock");
    }

    return nextSession;
  };

  return (
    <InvoiceAppContext.Provider
      value={{
        invoices,
        draft,
        hydrated,
        source,
        session,
        sessionReady,
        workspaceLocked:
          (session.protection.database || session.protection.extraction) &&
          (!session.configured || !session.authenticated),
        setDraft,
        saveDraftAsInvoice,
        refreshInvoices,
        refreshSession,
        signIn,
        signOut,
      }}
    >
      {children}
    </InvoiceAppContext.Provider>
  );
}

export function useInvoiceApp() {
  const context = useContext(InvoiceAppContext);

  if (!context) {
    throw new Error("useInvoiceApp must be used inside InvoiceAppProvider.");
  }

  return context;
}
