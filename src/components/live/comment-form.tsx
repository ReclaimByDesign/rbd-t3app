"use client";

import { useActionState } from "react";

import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";

import {
  postLiveComment,
  type PostCommentState,
} from "~/app/(marketing)/live/actions";

const initialState: PostCommentState = { ok: false };

/**
 * [module: live] Comment form, after livestream.ukiahumc.org's PrayerComments.
 * The shared password gates posting only; viewers never sign in.
 */
export function LiveCommentForm() {
  const [state, formAction, pending] = useActionState(
    postLiveComment,
    initialState,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Share a prayer or comment</CardTitle>
        <CardDescription>
          Posting requires the shared password from your bulletin — watching
          never does.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="firstName">First name</Label>
              <Input id="firstName" name="firstName" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="lastName">Last name</Label>
              <Input id="lastName" name="lastName" required />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="message">Message</Label>
            <Textarea id="message" name="message" rows={3} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Shared password</Label>
            <Input id="password" name="password" type="password" required />
          </div>
          {state.error && (
            <p className="text-sm text-destructive">{state.error}</p>
          )}
          {state.ok && (
            <p className="text-sm text-green-600">Thank you — posted.</p>
          )}
          <Button type="submit" disabled={pending}>
            {pending ? "Posting…" : "Post comment"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
