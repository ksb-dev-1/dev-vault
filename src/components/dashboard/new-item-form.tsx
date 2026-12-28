"use client";

import { useMemo } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";

import { CodeEditor } from "@/components/code-editor";
import { LanguageSelect } from "@/components/language-select";
import { FieldError, FieldGroup } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ItemType } from "@/generated/prisma/enums";
import {
  CONTENT_ITEM_TYPES,
  LANGUAGE_ITEM_TYPES,
  PRO_ITEM_TYPES,
  createNewItemFormSchema,
} from "@/validation/item-validation";
import type { NewItemFormValues } from "@/validation/item-validation";

import { Button } from "../ui/button";
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Field, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { DEFAULT_ITEM_TYPE, getItemType, itemTypes } from "./item-types";

type NewItemFormProps = {
  isPro: boolean;
  onSuccess: () => void;
};

export function NewItemForm({ isPro, onSuccess }: NewItemFormProps) {
  // React Hook Form 7 isn't compatible with the React Compiler; see
  // sign-up-form.tsx.
  "use no memo";

  const schema = useMemo(() => createNewItemFormSchema(isPro), [isPro]);

  const form = useForm<NewItemFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: DEFAULT_ITEM_TYPE,
      title: "",
      description: "",
      content: "",
      language: "",
      url: "",
    },
  });

  const selectedType = useWatch({ control: form.control, name: "type" });
  const selectedLanguage = useWatch({
    control: form.control,
    name: "language",
  });

  const {
    icon: SelectedIcon,
    color: selectedColor,
    label,
  } = getItemType(selectedType);

  function onSubmit() {
    // TODO: save the item, then close the dialog
    onSuccess();
  }

  return (
    <form
      className="grid gap-6"
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <SelectedIcon className={`size-5 ${selectedColor}`} />
          New item
        </DialogTitle>
        <DialogDescription>
          Add a snippet, prompt, command, note, link, file or image.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup>
        <Controller
          name="type"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Type</FieldLabel>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  // Keep what every type shares (title, description) and
                  // clear the type-specific fields and their errors.
                  const { title, description } = form.getValues();

                  form.reset({
                    type: value as ItemType,
                    title,
                    description,
                    content: "",
                    language: "",
                    url: "",
                  });
                }}
                name={field.name}
              >
                <SelectTrigger
                  id={field.name}
                  className="w-full"
                  aria-invalid={fieldState.invalid}
                  onBlur={field.onBlur}
                >
                  <SelectValue>
                    <SelectedIcon className={selectedColor} />
                    {label}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {itemTypes.map(({ value, label, icon: Icon, color }) => {
                      const locked = !isPro && PRO_ITEM_TYPES.includes(value);

                      return (
                        <SelectItem key={value} value={value} disabled={locked}>
                          <Icon className={color} />
                          {label}
                          {locked && (
                            <span className="ml-auto rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                              PRO
                            </span>
                          )}
                        </SelectItem>
                      );
                    })}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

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
                placeholder="e.g. Debounce hook"
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                Description{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Textarea
                {...field}
                value={field.value ?? ""}
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder="What is this for?"
                rows={2}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {LANGUAGE_ITEM_TYPES.includes(selectedType) && (
          <Controller
            name="language"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Language</FieldLabel>
                <LanguageSelect
                  id={field.name}
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        )}

        {selectedType === ItemType.link && (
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
                  placeholder="https://example.com"
                  autoComplete="off"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        )}

        {CONTENT_ITEM_TYPES.includes(selectedType) && (
          <Controller
            name="content"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Content</FieldLabel>
                <CodeEditor
                  value={field.value}
                  onChange={field.onChange}
                  language={
                    LANGUAGE_ITEM_TYPES.includes(selectedType)
                      ? selectedLanguage || "plaintext"
                      : "markdown"
                  }
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        )}
      </FieldGroup>

      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button type="submit">Save</Button>
      </DialogFooter>
    </form>
  );
}
