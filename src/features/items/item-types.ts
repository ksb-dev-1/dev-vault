import {
  Code,
  File,
  Image as ImageIcon,
  Link2,
  type LucideIcon,
  Sparkles,
  SquareTerminal,
  StickyNote,
} from "lucide-react";

import type { item } from "@/db/schema";

// One row of the `item` table, as Drizzle returns it.
export type Item = typeof item.$inferSelect;

// The five types available on every plan. File and image (Pro) come later.
export const ITEM_TYPES = [
  "snippet",
  "command",
  "prompt",
  "note",
  "link",
] as const;

export type ItemType = (typeof ITEM_TYPES)[number];

// Every type the database allows, including the Pro-only file and image.
export type AnyItemType = Item["type"];

type ItemTypeConfig = {
  label: string;
  pluralLabel: string;
  icon: LucideIcon;
  colorClass: string;
  borderClass: string;
  // Which fields the form shows for this type, and whether content is required.
  fields: {
    content: "required" | "optional";
    language: boolean;
    url: boolean;
  };
};

// The single source of truth for how each type looks and which fields it uses.
// The sidebar, cards, drawer and form all read from here.
// It covers all 7 types so any item from the database can be displayed;
// the sidebar and form only offer the 5 in ITEM_TYPES for now.
export const ITEM_TYPE_CONFIG: Record<AnyItemType, ItemTypeConfig> = {
  snippet: {
    label: "Snippet",
    pluralLabel: "Snippets",
    icon: Code,
    colorClass: "text-blue-500",
    borderClass: "border-l-blue-500",
    fields: { content: "required", language: true, url: false },
  },
  command: {
    label: "Command",
    pluralLabel: "Commands",
    icon: SquareTerminal,
    colorClass: "text-orange-500",
    borderClass: "border-l-orange-500",
    fields: { content: "required", language: true, url: false },
  },
  prompt: {
    label: "Prompt",
    pluralLabel: "Prompts",
    icon: Sparkles,
    colorClass: "text-purple-500",
    borderClass: "border-l-purple-500",
    fields: { content: "required", language: false, url: false },
  },
  note: {
    label: "Note",
    pluralLabel: "Notes",
    icon: StickyNote,
    colorClass: "text-yellow-500",
    borderClass: "border-l-yellow-500",
    fields: { content: "required", language: false, url: false },
  },
  link: {
    label: "Link",
    pluralLabel: "Links",
    icon: Link2,
    colorClass: "text-green-500",
    borderClass: "border-l-green-500",
    fields: { content: "optional", language: false, url: true },
  },
  // Pro only. Display settings now; uploading comes with the Cloudinary feature.
  file: {
    label: "File",
    pluralLabel: "Files",
    icon: File,
    colorClass: "text-slate-500",
    borderClass: "border-l-slate-500",
    fields: { content: "optional", language: false, url: false },
  },
  image: {
    label: "Image",
    pluralLabel: "Images",
    icon: ImageIcon,
    colorClass: "text-pink-500",
    borderClass: "border-l-pink-500",
    fields: { content: "optional", language: false, url: false },
  },
};

// Max lengths, shared by the form now and the Zod schema in step 2b.
export const ITEM_LIMITS = {
  title: 100,
  description: 500,
  content: 50_000,
  language: 50,
} as const;

// True for the 5 types the form can create and edit.
export function isFreeItemType(type: AnyItemType): type is ItemType {
  return (ITEM_TYPES as readonly string[]).includes(type);
}
