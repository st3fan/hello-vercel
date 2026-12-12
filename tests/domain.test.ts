import assert from "node:assert/strict";
import { test } from "node:test";
import { validateDomain } from "../lib/domain";

test("normalizes whitespace, case, a trailing root dot, and international domains", () => {
  for (const [input, domain] of [
    ["  ExAmPlE.COM. \n", "example.com"],
    ["BÜCHER.de", "xn--bcher-kva.de"],
    ["my-subdomain.example.com", "my-subdomain.example.com"],
  ]) {
    assert.deepEqual(validateDomain(input), { valid: true, domain });
  }
});

test("rejects URLs, IPs, lists, single labels, and malformed hostnames", () => {
  for (const input of [
    "",
    "  ",
    "localhost",
    "https://example.com",
    "example.com/path",
    "example.com:53",
    "user@example.com",
    "example.com?x=y",
    "example.com#fragment",
    "example.com\\path",
    "127.0.0.1",
    "2001:db8::1",
    "[::1]",
    "127。0。0。1",
    "1.2.3",
    "example.com other.com",
    "example.com,other.com",
    "example..com",
    "example.com..",
    "-example.com",
    "example-.com",
    "_dns.example.com",
    "*.example.com",
    "example.123",
    "%65xample.com",
    "example\u0000.com",
  ]) {
    assert.equal(
      validateDomain(input).valid,
      false,
      `Accepted ${JSON.stringify(input)}`,
    );
  }
});

test("enforces DNS label and total length boundaries after IDN conversion", () => {
  assert.equal(validateDomain(`${"a".repeat(63)}.com`).valid, true);
  assert.equal(validateDomain(`${"a".repeat(64)}.com`).valid, false);
  const longest = [63, 63, 63, 61]
    .map((length) => "a".repeat(length))
    .join(".");
  assert.equal(longest.length, 253);
  assert.equal(validateDomain(longest).valid, true);
  assert.equal(validateDomain(`${longest}a`).valid, false);
  assert.equal(validateDomain(`${"ü".repeat(60)}.de`).valid, false);
});
