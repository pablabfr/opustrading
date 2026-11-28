// Fetches market news from RSS feeds and has Claude summarise it.
// Writes public/data/news.json, which the website shows and re-checks every minute.
//
//   npm run fetch   (needs ANTHROPIC_API_KEY)
//   npm run demo    (no AI: real headlines only, for previewing the design)

import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import Parser from "rss-parser";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { CATEGORIES } from "../lib/categories.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");
const newsFile = path.join(publicDir, "data", "news.json");
const skippedFile = path.join(root, "data", "skipped.json");
const config = JSON.parse(await fs.readFile(path.join(root, "config.json"), "utf8"));

const hasKey = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
const DEMO = process.argv.includes("--demo") || !hasKey;
if (DEMO && !process.argv.includes("--demo")) {
  console.warn("No ANTHROPIC_API_KEY found: running in demo mode (headlines only, no AI summaries).");
}

const readJson = async (file, fallback) => {
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch {
    return fallback;
  }
};

// ---------- Fetch headlines ----------

const parser = new Parser({ timeout: 15000, headers: { "User-Agent": "Mozilla/5.0 (compatible; NewsDigestBot/1.0)" } });
const idFor = (link) => crypto.createHash("sha1").update(link).digest("hex").slice(0, 12);

async function fetchFeed(feed) {
  try {
    const parsed = await parser.parseURL(feed.url);
    return parsed.items
      .filter((item) => item.title && item.link && /^https:\/\//.test(item.link.trim()))
      .map((item) => ({
        id: idFor(item.link.trim()),
        title: item.title.replace(/\s+/g, " ").trim(),
        link: item.link.trim(),
        source: feed.name,
        published: new Date(item.isoDate || item.pubDate || Date.now()).toISOString(),
        // Only sent to the AI as context. Never published on the site.
        snippet: (item.contentSnippet || item.content || "").replace(/\s+/g, " ").trim().slice(0, 500),
      }));
  } catch (err) {
    console.warn(`  ! Could not read ${feed.name}: ${err.message}`);
    return [];
  }
}

async function fetchAll() {
  const results = await Promise.all(config.feeds.map(fetchFeed));
  const seen = new Set();
  return results.flat().filter((item) => {
    const key = item.title.toLowerCase();
    if (seen.has(item.id) || seen.has(key)) return false;
    seen.add(item.id);
    seen.add(key);
    return true;
  });
}

// ---------- AI summaries ----------

const ResultSchema = z.object({
  articles: z.array(
    z.object({
      id: z.string(),
      is_market_news: z.boolean(),
      tldr: z.string(),
      summary: z.string(),
      why_it_matters: z.string(),
      category: z.enum(Object.keys(CATEGORIES)),
      sentiment: z.enum(["positive", "negative", "neutral", "mixed"]),
      tickers: z.array(
        z.object({ symbol: z.string(), label: z.string(), effect: z.enum(["positive", "negative", "mixed", "neutral"]) })
      ),
    })
  ),
  briefing: z.string(),
});

const SYSTEM_PROMPT = `You write for a free stock-market news site read mostly by everyday UK investors and beginners.

Voice: write like an experienced business reporter at a British newspaper. Plain words, short sentences, specific facts. Sound like a person, not a press release. Avoid filler and hype words such as "amid", "navigate", "landscape", "robust", "delve", "crucial", "significant", "notably", "game-changer" and "in a move". No exclamation marks, no emoji.

For each news item you are given (headline + short snippet from the original publisher):
- is_market_news: true only if it is relevant to investors (markets, companies, the economy, interest rates, currencies, commodities, crypto). False for consumer advice, lifestyle, sport or general politics with no market angle.
- tldr: a one-line summary in the style of a phone notification summary. At most 14 words, telegraphic (you can drop "the" and "a"), with clauses separated by semicolons. Example: "Volkswagen disputes $1.2bn India tax bill; points to rivals' imports".
- summary: 1-2 sentences in plain English, written in your own words. Do not copy phrases from the snippet. Do not invent facts, numbers or quotes that are not in the headline or snippet.
- why_it_matters: one short sentence on why an investor might care, explaining any jargon.
- category: the single best fit.
- sentiment: the likely tone of the news for the companies or market involved.
- tickers: up to 3 stocks, indices, currencies or cryptocurrencies the story directly affects, as TradingView symbols in EXCHANGE:SYMBOL form (e.g. NASDAQ:AAPL, NYSE:JPM, LSE:BARC, LSE:BP., FX_IDC:GBPUSD, BITSTAMP:BTCUSD, TVC:UKOIL). label is the short display name (e.g. "Apple"). effect is whether this news is good, bad, mixed or neutral for that company or asset, based only on the news itself (not a price prediction). Only include a symbol you are confident is correct; an empty list is fine.

Also write "briefing": a 3-4 sentence overview of the main market themes across ALL the headlines provided (new and recent), written like the opening of a newspaper's markets column.

Rules: this is news, never advice. Never tell readers to buy, sell or hold anything, never predict prices, and never say something is a good or bad investment. Keep the tone neutral and factual. Use British English.`;

async function summarise(items, recentTitles) {
  const client = new Anthropic();
  const response = await client.beta.messages.parse({
    model: config.ai.model,
    max_tokens: 16000,
    output_config: { effort: config.ai.effort, format: betaZodOutputFormat(ResultSchema) },
    // If the model declines a request, the API retries it on a suitable fallback model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: JSON.stringify({
          new_items: items.map(({ id, title, source, snippet }) => ({ id, title, source, snippet })),
          other_recent_headlines: recentTitles,
        }),
      },
    ],
  });

  console.log(`  AI used ${response.usage.input_tokens} input + ${response.usage.output_tokens} output tokens.`);
  if (response.stop_reason === "refusal") {
    console.warn(`  ! AI declined this batch (${response.stop_details?.category ?? "no category"}).`);
    return null;
  }
  if (!response.parsed_output) {
    console.warn(`  ! AI reply could not be read (stop reason: ${response.stop_reason}).`);
    return null;
  }
  return response.parsed_output;
}

// ---------- Run ----------

const existing = await readJson(newsFile, { updated: null, briefing: "", articles: [] });
const skipped = await readJson(skippedFile, []);
// Articles saved in demo mode are "pending": they still need an AI summary.
const known = new Set([...existing.articles.filter((a) => !a.pending).map((a) => a.id), ...skipped]);

console.log(`Fetching ${config.feeds.length} news feeds...`);
const fetched = await fetchAll();
const fresh = fetched
  .filter((a) => !known.has(a.id) && new Date(a.published).getTime() > Date.now() - 2 * 86400000)
  .sort((a, b) => b.published.localeCompare(a.published))
  .slice(0, config.ai.maxNewArticlesPerRun);
console.log(`  ${fetched.length} headlines found, ${fresh.length} need summaries.`);

let added = [];
let briefing = existing.briefing;
const stripSnippet = ({ snippet, ...rest }) => rest;

if (fresh.length && !DEMO) {
  console.log(`Asking ${config.ai.model} to summarise ${fresh.length} articles...`);
  const recentTitles = existing.articles
    .filter((a) => new Date(a.published).getTime() > Date.now() - 86400000)
    .slice(0, 30)
    .map((a) => a.title);
  try {
    const result = await summarise(fresh, recentTitles);
    if (result) {
      const byId = new Map(result.articles.map((r) => [r.id, r]));
      for (const item of fresh) {
        const ai = byId.get(item.id);
        if (!ai) continue; // not returned: try again next run
        if (!ai.is_market_news) {
          skipped.push(item.id);
          continue;
        }
        added.push({
          ...stripSnippet(item),
          tldr: ai.tldr,
          summary: ai.summary,
          why_it_matters: ai.why_it_matters,
          category: ai.category,
          sentiment: ai.sentiment,
          tickers: ai.tickers.filter((t) => /^[A-Za-z0-9_.:!-]{1,40}$/.test(t.symbol)).slice(0, 3),
        });
      }
      if (result.briefing) briefing = result.briefing;
    }
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) console.error("  ! Your Anthropic API key was rejected.");
    else if (err instanceof Anthropic.RateLimitError) console.error("  ! Rate limited by the AI service: will retry next run.");
    else if (err instanceof Anthropic.APIError) console.error(`  ! AI service error ${err.status}: ${err.message}`);
    else throw err;
  }
} else if (fresh.length && DEMO) {
  // Demo mode only adds brand-new headlines; it never blanks out stories that already have content.
  const existingIds = new Set(existing.articles.map((a) => a.id));
  added = fresh
    .filter((a) => !existingIds.has(a.id))
    .map((a) => ({ ...stripSnippet(a), pending: true, tldr: "", summary: "", why_it_matters: "", category: "", sentiment: "", tickers: [] }));
}

// Newest version of each article wins (so pending ones get replaced once summarised).
const cutoff = Date.now() - config.maxArticleAgeDays * 86400000;
const byId = new Map();
for (const a of [...added, ...existing.articles]) if (!byId.has(a.id)) byId.set(a.id, a);
const articles = [...byId.values()]
  .filter((a) => new Date(a.published).getTime() > cutoff)
  .sort((a, b) => b.published.localeCompare(a.published))
  .slice(0, config.maxArticlesKept);

await fs.mkdir(path.dirname(newsFile), { recursive: true });
await fs.mkdir(path.dirname(skippedFile), { recursive: true });
await fs.writeFile(newsFile, JSON.stringify({ updated: new Date().toISOString(), briefing, articles }));
await fs.writeFile(skippedFile, JSON.stringify(skipped.slice(-1500)));

// Files search engines and Google AdSense look for.
const base = config.siteUrl.replace(/\/$/, "");
await fs.writeFile(
  path.join(publicDir, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    ["/", "/about/", "/privacy/"].map((p) => `  <url><loc>${base}${p}</loc></url>`).join("\n") +
    `\n</urlset>\n`
);
await fs.writeFile(path.join(publicDir, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /account/\nSitemap: ${base}/sitemap.xml\n`);
if (config.ads.adsenseClient) {
  await fs.writeFile(path.join(publicDir, "ads.txt"), `google.com, ${config.ads.adsenseClient.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`);
}

console.log(`Done. ${added.length} articles added, ${articles.length} on the site.${DEMO ? " (demo: no AI summaries)" : ""}`);
