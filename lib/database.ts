import "server-only";

import postgres from "postgres";

export const DATABASE_SCHEMA = "smart_bill_invoice_curator";

const databaseUrl =
  process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.SUPABASE_DB_URL;

declare global {
  var invoiceCuratorDatabaseClient: ReturnType<typeof postgres> | undefined;
}

function createDatabaseClient() {
  return postgres(databaseUrl as string, {
    max: 1,
    prepare: false,
  });
}

export function isDatabaseConfigured() {
  return Boolean(databaseUrl);
}

export function getDatabase() {
  if (!databaseUrl) {
    return null;
  }

  if (!globalThis.invoiceCuratorDatabaseClient) {
    globalThis.invoiceCuratorDatabaseClient = createDatabaseClient();
  }

  return globalThis.invoiceCuratorDatabaseClient;
}
