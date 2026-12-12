"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CopyButton({ value }: { value: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <span className="relative inline-flex shrink-0">
      <Button
        variant="ghost"
        size="icon"
        className="size-7 text-muted-foreground/60"
        aria-label={`Copy ${value}`}
        title="Copy value"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setStatus("copied");
          } catch {
            setStatus("error");
          }
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setStatus("idle"), 2_000);
        }}
      >
        {status === "copied" ? (
          <Check className="size-3.5! text-success" />
        ) : (
          <Copy className="size-3.5!" />
        )}
      </Button>
      <span
        role="status"
        className={
          status === "idle"
            ? "sr-only"
            : "absolute right-0 bottom-full z-10 mb-1 whitespace-nowrap rounded border border-border bg-card px-2 py-1 text-xs shadow-sm"
        }
      >
        {status === "copied"
          ? "Copied!"
          : status === "error"
            ? "Couldn't copy. Select the value instead."
            : ""}
      </span>
    </span>
  );
}
