"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ArrowRight, Globe2, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function DomainForm({ domain }: { domain: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <form
      action="/"
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        const input = new FormData(event.currentTarget).get("domain") as string;
        startTransition(() => {
          if (input.trim() === domain) router.refresh();
          else
            router.push(`/?domain=${encodeURIComponent(input.trim())}`, {
              scroll: false,
            });
        });
      }}
    >
      <label
        htmlFor="domain"
        className="block text-xs font-medium text-muted-foreground"
      >
        Domain name
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Globe2 className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-muted-foreground" />
          <Input
            key={domain}
            id="domain"
            name="domain"
            defaultValue={domain}
            required
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Enter a domain, e.g. example.com"
            className="h-12 bg-background pl-11 font-mono text-sm shadow-xs"
            aria-describedby="domain-help"
          />
        </div>
        <Button type="submit" disabled={pending} className="h-12 px-6">
          {pending ? (
            <>
              <LoaderCircle className="animate-spin motion-reduce:animate-none" />{" "}
              Resolving…
            </>
          ) : (
            <>
              Resolve DNS <ArrowRight />
            </>
          )}
        </Button>
      </div>
      <span className="sr-only" role="status">
        {pending ? "Resolving DNS records…" : ""}
      </span>
    </form>
  );
}
