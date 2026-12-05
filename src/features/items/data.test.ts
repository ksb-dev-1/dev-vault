import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";

import { db } from "@/db";
import { item } from "@/db/schema";
import { PLAN_LIMITS } from "@/lib/plans";
import {
  cleanupTestUsers,
  createTestUser,
  giveSubscription,
} from "@/test/db-helpers";

import { LimitReachedError, createItemForUser } from "./data";
import type { ItemFormValues } from "./schemas";

// A valid snippet, as it arrives after Zod validation. Tests override fields.
function snippetInput(overrides: Partial<ItemFormValues> = {}): ItemFormValues {
  return {
    type: "snippet",
    title: "Test snippet",
    description: "",
    content: "console.log('hi')",
    language: "typescript",
    url: "",
    ...overrides,
  };
}

// Creates `count` items for a user, one after another.
async function createItems(userId: string, count: number) {
  for (let i = 0; i < count; i++) {
    await createItemForUser(userId, snippetInput({ title: `Item ${i + 1}` }));
  }
}

afterAll(async () => {
  await cleanupTestUsers();
  await db.$client.end();
});

describe("createItemForUser", () => {
  it("saves the item with the user as its owner", async () => {
    const userId = await createTestUser();

    const created = await createItemForUser(
      userId,
      snippetInput({ title: "useAuth Hook", description: "Auth hook" }),
    );

    expect(created.userId).toBe(userId);
    expect(created.type).toBe("snippet");
    expect(created.title).toBe("useAuth Hook");
    expect(created.description).toBe("Auth hook");
    expect(created.content).toBe("console.log('hi')");
    expect(created.language).toBe("typescript");

    // It's really in the database, not just returned.
    const [saved] = await db.select().from(item).where(eq(item.id, created.id));
    expect(saved.title).toBe("useAuth Hook");
  });

  it("saves empty optional fields as null", async () => {
    const userId = await createTestUser();

    const created = await createItemForUser(
      userId,
      snippetInput({ description: "", language: "" }),
    );

    expect(created.description).toBeNull();
    expect(created.language).toBeNull();
  });

  it("drops fields the type doesn't use", async () => {
    const userId = await createTestUser();

    // A note doesn't use language or url, even if they were filled in.
    const note = await createItemForUser(userId, {
      type: "note",
      title: "Deploy checklist",
      description: "",
      content: "Run migrations",
      language: "bash",
      url: "https://example.com",
    });
    expect(note.language).toBeNull();
    expect(note.url).toBeNull();

    // A link keeps its url, and its optional content can be empty.
    const link = await createItemForUser(userId, {
      type: "link",
      title: "React docs",
      description: "",
      content: "",
      language: "",
      url: "https://react.dev",
    });
    expect(link.url).toBe("https://react.dev");
    expect(link.content).toBeNull();
  });

  describe("plan limits", () => {
    const freeLimit = PLAN_LIMITS.free.items;

    it("lets a Free user create items up to the limit", async () => {
      const userId = await createTestUser();

      await createItems(userId, freeLimit);

      const rows = await db.select().from(item).where(eq(item.userId, userId));
      expect(rows).toHaveLength(freeLimit);
    });

    it("blocks a Free user from creating one more than the limit", async () => {
      const userId = await createTestUser();
      await createItems(userId, freeLimit);

      await expect(
        createItemForUser(userId, snippetInput({ title: "One too many" })),
      ).rejects.toThrow(LimitReachedError);

      // Nothing extra was saved.
      const rows = await db.select().from(item).where(eq(item.userId, userId));
      expect(rows).toHaveLength(freeLimit);
    });

    it("lets a Pro user (active subscription) go past the Free limit", async () => {
      const userId = await createTestUser();
      await giveSubscription(userId, "active");

      await createItems(userId, freeLimit + 1);

      const rows = await db.select().from(item).where(eq(item.userId, userId));
      expect(rows).toHaveLength(freeLimit + 1);
    });

    it("treats a cancelled subscription as Free", async () => {
      const userId = await createTestUser();
      await giveSubscription(userId, "canceled");
      await createItems(userId, freeLimit);

      await expect(
        createItemForUser(userId, snippetInput()),
      ).rejects.toThrow(LimitReachedError);
    });

    it("counts the limit per user", async () => {
      const fullUser = await createTestUser();
      const otherUser = await createTestUser();
      await createItems(fullUser, freeLimit);

      // fullUser is at the limit, but otherUser can still create.
      const created = await createItemForUser(otherUser, snippetInput());
      expect(created.userId).toBe(otherUser);
    });
  });
});
