# OpusTrading.news

Free, live, AI-explained stock market news, paid for by ads and broker affiliate links.

- **Built with React (Next.js)** as a fully static site: plain files, no server, loads instantly.
- **Live:** the AI news update runs every 15 minutes, and every visitor's page checks for new stories every minute and slides them in without a reload. Prices and charts are live from TradingView.
- **Free for everyone:** reading never needs an account. Optional free accounts let people save a watchlist of companies.
- **Looks:** a newspaper-style front page inspired by CNN and BBC (lead story, Top stories, Markets, Latest, "Most mentioned stocks"), in the reactbits.dev colour scheme. Apple's San Francisco font on Apple devices (Inter elsewhere), a slide-out menu with dropdowns, and calm motion.
- **Every story** has a one-line AI summary (styled like phone notification summaries), a "Why it matters" note, and the stocks it affects, each marked good, bad or mixed news, with live prices and a tap-to-open chart.
- **Settings page:** theme, accent colour, text size, compact layout, reduce motion, default section, hide topics or sources, AI summaries and prices on/off, refresh speed, watchlist alerts, time zone and clock format, account (password, sign out, delete), and ad privacy choices. Saved on the reader's device.
- **Pro tools:** a Market data panel (sector heatmap for the S&P 500, Nasdaq 100 and FTSE 100, top movers, an economic calendar and currency cross-rates), plus a terminal-style ticker search: press `/` or `Ctrl+K` anywhere, type any ticker and press Enter for its live chart.
- **Components inspired by [React Bits](https://reactbits.dev)** (Count Up, Spotlight Card, Pill Nav, Scroll Velocity, Fade Content), rewritten as lightweight versions so the site stays fast.
- **Installable:** people can "Add to Home Screen" on their phone and it opens like an app.

---

## How it's protected

No website can honestly be called unhackable, but this one is built so there's very little to attack:

| Risk | How it's handled |
|---|---|
| Hacking the server | There is no server. The site is static files on GitHub Pages. |
| Logging in with made-up details | Sign-in is handled by Supabase Auth. Wrong or made-up details are always rejected, with the same message whether the email exists or not, so nobody can probe for accounts. Repeated attempts are slowed down by both the page and Supabase. |
| Stolen passwords | Passwords are hashed by Supabase (we never see them). New accounts need at least 10 characters with a letter and a number, plus email confirmation. |
| Seeing other people's data | Database row-level security: each person can only read, add or delete **their own** watchlist rows, even with the public key. |
| Admin takeover | There is no admin role or admin page. Nothing in the site can bypass the database rules. The secret Supabase key is never used anywhere. |
| Injected scripts | React escapes all text, and a Content Security Policy blocks plugins, foreign form targets, `<base>` hijacking and any non-HTTPS code. |
| Your API keys leaking | The Anthropic key lives only in GitHub's encrypted secrets and is used on GitHub's servers, never in the website. |

Your job: use strong, unique passwords and turn on **two-factor authentication** for your GitHub, Supabase, Anthropic and domain accounts. Those accounts are the real keys to the site.

---

## What it costs

| Item | Cost |
|---|---|
| Hosting (GitHub Pages + Actions) | Free |
| Accounts database (Supabase free tier) | Free up to 50,000 monthly active users |
| AI summaries (`claude-opus-5-5`) | Roughly £35–£70 a month. You pay per new article, so updating every 15 minutes costs only a little more than hourly. |
| Domain `opustrading.news` | Usually around £20–£40 a year for `.news` domains (check the exact price at your registrar) |

Set a monthly spend limit in the Anthropic console so costs can't run away.

---

## Going live (one-time setup)

You'll need free accounts at **GitHub**, **Supabase** and **Anthropic**, plus the domain. Claude can walk you through each step.

### 1. GitHub (hosting + auto-updates)
1. Install [GitHub Desktop](https://desktop.github.com) and sign in.
2. **File → Add local repository** → choose this `opustrading` folder → create the repository → **Publish** (untick "Keep this code private").
3. In the repository on github.com: **Settings → Pages → Source: GitHub Actions**.

### 2. Anthropic (AI summaries)
1. At [console.anthropic.com](https://console.anthropic.com), add credit and create an API key.
2. GitHub repo → **Settings → Secrets and variables → Actions → Secrets → New secret**: name `ANTHROPIC_API_KEY`, value: your key.

### 3. Supabase (free accounts)
1. Create a project at [supabase.com](https://supabase.com) (choose the London region).
2. **SQL Editor → New query**: paste all of [supabase/setup.sql](supabase/setup.sql) and click **Run**.
3. **Authentication → Sign In / Providers → Email**: keep **Confirm email** on. Set minimum password length to 10 and require letters and digits.
4. **Authentication → URL Configuration**: Site URL `https://opustrading.news`. Add redirect URLs `https://opustrading.news/**` and `http://localhost:3000/**`.
5. **Project Settings → API Keys**: copy the **Project URL** and the **publishable** key (never the secret key).
6. GitHub repo → **Settings → Secrets and variables → Actions → Variables** (the Variables tab, not Secrets): add `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.

### 4. The domain
1. Buy `opustrading.news` from a registrar such as Cloudflare, Namecheap or Porkbun.
2. GitHub repo → **Settings → Pages → Custom domain**: enter `opustrading.news` and follow GitHub's DNS instructions. Tick **Enforce HTTPS** once it's available.

### 5. Launch
GitHub repo → **Actions → Update news → Run workflow**. About two minutes later the site is live, and it updates itself every 15 minutes from then on.

### 6. Money
- **Ads:** apply at [adsense.google.com](https://adsense.google.com). Once approved, put your `ca-pub-…` ID in `config.json` → `ads.adsenseClient` (switch on Auto ads, or add slot IDs). In AdSense **Privacy & messaging**, create the UK/EEA consent message.
- **Affiliates:** replace each `url` under `brokers` in `config.json` with your affiliate link: [Trading 212](https://affiliates.trading212.com/affiliate/signup), [eToro Partners](https://etoropartners.com) and [TradingView](https://www.tradingview.com/partner-program/). (Freetrade isn't listed: it has no public affiliate scheme, and its referral terms don't allow posting links publicly.)

---

## Working on it locally

```powershell
npm install
npm run demo     # fetch real headlines (no AI)
npm run build    # build the site into /out
npm start        # view it at http://localhost:3000
```

`npm run dev` gives live-reloading while editing. To test accounts locally, copy `.env.example` to `.env.local` and fill in your Supabase URL and publishable key.

| I want to… | Edit |
|---|---|
| Change name, tagline, contact email | `config.json` |
| Change news sources | `feeds` in `config.json` |
| Change AI model or update speed | `ai` in `config.json`; cron line in `.github/workflows/update-news.yml` |
| Change colours / fonts | `app/globals.css` (tokens at the top) |
| Change the hero, menus, cards | `components/Hero.jsx`, `Sidebar.jsx`, `Feed.jsx` |

**Note:** a few stories currently have preview summaries written by Claude from the real headlines, so you can judge the design. They're marked as pending, and the real AI rewrites them on its first run.

## Making it an app later
It already installs to phone home screens. For the App Store and Google Play, the usual next step is wrapping this same site with Capacitor, or building a React Native app that reads the same `news.json` feed and Supabase accounts.
