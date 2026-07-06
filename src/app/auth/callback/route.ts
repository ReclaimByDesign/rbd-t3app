import { NextResponse } from "next/server";

import { createClient } from "~/lib/supabase/server";

/**
 * [spine] Supabase auth code exchange (email confirmation, OAuth, magic links).
 * Set this URL (`{SITE_URL}/auth/callback`) in the Supabase dashboard redirect list.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }
  return NextResponse.redirect(`${origin}/login?error=auth`);
}
