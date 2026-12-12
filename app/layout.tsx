import type { Metadata } from "next";
import { Theme } from "@/components/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "DNS Explorer · A closer look at any domain",
  description:
    "Inspect DNS records for a single domain. A, AAAA, CNAME, MX, NS, TXT, SOA, and CAA in one clean view.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-svh font-sans antialiased">
        <Theme>{children}</Theme>
      </body>
    </html>
  );
}
