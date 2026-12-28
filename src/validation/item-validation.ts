import { z } from "zod";

import { ItemType } from "@/generated/prisma/enums";

// Common validation
const baseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(100, "Title must be at most 100 characters"),

  description: z
    .string()
    .trim()
    .max(500, "Description must be at most 500 characters")
    .optional(),
});

// Content validation
const contentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Content is required")
    .max(5000, "Content must be at most 5000 characters"),
});

// Individual schemas
const languageSchema = z.object({
  language: z
    .string()
    .trim()
    .max(50, "Language must be at most 50 characters")
    .optional(),
});

export const snippetSchema = baseSchema.extend({
  type: z.literal("snippet"),
  ...contentSchema.shape,
  ...languageSchema.shape,
});

export const commandSchema = baseSchema.extend({
  type: z.literal("command"),
  ...contentSchema.shape,
  ...languageSchema.shape,
});

export const promptSchema = baseSchema.extend({
  type: z.literal("prompt"),
  ...contentSchema.shape,
});

export const noteSchema = baseSchema.extend({
  type: z.literal("note"),
  ...contentSchema.shape,
});

export const linkSchema = baseSchema.extend({
  type: z.literal("link"),
  url: z
    .string()
    .trim()
    .pipe(z.url({ protocol: /^https?$/, error: "Please enter a valid URL" })),
});

// Discriminated union
export const itemSchema = z.discriminatedUnion("type", [
  snippetSchema,
  commandSchema,
  promptSchema,
  noteSchema,
  linkSchema,
]);

export type ItemFormValues = z.infer<typeof itemSchema>;

// ========================================
// New item form
// ========================================
// Types that only Pro users can create.
export const PRO_ITEM_TYPES: ItemType[] = [ItemType.file, ItemType.image];

// Types that are written in the code editor and need content.
export const CONTENT_ITEM_TYPES: ItemType[] = [
  ItemType.snippet,
  ItemType.command,
  ItemType.prompt,
  ItemType.note,
];

// Types where the user picks the code language.
export const LANGUAGE_ITEM_TYPES: ItemType[] = [
  ItemType.snippet,
  ItemType.command,
];

// Checks the type, title, description, content, language and url the new item
// form has today.
// Always check again on the server before saving: anyone can skip the form.
export function createNewItemFormSchema(isPro: boolean) {
  return z
    .object({
      type: z.enum(ItemType),
      title: baseSchema.shape.title,
      description: baseSchema.shape.description,
      content: contentSchema.shape.content.or(z.literal("")),
      language: languageSchema.shape.language,
      // Empty for every type except links; checked in superRefine below.
      url: z.string().trim(),
    })
    .superRefine((values, ctx) => {
      if (!isPro && PRO_ITEM_TYPES.includes(values.type)) {
        ctx.addIssue({
          code: "custom",
          path: ["type"],
          message: "This type is available on the Pro plan",
        });
      }

      if (CONTENT_ITEM_TYPES.includes(values.type) && !values.content) {
        ctx.addIssue({
          code: "custom",
          path: ["content"],
          message: "Content is required",
        });
      }

      if (LANGUAGE_ITEM_TYPES.includes(values.type) && !values.language) {
        ctx.addIssue({
          code: "custom",
          path: ["language"],
          message: "Language is required",
        });
      }

      if (values.type === ItemType.link) {
        if (!values.url) {
          ctx.addIssue({
            code: "custom",
            path: ["url"],
            message: "URL is required",
          });
        } else if (!linkSchema.shape.url.safeParse(values.url).success) {
          ctx.addIssue({
            code: "custom",
            path: ["url"],
            message: "Please enter a valid URL (http:// or https://)",
          });
        }
      }
    });
}

export type NewItemFormValues = z.infer<
  ReturnType<typeof createNewItemFormSchema>
>;
