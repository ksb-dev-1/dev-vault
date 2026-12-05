import { formatDate } from "@/lib/format-date";
import { ITEM_TYPE_CONFIG, type Item } from "@/lib/items/item-types";
import { cn } from "@/lib/utils";

// One item in the list. No "use client": it only displays data,
// so it can render on the server (and inside a client component later).
export function ItemCard({ item }: { item: Item }) {
  const {
    icon: Icon,
    colorClass,
    borderClass,
    label,
  } = ITEM_TYPE_CONFIG[item.type];

  return (
    <article
      className={cn(
        "flex items-start gap-4 rounded-lg border border-l-4 bg-card p-4",
        borderClass,
      )}
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
        <Icon className={cn("size-5", colorClass)} aria-label={label} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate font-medium">{item.title}</h3>
        {item.description && (
          <p className="truncate text-sm text-muted-foreground">
            {item.description}
          </p>
        )}
      </div>

      <time
        dateTime={item.createdAt.toISOString()}
        className="shrink-0 text-xs text-muted-foreground"
      >
        {formatDate(item.createdAt)}
      </time>
    </article>
  );
}
