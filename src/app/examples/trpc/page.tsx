import { LatestPost } from "~/app/_components/post";
import { api, HydrateClient } from "~/trpc/server";

export const metadata = { title: "tRPC example" };
export const dynamic = "force-dynamic";

/**
 * [spine] The create-t3-app example, kept as a living reference for the tRPC +
 * Drizzle + React Query wiring. Requires a running database (`./start-database.sh`
 * then `pnpm db:push`). Delete this folder, `src/app/_components/post.tsx`, and
 * the `post` router once you have real routers.
 */
export default async function TrpcExamplePage() {
  const hello = await api.post.hello({ text: "from tRPC" });

  void api.post.getLatest.prefetch();

  return (
    <HydrateClient>
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-8 px-4 py-16">
        <h1 className="text-3xl font-bold tracking-tight">tRPC example</h1>
        <p className="text-center text-muted-foreground">
          End-to-end typesafe query: <code>post.hello</code> said{" "}
          <span className="font-medium text-foreground">
            “{hello.greeting}”
          </span>
        </p>
        <LatestPost />
      </main>
    </HydrateClient>
  );
}
