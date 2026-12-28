"use client";

import Editor from "@monaco-editor/react";
import { useTheme } from "next-themes";

import { Skeleton } from "@/components/ui/skeleton";

type CodeEditorProps = {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  height?: number | string;
  readOnly?: boolean;
};

export function CodeEditor({
  value,
  onChange,
  language = "plaintext",
  height = 220,
  readOnly = false,
}: CodeEditorProps) {
  const { resolvedTheme } = useTheme();

  return (
    <div className="overflow-hidden rounded-md border border-input">
      <Editor
        height={height}
        language={language}
        value={value}
        onChange={(newValue) => onChange(newValue ?? "")}
        theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
        loading={<Skeleton className="w-full" style={{ height }} />}
        options={{
          readOnly,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          fontSize: 13,
          tabSize: 2,
          automaticLayout: true,
          padding: { top: 8, bottom: 8 },
        }}
      />
    </div>
  );
}
