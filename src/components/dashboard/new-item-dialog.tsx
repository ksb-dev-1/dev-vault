"use client";

import { useState } from "react";

import { Plus } from "lucide-react";

import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

import { Button } from "../ui/button";
import { NewItemForm } from "./new-item-form";

type NewItemDialogProps = {
  isPro: boolean;
};

export function NewItemDialog({ isPro }: NewItemDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button aria-label="New Item" />}>
        <Plus />
        <span className="hidden md:inline">New Item</span>
      </DialogTrigger>

      <DialogContent className="sm:max-w-xl">
        <NewItemForm isPro={isPro} onSuccess={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
