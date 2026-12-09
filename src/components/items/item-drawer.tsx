"use client";

import { useState } from "react";

import {
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  type LucideIcon,
  Pencil,
  Pin,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatDate } from "@/lib/format-date";
import { ITEM_TYPE_CONFIG, type Item } from "@/lib/items/item-types";
import { cn } from "@/lib/utils";

type ItemDrawerProps = {
  item: Item | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
};

// The side panel showing one item. It doesn't decide when to open:
// the parent (ItemsView) controls that through `open` and `onOpenChange`.
export function ItemDrawer({
  item,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: ItemDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {/* Full width on phones, at most 576px (max-w-xl) on bigger screens.
          Both need the same `data-[side=right]:` prefix as the Sheet's built-in
          w-3/4 and max-w-sm, so cn() replaces those instead of keeping both. */}
      <SheetContent className="gap-0 overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        {/* key: a different item = a fresh ItemDetails, so state like
            "Copied ✓" doesn't carry over from the previous item. */}
        {item && (
          <ItemDetails
            key={item.id}
            item={item}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function ItemDetails({
  item,
  onEdit,
  onDelete,
}: {
  item: Item;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { icon: Icon, colorClass, label } = ITEM_TYPE_CONFIG[item.type];
  const isCode = item.type === "snippet" || item.type === "command";

  return (
    <>
      <SheetHeader className="gap-4 border-b">
        <div className="flex items-start gap-3 pr-8">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted">
            <Icon className={cn("size-6", colorClass)} aria-hidden />
          </div>
          <div className="min-w-0">
            <SheetTitle className="text-lg wrap-break-word">
              {item.title}
            </SheetTitle>
            <div className="mt-1 flex flex-wrap gap-1.5">
              <Badge variant="secondary">{label}</Badge>
              {item.language && (
                <Badge variant="outline">{item.language}</Badge>
              )}
            </div>
          </div>
        </div>

        {/* One row of actions: quick actions on the left, Edit/Delete on the right */}
        <div className="flex flex-wrap items-center gap-1">
          {/* Saving favorites and pins comes in a later piece. For now the
              icon shows the current state and a click explains that. */}
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={item.isFavorite}
            className={cn(item.isFavorite && "text-yellow-500")}
            onClick={() => toast.info("Favorites come in a later piece")}
          >
            <Star className={cn(item.isFavorite && "fill-current")} />
            Favorite
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={item.isPinned}
            onClick={() => toast.info("Pins come in a later piece")}
          >
            <Pin className={cn(item.isPinned && "fill-current")} />
            Pin
          </Button>
          <CopyButton text={getCopyText(item)} />

          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={onEdit}>
              <Pencil />
              Edit
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Delete item"
              className="text-destructive hover:text-destructive"
              onClick={onDelete}
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      </SheetHeader>

      <div className="flex flex-col gap-6 p-4">
        <Section title="Description">
          {item.description ? (
            <SheetDescription className="text-foreground">
              {item.description}
            </SheetDescription>
          ) : (
            <SheetDescription>No description</SheetDescription>
          )}
        </Section>

        {item.url && (
          <Section title="URL">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm break-all text-primary underline-offset-4 hover:underline"
            >
              {item.url}
              <ExternalLink className="size-3.5 shrink-0" aria-hidden />
            </a>
          </Section>
        )}

        {item.content && (
          <Section title="Content">
            {isCode ? (
              <pre className="overflow-x-auto rounded-md bg-muted p-4 font-mono text-sm">
                <code>{item.content}</code>
              </pre>
            ) : (
              <p className="text-sm whitespace-pre-wrap">{item.content}</p>
            )}
          </Section>
        )}

        {/* A line between the item's own text and the info about it.
            Tags and Collections will go below this line later. */}
        <div className="border-t pt-6">
          <Section title="Details" icon={CalendarDays}>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Created</dt>
                <dd>{formatDate(item.createdAt, "long")}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Updated</dt>
                <dd>{formatDate(item.updatedAt, "long")}</dd>
              </div>
            </dl>
          </Section>
        </div>
      </div>
    </>
  );
}

// What Copy copies: the URL for links, the file's address for files and
// images, and the content for everything else.
function getCopyText(item: Item): string | null {
  if (item.type === "link") return item.url;
  if (item.type === "file" || item.type === "image") return item.fileUrl;
  return item.content;
}

// Copies `text` and shows a ✓ for 2 seconds.
function CopyButton({ text }: { text: string | null }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!text) {
      toast.error("Nothing to copy");
      return;
    }

    try {
      // The browser's clipboard. It only exists in the browser, which is
      // one reason this file is a client component.
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // e.g. the browser blocked clipboard access
      toast.error("Couldn't copy. Please try again.");
    }
  }

  return (
    <Button variant="ghost" size="sm" onClick={handleCopy}>
      {copied ? <Check /> : <Copy />}
      Copy
    </Button>
  );
}

// A titled block in the drawer. `icon` is optional: Details has one,
// Description and Content don't (same as the design).
function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon?: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
        {Icon && <Icon className="size-4" aria-hidden />}
        {title}
      </h3>
      {children}
    </section>
  );
}
