// TEMPORARY: fake items for building the UI (step 2a).
// Deleted in step 2c, when the dashboard reads real items from the database.
import type { Item } from "./item-types";

// Fills in every column the UI doesn't care about yet,
// so each sample below only lists the fields that matter.
function sample(
  fields: Partial<Item> & Pick<Item, "id" | "type" | "title">,
): Item {
  return {
    userId: "sample-user",
    description: null,
    content: null,
    language: null,
    url: null,
    fileUrl: null,
    filePublicId: null,
    fileName: null,
    fileSize: null,
    isFavorite: false,
    isPinned: false,
    isPublic: false,
    createdAt: new Date("2026-11-20"),
    updatedAt: new Date("2026-11-20"),
    ...fields,
  };
}

export const SAMPLE_ITEMS: Item[] = [
  sample({
    id: "1",
    type: "snippet",
    title: "useAuth Hook",
    description: "Custom authentication hook for React applications",
    language: "typescript",
    content: `import { useContext } from "react";
import { AuthContext } from "./AuthContext";

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}`,
    createdAt: new Date("2026-11-25"),
    updatedAt: new Date("2026-11-25"),
  }),
  sample({
    id: "2",
    type: "snippet",
    title: "Debounce function",
    description: "Delay a function until the user stops typing",
    language: "typescript",
    content: `export function debounce<T extends (...args: never[]) => void>(fn: T, ms: number) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}`,
    createdAt: new Date("2026-11-22"),
    updatedAt: new Date("2026-11-22"),
  }),
  sample({
    id: "3",
    type: "command",
    title: "Start containers",
    description: "Run all services in the background",
    language: "bash",
    content: "docker compose up -d",
    createdAt: new Date("2026-11-24"),
    updatedAt: new Date("2026-11-24"),
  }),
  sample({
    id: "4",
    type: "command",
    title: "Undo last commit (keep changes)",
    language: "bash",
    content: "git reset --soft HEAD~1",
  }),
  sample({
    id: "5",
    type: "prompt",
    title: "Code review prompt",
    description: "Ask an AI to review a pull request",
    content:
      "Review this code for bugs, security issues and readability. List each problem with the line number and a suggested fix.",
    createdAt: new Date("2026-11-23"),
    updatedAt: new Date("2026-11-23"),
  }),
  sample({
    id: "6",
    type: "note",
    title: "Deploy checklist",
    content:
      "1. Run migrations\n2. Check env vars on the host\n3. Test Stripe webhook\n4. Smoke-test sign in",
    createdAt: new Date("2026-11-21"),
    updatedAt: new Date("2026-11-21"),
  }),
  sample({
    id: "7",
    type: "link",
    title: "React docs",
    description: "Official React documentation",
    url: "https://react.dev/learn",
    createdAt: new Date("2026-11-19"),
    updatedAt: new Date("2026-11-19"),
  }),
  sample({
    id: "8",
    type: "link",
    title: "Drizzle ORM docs",
    url: "https://orm.drizzle.team/docs/overview",
    content: "Good page on relations and db.query",
    createdAt: new Date("2026-11-18"),
    updatedAt: new Date("2026-11-18"),
  }),
];
