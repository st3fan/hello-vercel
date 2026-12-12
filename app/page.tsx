import Link from "next/link";
import { Suspense } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Command,
  Network,
  ShieldCheck,
} from "lucide-react";
import { DomainForm } from "@/components/domain-form";
import {
  DnsResults,
  EmptyResults,
  ResultsSkeleton,
} from "@/components/dns-results";
import { ThemeToggle } from "@/components/theme";
import { validateDomain } from "@/lib/domain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ domain?: string | string[] }>;
}) {
  const params = await searchParams;
  const submitted = params.domain !== undefined;
  const input = typeof params.domain === "string" ? params.domain : "";
  const validation = submitted ? validateDomain(input) : null;
  const domain = validation?.valid ? validation.domain : input;

  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#domain"
        className="sr-only z-20 rounded bg-card p-3 focus:not-sr-only focus:absolute"
      >
        Skip to domain input
      </a>
      <header className="border-b border-border bg-card/70">
        <div className="mx-auto flex h-[76px] max-w-5xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="DNS Explorer home"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-foreground text-card">
              <Network className="size-[18px]" strokeWidth={1.8} />
            </span>
            <span className="text-[15px] font-semibold tracking-tight">
              DNS Explorer
              <span className="ml-2.5 hidden rounded border border-border px-1.5 py-0.5 font-mono text-[9px] font-normal tracking-normal text-muted-foreground sm:inline">
                v1.0
              </span>
            </span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pt-12 pb-14 sm:px-8 sm:pt-16">
        <div className="mb-9">
          <p className="mb-4 flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.13em] text-primary uppercase">
            <span className="size-1.5 rounded-full bg-primary" /> A little
            clarity for the internet
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.045em] sm:text-[40px] sm:leading-tight">
            A closer look at any domain.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            Explore DNS records in one place. No noise, just answers.
          </p>
        </div>

        <section
          aria-label="Domain lookup"
          className="mb-9 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
        >
          <DomainForm domain={domain} />
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px]">
            <span className="text-muted-foreground">Try a domain</span>
            {["example.com", "github.com", "cloudflare.com"].map((example) => (
              <Link
                key={example}
                prefetch={false}
                scroll={false}
                href={`/?domain=${example}`}
                className="group inline-flex items-center gap-1 rounded font-mono text-muted-foreground underline-offset-4 outline-none hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                {example}
                <ArrowUpRight className="size-2.5 opacity-50 group-hover:opacity-100" />
              </Link>
            ))}
          </div>
          <p id="domain-help" className="sr-only">
            Enter only a domain name, without a protocol or path. Queries are
            limited to the submitted domain.
          </p>
        </section>

        {validation && !validation.valid ? (
          <section
            role="alert"
            className="flex gap-3 rounded-xl border border-destructive/25 bg-destructive/5 p-5 text-sm"
          >
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
            <div>
              <h2 className="font-semibold">Check your domain name</h2>
              <p className="mt-1 leading-relaxed text-muted-foreground">
                {validation.error}
              </p>
            </div>
          </section>
        ) : validation?.valid ? (
          <Suspense key={validation.domain} fallback={<ResultsSkeleton />}>
            <DnsResults domain={validation.domain} />
          </Suspense>
        ) : (
          <EmptyResults />
        )}

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-[11px] leading-relaxed text-muted-foreground">
          <ShieldCheck className="size-3.5 shrink-0" />
          DNS queries only. We never connect to the addresses we find.
        </p>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-[10px] text-muted-foreground sm:px-8">
          <span className="flex items-center gap-1.5">
            <Command className="size-3" /> A small tool for a connected world.
          </span>
          <span className="font-mono">
            Built with Next.js · Resolved with Node.js
          </span>
        </div>
      </footer>
    </div>
  );
}
