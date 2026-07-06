import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  /**
   * Specify your server-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars.
   *
   * Module vars are optional so the template builds before you configure a module.
   * Delete a module's block when you delete the module.
   */
  server: {
    DATABASE_URL: z.string().url(),
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),

    // [module: saas + shop] Stripe
    STRIPE_SECRET_KEY: z.string().optional(),
    STRIPE_WEBHOOK_SECRET: z.string().optional(),

    // [spine] Supabase server-side (service role — never expose to the client)
    SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),

    // [spine] transactional email (Resend)
    RESEND_API_KEY: z.string().optional(),
    EMAIL_FROM: z.string().optional(),

    // [module: live] YouTube Data API v3 (live-broadcast resolution) +
    // shared password for posting comments (never for viewing)
    YOUTUBE_API_KEY: z.string().optional(),
    LIVE_COMMENTS_PASSWORD: z.string().optional(),

    // [spine] set to "1" to expose /debug outside `pnpm dev` (preview envs)
    DEBUG_PAGE: z.string().optional(),
  },

  /**
   * Specify your client-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars. To expose them to the client, prefix them with
   * `NEXT_PUBLIC_`.
   */
  client: {
    // [spine] Supabase auth/data
    NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional(),

    // [module: saas + shop] Stripe
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string().optional(),

    // [module: live] YouTube channel to resolve live broadcasts for
    NEXT_PUBLIC_LIVE_CHANNEL_ID: z.string().optional(),

    // [spine] canonical site URL (used in auth redirects + metadata)
    NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
  },

  /**
   * You can't destruct `process.env` as a regular object in the Next.js edge runtimes (e.g.
   * middlewares) or client-side so we need to destruct manually.
   */
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    NODE_ENV: process.env.NODE_ENV,
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
    STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    EMAIL_FROM: process.env.EMAIL_FROM,
    YOUTUBE_API_KEY: process.env.YOUTUBE_API_KEY,
    LIVE_COMMENTS_PASSWORD: process.env.LIVE_COMMENTS_PASSWORD,
    DEBUG_PAGE: process.env.DEBUG_PAGE,
    NEXT_PUBLIC_LIVE_CHANNEL_ID: process.env.NEXT_PUBLIC_LIVE_CHANNEL_ID,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  },
  /**
   * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially
   * useful for Docker builds.
   */
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  /**
   * Makes it so that empty strings are treated as undefined. `SOME_VAR: z.string()` and
   * `SOME_VAR=''` will throw an error.
   */
  emptyStringAsUndefined: true,
});
