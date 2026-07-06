import "server-only";

import { getDay, getHours, getMinutes } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { desc } from "drizzle-orm";

import { env } from "~/env";
import { db } from "~/server/db";
import { liveComments } from "~/server/db/schema";

/**
 * [module: live] Livestream embed + comments, after livestream.ukiahumc.org
 * (ReclaimByDesign/livestream.ukiahumc.org#2), with that issue's fixes baked in:
 *
 * 1. The live video ID is resolved SERVER-SIDE via YouTube Data API v3
 *    (`search.list?eventType=live`) instead of the flaky client-side
 *    `embed/live_stream?channel=` auto-resolver, which errors when nothing is
 *    live yet and under strict third-party-cookie browsers.
 * 2. ONE window config gates both the video and the comments — the two can't
 *    drift apart (the original had video 9:00–11:30 vs comments 9:00–13:00).
 * 3. The comments password comes from env, not a hardcoded string.
 */

/** Single source of truth for the live window. Clone-friendly: edit per site. */
export const LIVE_WINDOW = {
  /** 0 = Sunday … 6 = Saturday */
  day: 0,
  /** Window open, in minutes from midnight (9:00 AM). */
  startMinutes: 9 * 60,
  /** Window close, in minutes from midnight (1:00 PM). */
  endMinutes: 13 * 60,
  timeZone: "America/Los_Angeles",
  /** Shown on the closed-state card. */
  label: "Sundays 9:00 AM – 1:00 PM (Pacific)",
} as const;

export function isWithinLiveWindow(now: Date = new Date()) {
  const zoned = toZonedTime(now, LIVE_WINDOW.timeZone);
  if (getDay(zoned) !== LIVE_WINDOW.day) return false;
  const minutes = getHours(zoned) * 60 + getMinutes(zoned);
  return (
    minutes >= LIVE_WINDOW.startMinutes && minutes < LIVE_WINDOW.endMinutes
  );
}

interface YouTubeSearchResponse {
  items?: { id?: { videoId?: string } }[];
}

/**
 * Current live broadcast ID for the configured channel, or null when nothing
 * is live / the module is unconfigured. One `search.list` call costs 100
 * quota units; the 60 s fetch cache keeps a service window well inside the
 * free 10k/day quota.
 */
export async function resolveLiveVideoId(): Promise<string | null> {
  const channelId = env.NEXT_PUBLIC_LIVE_CHANNEL_ID;
  if (!channelId || !env.YOUTUBE_API_KEY) return null;

  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.searchParams.set("part", "id");
  url.searchParams.set("channelId", channelId);
  url.searchParams.set("eventType", "live");
  url.searchParams.set("type", "video");
  url.searchParams.set("maxResults", "1");
  url.searchParams.set("key", env.YOUTUBE_API_KEY);

  try {
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const data = (await res.json()) as YouTubeSearchResponse;
    return data.items?.[0]?.id?.videoId ?? null;
  } catch {
    return null;
  }
}

export async function listLiveComments(limit = 50) {
  return db
    .select()
    .from(liveComments)
    .orderBy(desc(liveComments.createdAt))
    .limit(limit);
}
