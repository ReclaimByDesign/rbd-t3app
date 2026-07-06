import { redirect } from "next/navigation";

import { Badge } from "~/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { getUser } from "~/lib/supabase/server";
import { getTeamForUser, getTeamMembers } from "~/server/saas";

export const metadata = { title: "Team" };
export const dynamic = "force-dynamic";

/** [module: saas] Team members list. Invitation flow is left as an exercise —
 * the `invitations` table and `sendEmail` helper are already wired. */
export default async function TeamPage() {
  const user = await getUser();
  if (!user) redirect("/login?next=/dashboard/team");

  let members: Awaited<ReturnType<typeof getTeamMembers>> = [];
  let error: string | null = null;
  try {
    const membership = await getTeamForUser(user.id);
    if (membership) members = await getTeamMembers(membership.team.id);
  } catch {
    error = "Database unreachable — start Postgres and run `pnpm db:push`.";
  }

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Team</h1>
      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User ID</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((m) => (
              <TableRow key={m.id}>
                <TableCell className="font-mono text-xs">{m.userId}</TableCell>
                <TableCell>
                  <Badge variant={m.role === "owner" ? "default" : "secondary"}>
                    {m.role}
                  </Badge>
                </TableCell>
                <TableCell>{m.joinedAt.toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
            {members.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-muted-foreground">
                  No members yet — visit the dashboard overview to bootstrap
                  your team.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
