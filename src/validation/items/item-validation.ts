import { z } from "zod";

import {
  ITEM_LIMITS,
  ITEM_TYPES,
  ITEM_TYPE_CONFIG,
} from "@/lib/items/item-types";

// Validates the create/edit form. Used in the browser (instant errors)
// and again on the server inside the actions (rule 3: never trust the browser).
export const itemFormSchema = z
  .object({
    type: z.enum(ITEM_TYPES),
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(
        ITEM_LIMITS.title,
        `Title must be at most ${ITEM_LIMITS.title} characters`,
      ),
    description: z
      .string()
      .trim()
      .max(
        ITEM_LIMITS.description,
        `Description must be at most ${ITEM_LIMITS.description} characters`,
      ),
    content: z
      .string()
      .max(
        ITEM_LIMITS.content,
        `Content must be at most ${ITEM_LIMITS.content} characters`,
      ),
    language: z
      .string()
      .trim()
      .max(
        ITEM_LIMITS.language,
        `Language must be at most ${ITEM_LIMITS.language} characters`,
      ),
    url: z.string().trim(),
  })
  // Rules that depend on the type, read from the same config the form uses
  // to decide which fields to show. Fields a type doesn't use are not checked.
  .superRefine((data, ctx) => {
    const { fields } = ITEM_TYPE_CONFIG[data.type];

    if (fields.content === "required" && data.content.trim() === "") {
      ctx.addIssue({
        code: "custom",
        path: ["content"],
        message: "Content is required",
      });
    }

    if (fields.url) {
      if (data.url === "") {
        ctx.addIssue({
          code: "custom",
          path: ["url"],
          message: "URL is required",
        });
      } else if (!z.httpUrl().safeParse(data.url).success) {
        ctx.addIssue({
          code: "custom",
          path: ["url"],
          message: "Enter a valid URL starting with http:// or https://",
        });
      }
    }
  });

export type ItemFormValues = z.infer<typeof itemFormSchema>;

// Item IDs are UUIDs (see `item.id` in the schema). Used by the delete and
// edit actions, which receive an ID from the browser.
export const itemIdSchema = z.uuid();
