// Time helpers. Anything based on "now" is only rendered after the page loads in the browser.

const EXCHANGES = [
  { id: "lse", name: "London", tz: "Europe/London", open: 8 * 60, close: 16 * 60 + 30 },
  { id: "nyse", name: "New York", tz: "America/New_York", open: 9 * 60 + 30, close: 16 * 60 },
  { id: "tse", name: "Tokyo", tz: "Asia/Tokyo", open: 9 * 60, close: 15 * 60 + 30 },
];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const fmtCache = new Map();

function zoned(now, tz) {
  if (!fmtCache.has(tz)) {
    fmtCache.set(tz, new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }));
  }
  const p = Object.fromEntries(fmtCache.get(tz).formatToParts(new Date(now)).map((x) => [x.type, x.value]));
  return { wd: DAYS.indexOf(p.weekday), mins: Number(p.hour) * 60 + Number(p.minute) };
}

// Regular trading hours only (ignores bank holidays).
export function marketStatuses(now) {
  return EXCHANGES.map((ex) => {
    const { wd, mins } = zoned(now, ex.tz);
    const weekday = wd >= 1 && wd <= 5;
    if (weekday && mins >= ex.open && mins < ex.close) return { ...ex, open: true, minutes: ex.close - mins };
    if (weekday && mins < ex.open) return { ...ex, open: false, minutes: ex.open - mins };
    let d = 1;
    while ((wd + d) % 7 === 0 || (wd + d) % 7 === 6) d++;
    return { ...ex, open: false, minutes: d * 1440 - mins + ex.open };
  });
}

export function fmtDuration(m) {
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ${m % 60}m`;
  return `${Math.floor(h / 24)}d ${h % 24}h`;
}

export function timeAgo(iso, now) {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 45) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

const clockFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const dayFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", day: "numeric", month: "short" });
const secFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });

// Same output on the server and in the browser (fixed time zone), so safe to pre-render.
export const londonTime = (iso) => clockFmt.format(new Date(iso));
export const londonDay = (iso) => dayFmt.format(new Date(iso));
export const londonClock = (now) => secFmt.format(new Date(now));

const zoneFmts = new Map();
function zoneFmt(zone, hour12, seconds) {
  const key = `${zone}|${hour12}|${seconds}`;
  if (!zoneFmts.has(key)) {
    zoneFmts.set(key, new Intl.DateTimeFormat("en-GB", {
      timeZone: zone === "local" ? undefined : zone,
      hour: "2-digit", minute: "2-digit", second: seconds ? "2-digit" : undefined,
      hourCycle: hour12 ? "h12" : "h23",
    }));
  }
  return zoneFmts.get(key);
}

/** A story's time in the reader's chosen time zone (defaults match the pre-rendered London time). */
export const storyTime = (iso, zone = "Europe/London", hour12 = false) =>
  zone === "Europe/London" && !hour12 ? londonTime(iso) : zoneFmt(zone, hour12, false).format(new Date(iso));

export const clockTime = (now, zone = "Europe/London", hour12 = false) => zoneFmt(zone, hour12, true).format(new Date(now));

export const ZONE_LABEL = { "Europe/London": "London", "America/New_York": "New York", "Asia/Tokyo": "Tokyo", local: "Local" };

const longDate = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const dateline = (now) => longDate.format(new Date(now));
