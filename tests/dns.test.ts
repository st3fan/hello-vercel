import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeAnswer, normalizeResult } from "../lib/dns";

test("preserves A and AAAA TTLs, including zero", () => {
  assert.deepEqual(
    normalizeAnswer({
      type: "A",
      data: [
        { address: "192.0.2.17", ttl: 0 },
        { address: "192.0.2.42", ttl: 301 },
      ],
    }),
    [
      { value: "192.0.2.17", attributes: { TTL: "0 s" } },
      { value: "192.0.2.42", attributes: { TTL: "301 s" } },
    ],
  );
  assert.deepEqual(
    normalizeAnswer({
      type: "AAAA",
      data: [{ address: "2001:db8::7", ttl: 62 }],
    }),
    [{ value: "2001:db8::7", attributes: { TTL: "62 s" } }],
  );
});

test("preserves independent CNAME and NS values", () => {
  assert.deepEqual(
    normalizeAnswer({ type: "CNAME", data: ["target.example.net"] }),
    [{ value: "target.example.net", attributes: {} }],
  );
  assert.deepEqual(
    normalizeAnswer({
      type: "NS",
      data: ["ns1.example.net", "ns2.example.org"],
    }),
    [
      { value: "ns1.example.net", attributes: {} },
      { value: "ns2.example.org", attributes: {} },
    ],
  );
});

test("sorts MX by numeric priority without mutating the answer", () => {
  const data = [
    { exchange: "backup.example.net", priority: 20 },
    { exchange: "", priority: 0 },
    { exchange: "mail.example.net", priority: 5 },
  ];
  assert.deepEqual(normalizeAnswer({ type: "MX", data }), [
    { value: ".", attributes: { Priority: "0" } },
    { value: "mail.example.net", attributes: { Priority: "5" } },
    { value: "backup.example.net", attributes: { Priority: "20" } },
  ]);
  assert.equal(data[0].priority, 20);
});

test("joins TXT chunks without spaces and preserves separate and empty records", () => {
  assert.deepEqual(
    normalizeAnswer({
      type: "TXT",
      data: [["v=spf1 ", "-all"], ["verify=", "abc"], [""]],
    }),
    [
      { value: "v=spf1 -all", attributes: {} },
      { value: "verify=abc", attributes: {} },
      { value: "", attributes: {} },
    ],
  );
});

test("keeps every SOA field in one record", () => {
  assert.deepEqual(
    normalizeAnswer({
      type: "SOA",
      data: {
        nsname: "ns.example.net",
        hostmaster: "admin.example.com",
        serial: 2026121201,
        refresh: 3600,
        retry: 600,
        expire: 604800,
        minttl: 60,
      },
    }),
    [
      {
        value: "ns.example.net",
        attributes: {
          "Responsible mailbox": "admin.example.com",
          Serial: "2026121201",
          Refresh: "3600 s",
          Retry: "600 s",
          Expire: "604800 s",
          "Minimum TTL": "60 s",
        },
      },
    ],
  );
});

test("preserves CAA flags, tags, and values without interpreting URLs", () => {
  assert.deepEqual(
    normalizeAnswer({
      type: "CAA",
      data: [
        { critical: 0, issue: "ca.example" },
        { critical: 128, type: "CAA", issuewild: ";" },
        { critical: 0, iodef: "https://report.example/incident" },
      ],
    }),
    [
      { value: "ca.example", attributes: { Flag: "0", Tag: "issue" } },
      { value: ";", attributes: { Flag: "128", Tag: "issuewild" } },
      {
        value: "https://report.example/incident",
        attributes: { Flag: "0", Tag: "iodef" },
      },
    ],
  );
});

test("distinguishes records, missing data, nonexistent names, and failures", () => {
  const records = [{ value: "192.0.2.4", attributes: { TTL: "60 s" } }];
  assert.deepEqual(
    normalizeResult("A", { status: "fulfilled", value: records }),
    { type: "A", status: "success", records },
  );
  assert.deepEqual(normalizeResult("TXT", { status: "fulfilled", value: [] }), {
    type: "TXT",
    status: "empty",
    records: [],
  });
  assert.deepEqual(
    normalizeResult("MX", { status: "rejected", reason: { code: "ENODATA" } }),
    { type: "MX", status: "empty", records: [] },
  );
  assert.deepEqual(
    normalizeResult("NS", {
      status: "rejected",
      reason: { code: "ENOTFOUND" },
    }),
    { type: "NS", status: "not-found", records: [] },
  );
  for (const code of [
    "ETIMEOUT",
    "ECANCELLED",
    "ESERVFAIL",
    "EREFUSED",
    "UNKNOWN",
  ]) {
    const result = normalizeResult("CAA", {
      status: "rejected",
      reason: { code, message: "private diagnostic" },
    });
    assert.equal(result.status, "error");
    assert.deepEqual(result.records, []);
    assert.ok(result.error);
    assert.ok(!result.error.includes("private diagnostic"));
    if (code === "ETIMEOUT" || code === "ECANCELLED")
      assert.match(result.error, /timed out/);
  }
});
