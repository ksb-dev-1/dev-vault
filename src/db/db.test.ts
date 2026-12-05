import { sql } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";

import { db } from "@/db";

// Checks that tests can reach the test database (DATABASE_URL from .env.test).
describe("test database", () => {
  afterAll(async () => {
    // Close the connection pool so Vitest can exit cleanly.
    await db.$client.end();
  });

  it("accepts a simple query", async () => {
    const result = await db.execute(sql`select 1 as ok`);
    expect(result.rows[0]).toEqual({ ok: 1 });
  });
});
