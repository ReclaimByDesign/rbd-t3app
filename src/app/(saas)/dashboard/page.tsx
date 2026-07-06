import { redirect } from "next/navigation";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { getUser } from "~/lib/supabase/server";
import { ensureTeamForUser } from "~/server/saas";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

/** [module: saas] Overview — bootstraps the user's team on first visit. */
export default async function DashboardPage() {
  const user = await getUser();
  if (!user) redirect("/login?next=/dashboard");

  let teamName = "—";
  let plan = "Free";
  let dbError: string | null = null;
  try {
    const membership = await ensureTeamForUser(user.id, user.email ?? "user");
    teamName = membership.team.name;
    plan = membership.team.planName ?? "Free";
  } catch {
    dbError =
      "Database unreachable. Run ./start-database.sh and `pnpm db:push`, or point DATABASE_URL at Supabase Postgres.";
  }

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="text-sm text-muted-foreground">
          Signed in as {user.email}
        </p>
      </div>
      {dbError && (
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-base text-destructive">
              Database not ready
            </CardTitle>
            <CardDescription>{dbError}</CardDescription>
          </CardHeader>
        </Card>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Team</CardDescription>
            <CardTitle>{teamName}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Plan</CardDescription>
            <CardTitle>{plan}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Status</CardDescription>
            <CardTitle>Active</CardTitle>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
