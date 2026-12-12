import { isIP } from "node:net";
import { domainToASCII } from "node:url";

export type DomainValidation =
  { valid: true; domain: string } | { valid: false; error: string };

export function validateDomain(input: string): DomainValidation {
  const trimmed = input.trim().replace(/\.$/, "");
  // Accept a hostname, never a URL, IP address, wildcard, or DNS search suffix.
  if (!trimmed || /[\s/:@?#\\%*]/u.test(trimmed) || isIP(trimmed)) {
    return {
      valid: false,
      error:
        "Enter a domain name, such as example.com. Leave out https://, paths, and IP addresses.",
    };
  }

  const domain = domainToASCII(trimmed).toLowerCase();
  const labels = domain.split(".");
  if (
    !domain ||
    domain.length > 253 ||
    labels.length < 2 ||
    isIP(domain) ||
    labels.some(
      (label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label),
    ) ||
    /^\d+$/.test(labels.at(-1)!)
  ) {
    return {
      valid: false,
      error:
        "That domain doesn't look right. Use at least two labels, each 1–63 characters, with letters, numbers, or hyphens.",
    };
  }

  return { valid: true, domain };
}
