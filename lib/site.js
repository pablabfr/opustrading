import raw from "../config.json";

export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const site = {
  name: raw.siteName,
  shortName: raw.shortName,
  tagline: raw.tagline,
  url: raw.siteUrl.replace(/\/$/, ""),
  contactEmail: raw.contactEmail,
};

export const brokers = raw.brokers;
export const ads = raw.ads;
export const tickerTape = raw.tickerTape;
export const heroSymbols = raw.heroSymbols;
export const sourceCount = raw.feeds.length;
export const sourceNames = [...new Set(raw.feeds.map((f) => f.name))];
