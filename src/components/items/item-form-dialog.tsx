"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { createItem } from "@/actions/items/create-item";
import { ActionButton } from "@/components/action-button";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  ITEM_TYPES,
  ITEM_TYPE_CONFIG,
  type Item,
  isFreeItemType,
} from "@/lib/items/item-types";
import { cn } from "@/lib/utils";
import {
  type ItemFormValues,
  itemFormSchema,
} from "@/validation/items/item-validation";

type ItemFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Given = edit this item. Missing = create a new one.
  item?: Item | null;
};

// One dialog for both "New item" and "Edit item".
export function ItemFormDialog({
  open,
  onOpenChange,
  item,
}: ItemFormDialogProps) {
  const isEdit = Boolean(item);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit item" : "New item"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Change the details of this item."
              : "Save a snippet, command, prompt, note or link."}
          </DialogDescription>
        </DialogHeader>

        {/* The dialog's content is removed when it closes, so the form starts
            fresh every time it opens. `key` also resets it if the item changes. */}
        <ItemForm
          key={item?.id ?? "new"}
          item={item}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function toFormValues(item?: Item | null): ItemFormValues {
  return {
    type: item && isFreeItemType(item.type) ? item.type : "snippet",
    title: item?.title ?? "",
    description: item?.description ?? "",
    content: item?.content ?? "",
    language: item?.language ?? "",
    url: item?.url ?? "",
  };
}

function ItemForm({
  item,
  onDone,
}: {
  item?: Item | null;
  onDone: () => void;
}) {
  const isEdit = Boolean(item);

  const form = useForm<ItemFormValues>({
    resolver: zodResolver(itemFormSchema),
    defaultValues: toFormValues(item),
  });

  // Re-renders the form when the type changes, so the right fields show.
  const type = useWatch({ control: form.control, name: "type" });
  const { fields } = ITEM_TYPE_CONFIG[type];
  const isCode = type === "snippet" || type === "command";

  async function onSubmit(values: ItemFormValues) {
    // Editing is saved in a later piece. For now only "New item" saves.
    if (isEdit) {
      toast.info("Not saved yet: editing comes in a later piece", {
        description: values.title,
      });
      onDone();
      return;
    }

    try {
      // Looks like a normal function call, but it runs on the server:
      // Next.js sends `values` there and brings the result back.
      const result = await createItem(values);

      if (!result.ok) {
        // Keep the dialog open, so nothing the user typed is lost.
        toast.error(result.error);
        return;
      }

      toast.success("Item saved", { description: values.title });
      onDone();
    } catch {
      // The request itself failed (e.g. no internet, or the server crashed).
      toast.error("Something went wrong. Please try again.");
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        {/* Type */}
        <Controller
          name="type"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="item-type">Type</FieldLabel>
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={isEdit}
              >
                <SelectTrigger
                  id="item-type"
                  className="w-full"
                  aria-invalid={fieldState.invalid}
                >
                  <SelectValue placeholder="Select a type" />
                </SelectTrigger>
                <SelectContent>
                  {ITEM_TYPES.map((t) => {
                    const {
                      label,
                      icon: Icon,
                      colorClass,
                    } = ITEM_TYPE_CONFIG[t];
                    return (
                      <SelectItem key={t} value={t}>
                        <Icon className={colorClass} aria-hidden />
                        {label}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Title */}
        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Title</FieldLabel>
              <Input
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder="e.g. useAuth Hook"
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Description */}
        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                Description <Optional />
              </FieldLabel>
              <Input
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder="What is it for?"
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* URL: links only */}
        {fields.url && (
          <Controller
            name="url"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>URL</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type="url"
                  aria-invalid={fieldState.invalid}
                  placeholder="https://..."
                  autoComplete="off"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        )}

        {/* Content */}
        <Controller
          name="content"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {type === "link" ? "Notes" : "Content"}
                {fields.content === "optional" && <Optional />}
              </FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                rows={isCode ? 10 : 6}
                spellCheck={!isCode}
                className={cn(isCode && "font-mono text-sm")}
                placeholder={
                  isCode ? "Paste your code here" : "Write it down here"
                }
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Language: snippets and commands only */}
        {fields.language && (
          <Controller
            name="language"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  Language <Optional />
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder={
                    type === "command" ? "e.g. bash" : "e.g. typescript"
                  }
                  autoComplete="off"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        )}
      </FieldGroup>

      <DialogFooter className="mt-6">
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </DialogClose>
        <ActionButton type="submit" loading={form.formState.isSubmitting}>
          {isEdit ? "Save changes" : "Create item"}
        </ActionButton>
      </DialogFooter>
    </form>
  );
}

function Optional() {
  return <span className="font-normal text-muted-foreground">(optional)</span>;
}
