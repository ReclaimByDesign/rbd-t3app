"use client";

import { useState } from "react";

/**
 * [module: live] YouTube embed, adapted from livestream.ukiahumc.org's
 * YouTubeEmbed — with the fragile `embed/live_stream?channel=` fallback
 * removed. This component only ever embeds a concrete, server-resolved video
 * ID; the page decides what to render when nothing is live.
 *
 * Uses youtube-nocookie.com: viewers need no YouTube account or cookies
 * (the original's Windows/strict-third-party-cookie failure mode).
 */
export function YouTubeEmbed({
  videoId,
  title = "Livestream",
}: {
  videoId: string;
  title?: string;
}) {
  const [isLoaded, setIsLoaded] = useState(false);

  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;

  return (
    <div className="relative w-full">
      <div className="absolute top-4 left-4 z-10 flex items-center rounded-full bg-red-600 px-3 py-1 text-sm font-semibold text-white">
        <span className="mr-2 size-2 animate-pulse rounded-full bg-white" />
        LIVE
      </div>
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-muted">
          <p className="text-muted-foreground">Loading stream…</p>
        </div>
      )}
      <iframe
        src={embedUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="aspect-video w-full rounded-xl border-0"
        onLoad={() => setIsLoaded(true)}
      />
    </div>
  );
}
