"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-lg px-6 py-24">
      <h1 className="text-xl font-semibold">
        This lookup couldn&apos;t be completed.
      </h1>
      <p className="mt-3 mb-6 text-sm text-muted-foreground">
        An unexpected server error occurred. Please try again.
      </p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
