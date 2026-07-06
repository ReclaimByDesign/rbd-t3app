"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { env } from "~/env";
import { db } from "~/server/db";
import { liveComments } from "~/server/db/schema";
import { isWithinLiveWindow } from "~/server/live";

const commentSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  message: z.string().min(1).max(2000),
  password: z.string(),
});

export interface PostCommentState {
  ok: boolean;
  error?: string;
}

/**
 * [module: live] Post a comment. Password gates POSTING only — viewing never
 * requires an account (the site's non-negotiable constraint). Checked
 * server-side against env, not a hardcoded string.
 */
export async function postLiveComment(
  _prev: PostCommentState,
  formData: FormData,
): Promise<PostCommentState> {
  if (!env.LIVE_COMMENTS_PASSWORD) {
    return { ok: false, error: "Comments are not configured on this site." };
  }
  if (!isWithinLiveWindow()) {
    return {
      ok: false,
      error: "Comments are only open during the service window.",
    };
  }

  const parsed = commentSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    message: formData.get("message"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, error: "All fields are required." };
  }
  if (parsed.data.password !== env.LIVE_COMMENTS_PASSWORD) {
    return { ok: false, error: "Invalid password." };
  }

  const { firstName, lastName, message } = parsed.data;
  await db.insert(liveComments).values({ firstName, lastName, message });
  revalidatePath("/live");
  return { ok: true };
}
