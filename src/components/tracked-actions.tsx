"use client";

import { track } from "@vercel/analytics";
import { readCampaign } from "@/lib/campaign";
import type { ComponentProps } from "react";

type EventName =
  | "pack_download"
  | "wallpaper_download"
  | "wallpaper_view"
  | "newsletter_submit"
  | "newsletter_interaction"
  | "kofi_click"
  | "request_submit";

function record(
  event: EventName,
  properties: Record<string, string> = {}
) {
  // Tracking failures must never block downloads or forms.
  try {
    const campaign=readCampaign();
    track(event, campaign?{...properties,campaign}:properties);
  } catch {
    // Allow the visitor's action to continue normally.
  }
}

export function TrackedLink({
  event,
  item,
  children,
  ...props
}: ComponentProps<"a"> & {
  event: EventName;
  item?: string;
}) {
  return (
    <a
      {...props}
      onClick={() => record(event, item ? { item } : {})}
    >
      {children}
    </a>
  );
}

export function TrackedForm({
  event,
  children,
  ...props
}: ComponentProps<"form"> & {
  event: "newsletter_submit" | "request_submit";
}) {
  return (
    <form
      {...props}
      onSubmit={() => record(event)}
      onFocus={(e) => {
        if (
          event === "newsletter_submit" &&
          !e.currentTarget.contains(e.relatedTarget as Node | null)
        ) {
          record("newsletter_interaction");
        }
      }}
    >
      {children}
    </form>
  );
}
