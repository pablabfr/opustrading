import fs from "node:fs";
import path from "node:path";
import HomeClient from "@/components/HomeClient";

// The news is baked into the page when the site is built, so it appears instantly.
// The browser then checks for fresh news every minute.
function loadNews() {
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "data", "news.json"), "utf8"));
    return { updated: raw.updated ?? null, briefing: raw.briefing ?? "", articles: Array.isArray(raw.articles) ? raw.articles : [] };
  } catch {
    return { updated: null, briefing: "", articles: [] };
  }
}

export default function Page() {
  return <HomeClient initialData={loadNews()} />;
}
