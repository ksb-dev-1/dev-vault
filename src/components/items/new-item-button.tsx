"use client";

import { useState } from "react";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

import { ItemFormDialog } from "./item-form-dialog";

// A small client component, so the top bar itself can stay a server component.
export function NewItemButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button className="ml-auto" onClick={() => setOpen(true)}>
        <Plus />
        <span className="hidden sm:inline">New Item</span>
      </Button>
      <ItemFormDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
