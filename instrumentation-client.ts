import posthog from "posthog-js";
import { isCaptureHost } from "@/lib/analytics/capture-host";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;

if (!token) {
  if (process.env.NODE_ENV === "development") {
    console.warn(
      "[PostHog] NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is not set — client events will not be captured.",
    );
  }
} else if (!isCaptureHost(window.location.hostname)) {
  if (process.env.NODE_ENV === "development") {
    console.warn(
      `[PostHog] ${window.location.hostname} is not the live site — client events will not be captured.`,
    );
  }
} else {
  posthog.init(token, {
    api_host: "/ingest",
    ui_host: "https://us.posthog.com",
    defaults: "2026-01-30",
    capture_exceptions: true,
    // Tells our own API routes who the player is, so server-side events join their person.
    tracing_headers: [window.location.hostname],
  });
}
