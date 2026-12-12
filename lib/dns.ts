import { Resolver } from "node:dns/promises";
import type { CaaRecord, MxRecord, RecordWithTtl, SoaRecord } from "node:dns";
import { performance } from "node:perf_hooks";
import { validateDomain } from "./domain";

export const RECORD_TYPES = [
  "A",
  "AAAA",
  "CNAME",
  "MX",
  "NS",
  "TXT",
  "SOA",
  "CAA",
] as const;
export type RecordType = (typeof RECORD_TYPES)[number];

type Answers = {
  A: RecordWithTtl[];
  AAAA: RecordWithTtl[];
  CNAME: string[];
  MX: MxRecord[];
  NS: string[];
  TXT: string[][];
  SOA: SoaRecord;
  CAA: (CaaRecord & { type?: "CAA" })[];
};
type Answer = { [K in RecordType]: { type: K; data: Answers[K] } }[RecordType];
export type DnsRecord = { value: string; attributes: Record<string, string> };
export type RecordGroup = {
  type: RecordType;
  status: "success" | "empty" | "not-found" | "error";
  records: DnsRecord[];
  error?: string;
};

export function normalizeAnswer(answer: Answer): DnsRecord[] {
  switch (answer.type) {
    case "A":
    case "AAAA":
      return answer.data.map(({ address, ttl }) => ({
        value: address,
        attributes: { TTL: `${ttl} s` },
      }));
    case "CNAME":
    case "NS":
      return answer.data.map((value) => ({ value, attributes: {} }));
    case "MX":
      return [...answer.data]
        .sort((a, b) => a.priority - b.priority)
        .map(({ exchange, priority }) => ({
          // Node represents the root exchange in a null MX answer as "".
          value: exchange || ".",
          attributes: { Priority: String(priority) },
        }));
    case "TXT":
      // Chunks belong to one TXT record. Separate records remain separate.
      return answer.data.map((chunks) => ({
        value: chunks.join(""),
        attributes: {},
      }));
    case "SOA": {
      const soa = answer.data;
      return [
        {
          value: soa.nsname,
          attributes: {
            "Responsible mailbox": soa.hostmaster,
            Serial: String(soa.serial),
            Refresh: `${soa.refresh} s`,
            Retry: `${soa.retry} s`,
            Expire: `${soa.expire} s`,
            "Minimum TTL": `${soa.minttl} s`,
          },
        },
      ];
    }
    case "CAA":
      return answer.data.flatMap(({ critical, ...properties }) =>
        Object.entries(properties)
          .filter(([tag]) => tag !== "type")
          .map(([tag, value]) => ({
            value: String(value),
            attributes: { Flag: String(critical), Tag: tag },
          })),
      );
  }
}

export function normalizeResult(
  type: RecordType,
  result: PromiseSettledResult<DnsRecord[]>,
): RecordGroup {
  if (result.status === "fulfilled") {
    return {
      type,
      status: result.value.length ? "success" : "empty",
      records: result.value,
    };
  }
  const code: unknown = result.reason?.code;
  if (code === "ENODATA") return { type, status: "empty", records: [] };
  if (code === "ENOTFOUND") return { type, status: "not-found", records: [] };
  const error =
    code === "ETIMEOUT" || code === "ECANCELLED"
      ? "Query timed out. Try resolving again."
      : code === "ESERVFAIL"
        ? "The DNS server could not complete this query."
        : code === "EREFUSED"
          ? "The DNS server refused this query."
          : "This record type could not be resolved. Try again.";
  return { type, status: "error", records: [], error };
}

export async function lookupDomain(input: string) {
  const validated = validateDomain(input);
  if (!validated.valid) throw new Error(validated.error);
  const { domain } = validated;
  const start = performance.now();
  const resolver = new Resolver({ timeout: 2_000, tries: 1 });
  // A separate resolver per request lets the deadline cancel only this lookup.
  const deadline = setTimeout(() => resolver.cancel(), 3_000);
  try {
    const queries = RECORD_TYPES.map(async (type) => {
      switch (type) {
        case "A":
          return normalizeAnswer({
            type,
            data: await resolver.resolve4(domain, { ttl: true }),
          });
        case "AAAA":
          return normalizeAnswer({
            type,
            data: await resolver.resolve6(domain, { ttl: true }),
          });
        case "CNAME":
          return normalizeAnswer({
            type,
            data: await resolver.resolveCname(domain),
          });
        case "MX":
          return normalizeAnswer({
            type,
            data: await resolver.resolveMx(domain),
          });
        case "NS":
          return normalizeAnswer({
            type,
            data: await resolver.resolveNs(domain),
          });
        case "TXT":
          return normalizeAnswer({
            type,
            data: await resolver.resolveTxt(domain),
          });
        case "SOA":
          return normalizeAnswer({
            type,
            data: await resolver.resolveSoa(domain),
          });
        case "CAA":
          return normalizeAnswer({
            type,
            data: await resolver.resolveCaa(domain),
          });
      }
    });
    const results = await Promise.allSettled(queries);
    const groups = results.map((result, index) =>
      normalizeResult(RECORD_TYPES[index], result),
    );
    return {
      domain,
      groups,
      duration: Math.round(performance.now() - start),
      count: groups.reduce((count, group) => count + group.records.length, 0),
      notFound: groups.every((group) => group.status === "not-found"),
    };
  } finally {
    clearTimeout(deadline);
  }
}
