"use client";

import { Toaster } from "@/components/ui/sonner";

import { ThemeProvider } from "./theme-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
      {/* Renders every toast() call in the app. Inside ThemeProvider so toasts
          follow light/dark mode. */}
      <Toaster richColors position="bottom-right" />
    </ThemeProvider>
  );
}
