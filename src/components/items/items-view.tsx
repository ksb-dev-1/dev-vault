"use client";

import { useState } from "react";

import type { Item } from "@/lib/items/item-types";

import { DeleteItemDialog } from "./delete-item-dialog";
import { ItemCard } from "./item-card";
import { ItemDrawer } from "./item-drawer";
import { ItemFormDialog } from "./item-form-dialog";

// The interactive part of the list: it remembers which item is open.
// The server loads the items and passes them in as a prop.
export function ItemsView({ items }: { items: Item[] }) {
  // Two pieces of state instead of one, so the drawer keeps showing the item
  // while its close animation plays (the item is cleared only on the next open).
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  function openItem(item: Item) {
    setSelectedItem(item);
    setOpen(true);
  }

  // Close the drawer first, so only one panel is on screen at a time.
  function editSelectedItem() {
    setOpen(false);
    setEditOpen(true);
  }

  function deleteSelectedItem() {
    setOpen(false);
    setDeleteOpen(true);
  }

  return (
    <>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => openItem(item)}
              className="w-full rounded-lg text-left transition-colors outline-none hover:[&>article]:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <ItemCard item={item} />
            </button>
          </li>
        ))}
      </ul>

      <ItemDrawer
        item={selectedItem}
        open={open}
        onOpenChange={setOpen}
        onEdit={editSelectedItem}
        onDelete={deleteSelectedItem}
      />
      <ItemFormDialog
        item={selectedItem}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <DeleteItemDialog
        item={selectedItem}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  );
}
