import { Clock, ExternalLink } from "lucide-react";

import { LiveCommentForm } from "~/components/live/comment-form";
import { YouTubeEmbed } from "~/components/live/youtube-embed";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { env } from "~/env";
import {
  isWithinLiveWindow,
  LIVE_WINDOW,
  listLiveComments,
  resolveLiveVideoId,
} from "~/server/live";

export const metadata = { title: "Live" };
export const dynamic = "force-dynamic";

/**
 * [module: live] Time-gated livestream + comments page, after
 * livestream.ukiahumc.org. ONE window (LIVE_WINDOW) gates both the video and
 * the comments; the video ID is resolved server-side, so viewers get either a
 * working embed or an honest "not live yet" card — never a broken iframe, and
 * never a sign-in prompt.
 */
export default async function LivePage() {
  const channelId = env.NEXT_PUBLIC_LIVE_CHANNEL_ID;
  const inWindow = isWithinLiveWindow();
  const videoId = inWindow ? await resolveLiveVideoId() : null;
  const comments = inWindow ? await listLiveComments().catch(() => []) : [];

  return (
    <section className="mx-auto grid max-w-4xl gap-8 px-4 py-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Live service</h1>
        <p className="text-muted-foreground">{LIVE_WINDOW.label}</p>
      </div>

      {!channelId && (
        <Card>
          <CardHeader>
            <CardTitle>Live module not configured</CardTitle>
            <CardDescription>
              Set <code>NEXT_PUBLIC_LIVE_CHANNEL_ID</code> and{" "}
              <code>YOUTUBE_API_KEY</code> in <code>.env</code> to enable
              server-side live-broadcast resolution.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {channelId && !inWindow && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="size-5" /> We&apos;re not live right now
            </CardTitle>
            <CardDescription>
              Join us {LIVE_WINDOW.label}. Past services are on our YouTube
              channel.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <a
                href={`https://www.youtube.com/channel/${channelId}`}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink className="size-4" /> Visit our channel
              </a>
            </Button>
          </CardContent>
        </Card>
      )}

      {channelId && inWindow && videoId && <YouTubeEmbed videoId={videoId} />}

      {channelId && inWindow && !videoId && (
        <Card>
          <CardHeader>
            <CardTitle>The stream is starting soon</CardTitle>
            <CardDescription>
              We&apos;re in the service window but the broadcast hasn&apos;t
              been indexed yet — this page refreshes the check every minute, or
              watch directly on YouTube.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <a
                href={`https://www.youtube.com/channel/${channelId}/live`}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink className="size-4" /> Open on YouTube
              </a>
            </Button>
          </CardContent>
        </Card>
      )}

      {inWindow && (
        <>
          <LiveCommentForm />
          {comments.length > 0 && (
            <div className="grid gap-3">
              <h2 className="text-xl font-semibold">Comments</h2>
              {comments.map((c) => (
                <Card key={c.id}>
                  <CardContent className="pt-6">
                    <p className="text-sm font-medium">
                      {c.firstName} {c.lastName}
                    </p>
                    <p className="text-sm text-muted-foreground">{c.message}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
