import {
  Code,
  File,
  Image,
  LinkInterlocked,
  type LucideIcon,
  NotebookText,
  Sparkles,
  Terminal,
} from "lucide-react";

import { ItemType } from "@/generated/prisma/enums";

export const DEFAULT_ITEM_TYPE: ItemType = ItemType.snippet;

// Icons and colors match the sidebar links.
export const itemTypes: {
  value: ItemType;
  label: string;
  icon: LucideIcon;
  color: string;
}[] = [
  {
    value: ItemType.snippet,
    label: "Snippets",
    icon: Code,
    color: "text-blue-600 dark:text-blue-400",
  },
  {
    value: ItemType.prompt,
    label: "Prompts",
    icon: Sparkles,
    color: "text-violet-600 dark:text-violet-400",
  },
  {
    value: ItemType.command,
    label: "Commands",
    icon: Terminal,
    color: "text-orange-600 dark:text-orange-400",
  },
  {
    value: ItemType.note,
    label: "Notes",
    icon: NotebookText,
    color: "text-amber-600 dark:text-amber-400",
  },
  {
    value: ItemType.link,
    label: "Links",
    icon: LinkInterlocked,
    color: "text-emerald-600 dark:text-emerald-400",
  },
  {
    value: ItemType.file,
    label: "Files",
    icon: File,
    color: "text-cyan-600 dark:text-cyan-400",
  },
  {
    value: ItemType.image,
    label: "Images",
    icon: Image,
    color: "text-pink-600 dark:text-pink-400",
  },
];

export function getItemType(value: ItemType) {
  return itemTypes.find((type) => type.value === value) ?? itemTypes[0];
}
