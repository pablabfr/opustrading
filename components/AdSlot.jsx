"use client";
import { useEffect, useRef } from "react";
import { ads } from "@/lib/site";

/** A Google AdSense unit. Shows a dashed placeholder until AdSense is set up in config.json. */
export default function AdSlot({ slot, variant = slot }) {
  const client = ads.adsenseClient;
  const id = ads.slots?.[slot];
  const pushed = useRef(false);

  useEffect(() => {
    if (!client || !id || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ad blocked */
    }
  }, [client, id]);

  if (client && id) {
    return (
      <div className={`ad ad-${variant}`}>
        <span className="ad-label">Advertisement</span>
        <ins className="adsbygoogle" style={{ display: "block" }} data-ad-client={client} data-ad-slot={id} data-ad-format="auto" data-full-width-responsive="true" />
      </div>
    );
  }
  if (client) return null; // Auto ads places ads by itself
  return (
    <div className={`ad ad-placeholder ad-${variant}`} aria-hidden="true">
      <span>Ad space</span>
    </div>
  );
}
