import { ArrowLeft, MapPin } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { formatSalary, getJobBySlug } from "~/server/careers";

export const dynamic = "force-dynamic";

/** [module: careers] Job detail page. */
export default async function JobPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const job = await getJobBySlug(slug).catch(() => null);
  if (!job) notFound();

  const salary = formatSalary(job);

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Link
        href="/careers"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> All roles
      </Link>
      <div className="mb-6 grid gap-3">
        <h1 className="text-3xl font-bold tracking-tight">{job.title}</h1>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <Badge variant="secondary">{job.type}</Badge>
          {job.department && <Badge variant="outline">{job.department}</Badge>}
          {job.location && (
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" /> {job.location}
            </span>
          )}
          {salary && <span>{salary}</span>}
        </div>
      </div>
      <div className="prose-neutral dark:prose-invert prose mb-8 max-w-none">
        {job.description.split(/\n\n+/).map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
      {job.applyUrl && (
        <Button asChild size="lg">
          <a href={job.applyUrl} target="_blank" rel="noreferrer">
            Apply for this role
          </a>
        </Button>
      )}
    </article>
  );
}
