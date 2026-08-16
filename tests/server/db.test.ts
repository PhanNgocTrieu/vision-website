import { describe, expect, it } from "vitest";

import { isRetryableDbError, toNeonHttpUrl, withDbRetry } from "@/lib/db";

describe("isRetryableDbError", () => {
  it("retries Neon HTTP fetch failures", () => {
    const nested = new Error("Failed query: select 1");
    nested.cause = new Error("Error connecting to database: TypeError: fetch failed");
    expect(isRetryableDbError(nested)).toBe(true);
  });

  it("does not retry permission errors", () => {
    expect(isRetryableDbError(new Error("FORBIDDEN"))).toBe(false);
  });
});

describe("toNeonHttpUrl", () => {
  it("strips channel_binding for the Neon HTTP driver", () => {
    const url =
      "postgresql://neondb_owner:secret@ep-example-pooler.c-5.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";
    const result = toNeonHttpUrl(url);
    expect(result).not.toContain("channel_binding");
    expect(result).toContain("sslmode=require");
    expect(result).toContain("ep-example-pooler");
  });
});

describe("withDbRetry", () => {
  it("returns after a transient failure", async () => {
    let calls = 0;
    const result = await withDbRetry(async () => {
      calls += 1;
      if (calls < 2) {
        throw new Error("Error connecting to database: TypeError: fetch failed");
      }
      return "ok";
    });
    expect(result).toBe("ok");
    expect(calls).toBe(2);
  });
});
