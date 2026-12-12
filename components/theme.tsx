"use client";

import { useSyncExternalStore } from "react";
import { ThemeProvider, useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Theme({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </ThemeProvider>
  );
}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  return (
    <div
      className="flex items-center rounded-lg border border-border bg-card p-0.5"
      role="group"
      aria-label="Color theme"
    >
      {(
        [
          ["light", Sun, "Light theme"],
          ["system", Monitor, "System theme"],
          ["dark", Moon, "Dark theme"],
        ] as const
      ).map(([value, Icon, label]) => (
        <Button
          key={value}
          variant="ghost"
          size="icon"
          className="size-8 rounded-md aria-pressed:bg-muted aria-pressed:text-foreground"
          aria-pressed={mounted && theme === value}
          aria-label={label}
          title={label}
          onClick={() => setTheme(value)}
        >
          <Icon className="size-3.5!" />
        </Button>
      ))}
    </div>
  );
}
