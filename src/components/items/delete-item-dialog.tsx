"use client";

import { useState } from "react";

import { toast } from "sonner";

import { deleteItem } from "@/actions/items/delete-item";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Item } from "@/lib/items/item-types";

type DeleteItemDialogProps = {
  item: Item | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// An alert dialog, not a normal dialog: clicking outside does not close it,
// so the user has to choose Cancel or Delete on purpose.
export function DeleteItemDialog({
  item,
  open,
  onOpenChange,
}: DeleteItemDialogProps) {
  // True while the server is deleting: the buttons are disabled meanwhile,
  // so Delete can't be clicked twice.
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete(event: React.MouseEvent) {
    // The Delete button closes the dialog by default. Stop that, so the
    // dialog stays open (showing "Deleting…") until the server answers.
    event.preventDefault();
    if (!item) return;

    setIsDeleting(true);
    try {
      // Runs on the server (see actions/items/delete-item.ts).
      const result = await deleteItem(item.id);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success("Item deleted", { description: item.title });
      onOpenChange(false);
    } catch {
      // The request itself failed (e.g. no internet, or the server crashed).
      toast.error("Something went wrong. Please try again.");
    } finally {
      // Runs after success, error or crash alike.
      setIsDeleting(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this item?</AlertDialogTitle>
          <AlertDialogDescription>
            <span className="font-medium text-foreground">
              &ldquo;{item?.title}&rdquo;
            </span>{" "}
            will be permanently deleted. This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isDeleting}
            onClick={handleDelete}
          >
            {isDeleting ? "Deleting…" : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
