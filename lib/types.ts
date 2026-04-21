export type InvoiceStatus = "Verified" | "Pending Review" | "Draft" | "Flagged";
export type AuthMode = "auth0" | "legacy";
export type SessionProvider = AuthMode;
export type InvoiceCategory =
  | "Software"
  | "Utilities"
  | "Rent"
  | "Travel"
  | "Office Supplies"
  | "Professional Services"
  | "Shipping"
  | "Uncategorized";
export type ExtractionSource = "groq-vision" | "groq-text" | "demo";

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitNetAmount: number;
  netAmount: number;
  taxRate: number;
  grossAmount: number;
}

export interface InvoiceRecord {
  id: string;
  vendorName: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate?: string;
  category: InvoiceCategory;
  status: InvoiceStatus;
  currency: "EUR";
  netAmount: number;
  taxAmount: number;
  grossAmount: number;
  confidence: number;
  sourceType: "scan" | "upload";
  archived: boolean;
  flagged: boolean;
  notes?: string;
  previewDataUrl?: string;
  lineItems: InvoiceLineItem[];
  createdAt: string;
  updatedAt: string;
}

export interface DraftExtraction {
  id: string;
  fileName: string;
  mimeType: string;
  previewDataUrl?: string;
  source: ExtractionSource;
  confidence: number;
  vendorName: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate?: string;
  category: InvoiceCategory;
  currency: "EUR";
  notes?: string;
  issues: string[];
  lineItems: InvoiceLineItem[];
  totalNet: number;
  totalTax: number;
  totalGross: number;
  matched: boolean;
}

export interface InvoiceApiPayload {
  invoice: InvoiceRecord;
}

export interface InvoiceApiResponse {
  source: "database" | "mock";
  invoices: InvoiceRecord[];
}

export interface ExtractionApiResponse {
  draft: DraftExtraction;
}

export interface SessionState {
  authenticated: boolean;
  configured: boolean;
  protection: {
    database: boolean;
    extraction: boolean;
  };
  provider: SessionProvider;
  subject?: string;
  displayName?: string;
  email?: string;
  username?: string;
}
