"use client";

import { useMemo } from "react";

import { useMonaco } from "@monaco-editor/react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type LanguageSelectProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  "aria-invalid"?: boolean;
};

// Lists every language Monaco supports. Monaco loads in the background the
// first time an editor or this select is shown, so the list is short until
// then (just the current value).
export function LanguageSelect({
  id,
  value,
  onChange,
  onBlur,
  "aria-invalid": ariaInvalid,
}: LanguageSelectProps) {
  const monaco = useMonaco();

  const languages = useMemo(() => {
    const all = (monaco?.languages.getLanguages() ?? []).map((language) => ({
      id: language.id,
      label: language.aliases?.[0] ?? language.id,
    }));

    if (value && !all.some((language) => language.id === value)) {
      all.push({ id: value, label: value });
    }

    return all.sort((a, b) => a.label.localeCompare(b.label));
  }, [monaco, value]);

  const selectedLabel = languages.find(
    (language) => language.id === value,
  )?.label;

  return (
    <Select
      value={value || null}
      onValueChange={(next) => next && onChange(next)}
      disabled={!monaco}
    >
      <SelectTrigger
        id={id}
        className="w-full"
        aria-invalid={ariaInvalid}
        onBlur={onBlur}
      >
        <SelectValue>
          {selectedLabel ?? (
            <span className="text-muted-foreground">
              {monaco ? "Select a language" : "Loading languages..."}
            </span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} className="max-h-72">
        <SelectGroup>
          {languages.map((language) => (
            <SelectItem key={language.id} value={language.id}>
              {language.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
