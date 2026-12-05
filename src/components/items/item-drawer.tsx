"use client";

import { ExternalLink, Pencil, Trash2 } from "lucide-react";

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
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-xl">
        {item && (
          <ItemDetails item={item} onEdit={onEdit} onDelete={onDelete} />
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
      <SheetHeader className="border-b">
        <div className="flex items-start gap-3 pr-8">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
            <Icon className={cn("size-5", colorClass)} aria-hidden />
          </div>
          <div className="min-w-0">
            <SheetTitle className="text-lg break-words">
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

        <div className="mt-3 flex gap-2">
          <Button variant="outline" size="sm" onClick={onEdit}>
            <Pencil />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-destructive"
            onClick={onDelete}
          >
            <Trash2 />
            Delete
          </Button>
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

        <Section title="Details">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
            <dt className="text-muted-foreground">Created</dt>
            <dd>{formatDate(item.createdAt)}</dd>
            <dt className="text-muted-foreground">Updated</dt>
            <dd>{formatDate(item.updatedAt)}</dd>
          </dl>
        </Section>
      </div>
    </>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {title}
      </h3>
      {children}
    </section>
  );
}
