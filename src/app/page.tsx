import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Dropship Platform</h1>
      <p className="max-w-md text-sm text-neutral-500">
        Phase 1 scaffold is ready. Store, admin, API, and auth routes will be built out in
        the phases that follow.
      </p>
      <div className="flex gap-3 text-sm">
        <Link href="/api/health" className="underline">
          API health check
        </Link>
      </div>
    </main>
  );
}
