import { BASE, site } from "@/lib/site";

export const dynamic = "force-static";

// Lets people "Add to Home Screen" on their phone, so it opens like an app.
export default function manifest() {
  return {
    name: site.name,
    short_name: site.shortName,
    description: site.tagline,
    start_url: `${BASE}/`,
    scope: `${BASE}/`,
    display: "standalone",
    background_color: "#120f17",
    theme_color: "#120f17",
    icons: [{ src: `${BASE}/icon.svg`, sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
