import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Clock3,
  Database,
  Globe2,
  Inbox,
  Network,
} from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  lookupDomain,
  RECORD_TYPES,
  type RecordGroup,
  type RecordType,
} from "@/lib/dns";

const recordInfo: Record<
  RecordType,
  { name: string; column: string; description: string }
> = {
  A: {
    name: "IPv4 address",
    column: "Address",
    description: "Maps a domain to an IPv4 address.",
  },
  AAAA: {
    name: "IPv6 address",
    column: "Address",
    description: "Maps a domain to an IPv6 address.",
  },
  CNAME: {
    name: "Canonical name",
    column: "Target",
    description: "Points a domain to another domain name.",
  },
  MX: {
    name: "Mail exchange",
    column: "Mail server",
    description: "Directs email to a domain's mail servers.",
  },
  NS: {
    name: "Name server",
    column: "Name server",
    description: "Identifies the authoritative name servers.",
  },
  TXT: {
    name: "Text record",
    column: "Value",
    description: "Stores verification, email policies, and other text.",
  },
  SOA: {
    name: "Start of authority",
    column: "Primary name server",
    description: "Describes the zone and its refresh settings.",
  },
  CAA: {
    name: "Certificate authority",
    column: "Value",
    description: "Specifies who may issue TLS certificates.",
  },
};

function RecordCard({ group }: { group: RecordGroup }) {
  const info = recordInfo[group.type];
  const attributeNames = Object.keys(group.records[0]?.attributes ?? {});
  return (
    <section
      aria-labelledby={`heading-${group.type}`}
      className="min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-xs"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <h3
            id={`heading-${group.type}`}
            className="min-w-11 rounded-md border border-primary/15 bg-primary/5 px-2 py-1 text-center font-mono text-xs font-semibold text-primary"
          >
            {group.type}
          </h3>
          <span className="text-sm font-medium">{info.name}</span>
        </div>
        <span
          className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
          aria-label={`${group.records.length} records`}
        >
          {group.records.length}
        </span>
      </div>
      {group.records.length > 0 ? (
        group.type === "SOA" ? (
          <dl className="divide-y divide-border px-5">
            {[
              [info.column, group.records[0].value],
              ...Object.entries(group.records[0].attributes),
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-4 py-2.5 text-xs"
              >
                <dt className="shrink-0 text-muted-foreground">{label}</dt>
                <dd className="flex min-w-0 items-center gap-2 text-right font-mono">
                  <span className="break-all">{value}</span>
                  <CopyButton value={value} />
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <table className="w-full table-fixed text-left text-xs">
            <caption className="sr-only">{info.description}</caption>
            <thead className="bg-muted/35 text-[10px] tracking-wider text-muted-foreground uppercase">
              <tr>
                <th scope="col" className="px-5 py-2.5 font-medium">
                  {info.column}
                </th>
                {attributeNames.map((name) => (
                  <th
                    key={name}
                    scope="col"
                    className="w-20 py-2.5 text-right font-medium"
                  >
                    {name}
                  </th>
                ))}
                <th scope="col" className="w-12">
                  <span className="sr-only">Copy value</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {group.records.map((record, index) => (
                <tr key={index} className="hover:bg-muted/30">
                  <td className="px-5 py-3 font-mono leading-relaxed break-all select-text">
                    {record.value || (
                      <span className="text-muted-foreground">
                        (empty string)
                      </span>
                    )}
                  </td>
                  {attributeNames.map((name) => (
                    <td
                      key={name}
                      className="py-3 text-right align-top font-mono text-muted-foreground break-all"
                    >
                      {record.attributes[name]}
                    </td>
                  ))}
                  <td className="py-2 pr-4 text-right align-top">
                    <CopyButton value={record.value} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      ) : (
        <div
          className={`flex min-h-24 items-center gap-2.5 px-5 py-5 text-xs ${group.status === "error" ? "text-destructive" : "text-muted-foreground"}`}
        >
          {group.status === "error" ? (
            <AlertCircle className="size-4 shrink-0" />
          ) : (
            <span className="size-1.5 shrink-0 rounded-full bg-muted-foreground/35" />
          )}
          {group.error ?? `No ${group.type} records found for this domain.`}
        </div>
      )}
    </section>
  );
}

export async function DnsResults({ domain }: { domain: string }) {
  const result = await lookupDomain(domain);
  const failures = result.groups.filter(
    (group) => group.status === "error",
  ).length;
  return (
    <div className="space-y-6" aria-label="DNS results">
      <section
        aria-label="Query summary"
        className="flex flex-col justify-between gap-5 rounded-xl border border-border bg-card px-5 py-5 sm:flex-row sm:items-center sm:px-6"
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background">
            <Globe2 className="size-[18px] text-muted-foreground" />
          </div>
          <div className="min-w-0">
            <p className="mb-1 text-[10px] font-medium tracking-[0.13em] text-muted-foreground uppercase">
              Query results
            </p>
            <h2 className="font-mono text-sm font-semibold break-all sm:text-base">
              {result.domain}
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-6 border-t border-border pt-4 sm:border-t-0 sm:pt-0">
          <div>
            <p className="mb-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Database className="size-3" /> Total records
            </p>
            <p className="font-mono text-lg font-medium">
              {result.count}
              <span className="ml-2 font-sans text-[11px] font-normal text-muted-foreground">
                across 8 types
              </span>
            </p>
          </div>
          <div className="h-9 w-px bg-border" />
          <div>
            <p className="mb-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Clock3 className="size-3" /> Query time
            </p>
            <p className="font-mono text-lg font-medium">
              {result.duration}
              <span className="ml-1 text-xs text-muted-foreground">ms</span>
            </p>
          </div>
        </div>
      </section>
      {result.notFound && (
        <div
          role="status"
          className="flex gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm"
        >
          <Inbox className="mt-0.5 size-4 shrink-0 text-destructive" />
          <div>
            <p className="font-medium">Domain not found</p>
            <p className="mt-1 text-muted-foreground">
              DNS reports that {result.domain} does not exist. Check the
              spelling and try again.
            </p>
          </div>
        </div>
      )}
      {failures > 0 && (
        <div
          role="status"
          className="flex gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
          <p>
            {failures === 8
              ? "The DNS queries could not be completed."
              : `${failures} record ${failures === 1 ? "type couldn't" : "types couldn't"} be resolved. Other results are shown below.`}{" "}
            <span className="text-muted-foreground">Try resolving again.</span>
          </p>
        </div>
      )}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">DNS records</h2>
        <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          {failures || result.notFound ? (
            <AlertCircle className="size-3.5" />
          ) : (
            <Check className="size-3.5 text-success" />
          )}
          {failures
            ? "Completed with errors"
            : result.notFound
              ? "No domain found"
              : "Lookup complete"}
        </span>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {result.groups.map((group) => (
          <RecordCard key={group.type} group={group} />
        ))}
      </div>
      <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
        Results reflect this server&apos;s DNS resolver. TTL is shown in seconds
        where available.
        <br />
        DNS records can change. Resolve again for a fresh lookup.
      </p>
    </div>
  );
}

export function ResultsSkeleton() {
  return (
    <div role="status" aria-label="Resolving DNS records" className="space-y-6">
      <span className="sr-only">Resolving DNS records…</span>
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-6">
        <Skeleton className="h-10 w-44" />
        <Skeleton className="h-10 w-36" />
      </div>
      <Skeleton className="h-4 w-28" />
      <div className="grid gap-4 lg:grid-cols-2">
        {RECORD_TYPES.map((type) => (
          <div
            key={type}
            className="rounded-xl border border-border bg-card p-5"
          >
            <Skeleton className="mb-6 h-5 w-32" />
            <Skeleton className="mb-3 h-3 w-4/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function EmptyResults() {
  return (
    <section
      aria-label="Get started"
      className="rounded-xl border border-dashed border-input bg-card/40 px-5 py-12 text-center sm:py-14"
    >
      <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl border border-border bg-card shadow-xs">
        <Network className="size-6 text-muted-foreground" strokeWidth={1.5} />
      </div>
      <h2 className="text-base font-semibold tracking-tight">
        Every domain has a story.
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Find out where it points, who handles its email,
        <br className="hidden sm:block" /> and how it all connects.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        {RECORD_TYPES.map((type) => (
          <span
            key={type}
            title={recordInfo[type].description}
            className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-[10px] text-muted-foreground"
          >
            {type}
          </span>
        ))}
      </div>
      <p className="mt-5 flex items-center justify-center gap-1 text-[11px] text-muted-foreground">
        Enter a domain above to get started <ArrowUpRight className="size-3" />
      </p>
    </section>
  );
}
