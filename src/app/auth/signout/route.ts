import { NextResponse } from "next/server";

import { createClient, isSupabaseConfigured } from "~/lib/supabase/server";

/** [spine] POST /auth/signout — sign out and bounce home. */
export async function POST(request: Request) {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  return NextResponse.redirect(new URL("/", request.url), { status: 302 });
}
