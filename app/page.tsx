import { Suspense } from "react";

import { ComparisonWorkspace } from "@/components/ComparisonWorkspace";

export default function Home() {
  return <Suspense fallback={<main className="min-h-screen bg-muted/30"><div className="mx-auto max-w-7xl px-4 py-10 text-sm text-muted-foreground">Preparing comparison workspace…</div></main>}><ComparisonWorkspace /></Suspense>;
}
