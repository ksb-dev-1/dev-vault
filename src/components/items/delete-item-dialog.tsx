"use client";

import { toast } from "sonner";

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
  function handleDelete() {
    // Step 2a: nothing is deleted yet. In step 2b this calls a server action.
    toast.info("Not deleted yet: deleting comes in step 2b", {
      description: item?.title,
    });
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
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={handleDelete}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
