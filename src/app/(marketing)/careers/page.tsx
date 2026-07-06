import { MapPin } from "lucide-react";
import Link from "next/link";

import { Badge } from "~/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { formatSalary, listJobs } from "~/server/careers";

export const metadata = { title: "Careers" };
export const dynamic = "force-dynamic";

/** [module: careers] Jobs board — bordful's shape, Supabase-native. */
export default async function CareersPage() {
  let openings: Awaited<ReturnType<typeof listJobs>> = [];
  let dbReady = true;
  try {
    openings = await listJobs();
  } catch {
    dbReady = false;
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Careers</h1>
        <p className="text-muted-foreground">
          Open roles — served from the same Postgres as everything else.
        </p>
      </div>

      {!dbReady && (
        <p className="text-muted-foreground">
          Database unreachable — run <code>./start-database.sh</code>,{" "}
          <code>pnpm db:push</code>, then <code>pnpm db:seed</code> for sample
          roles.
        </p>
      )}
      {dbReady && openings.length === 0 && (
        <p className="text-muted-foreground">
          No open roles right now — run <code>pnpm db:seed</code> for samples.
        </p>
      )}

      <div className="grid gap-4">
        {openings.map((job) => {
          const salary = formatSalary(job);
          return (
            <Link key={job.id} href={`/careers/${job.slug}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle>{job.title}</CardTitle>
                    <div className="flex gap-2">
                      <Badge variant="secondary">{job.type}</Badge>
                      {job.department && (
                        <Badge variant="outline">{job.department}</Badge>
                      )}
                    </div>
                  </div>
                  <CardDescription className="flex items-center gap-3">
                    {job.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="size-3.5" /> {job.location}
                      </span>
                    )}
                    {salary && <span>{salary}</span>}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
