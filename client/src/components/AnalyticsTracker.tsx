import { useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

function getDeviceType() {
  if (typeof navigator === "undefined") return "unknown" as const;
  const agent = navigator.userAgent.toLowerCase();
  if (/tablet|ipad/.test(agent)) return "tablet" as const;
  if (/android|iphone|mobile/.test(agent)) return "mobile" as const;
  return "desktop" as const;
}

export default function AnalyticsTracker() {
  const [location] = useLocation();
  const track = trpc.analytics.track.useMutation();

  useEffect(() => {
    track.mutate({ eventType: "page_view", deviceType: getDeviceType() });
    // A page view is intentionally recorded once per route change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  return null;
}
