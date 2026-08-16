import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "@/db/schema";

/** Neon HTTP driver ignores Postgres wire options like channel_binding. */
export const toNeonHttpUrl = (url: string): string => {
  try {
    const parsed = new URL(url);
    parsed.searchParams.delete("channel_binding");
    return parsed.toString();
  } catch {
    return url;
  }
};

export const isRetryableDbError = (error: unknown): boolean => {
  const parts: string[] = [];
  let current: unknown = error;
  for (let depth = 0; depth < 5 && current; depth += 1) {
    if (current instanceof Error) {
      parts.push(current.name, current.message);
      current = current.cause;
    } else {
      parts.push(String(current));
      break;
    }
  }
  return /fetch failed|Error connecting|ECONNRESET|ETIMEDOUT|UND_ERR|ConnectTimeout/i.test(
    parts.join(" "),
  );
};

export const withDbRetry = async <T>(
  run: () => Promise<T>,
  attempts = 4,
): Promise<T> => {
  let last: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      last = error;
      if (!isRetryableDbError(error) || attempt === attempts) {
        throw error;
      }
      await new Promise((resolve) => {
        setTimeout(resolve, 400 * 2 ** (attempt - 1));
      });
    }
  }
  throw last;
};

function createDb(url: string) {
  return drizzle(
    neon(url, {
      fetchOptions: { cache: "no-store" },
    }),
    { schema },
  );
}

let db: ReturnType<typeof createDb> | undefined;
let connectedUrl: string | undefined;

export const getDb = () => {
  const raw = process.env.DATABASE_URL;
  if (!raw) {
    throw new Error("DATABASE_URL is not set");
  }

  const url = toNeonHttpUrl(raw);
  if (!db || connectedUrl !== url) {
    connectedUrl = url;
    db = createDb(url);
  }
  return db;
};

export const isDatabaseConfigured = () => Boolean(process.env.DATABASE_URL);
