import { Inter } from "next/font/google";
import { ads, site } from "@/lib/site";
import { SETTINGS_BOOT_SCRIPT } from "@/lib/settings-boot";
import "./globals.css";

// On Apple devices the site uses Apple's own San Francisco font (via -apple-system).
// Everywhere else it uses Inter, the closest free match, bundled with the site for speed.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const dev = process.env.NODE_ENV === "development";

// Content Security Policy: blocks plugins, foreign <base> tags, form hijacking and any
// non-HTTPS code. Scripts/frames are limited to HTTPS so TradingView and Google ads work.
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https:${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  `connect-src 'self' https: wss:${dev ? " ws:" : ""}`,
  "frame-src https:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");


export const metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} – Live stock market news in plain English`, template: `%s – ${site.name}` },
  description: site.tagline,
  applicationName: site.name,
  openGraph: { title: site.name, description: site.tagline, type: "website", siteName: site.name },
  twitter: { card: "summary", title: site.name, description: site.tagline },
  referrer: "strict-origin-when-cross-origin",
  formatDetection: { telephone: false },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#120f17" },
    { media: "(prefers-color-scheme: light)", color: "#f7f5fa" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-GB" data-theme="dark" data-accent="violet" data-text="md" data-density="comfortable" data-motion="full" className={inter.variable} suppressHydrationWarning>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
        <script dangerouslySetInnerHTML={{ __html: SETTINGS_BOOT_SCRIPT }} />
        <link rel="preconnect" href="https://s3.tradingview.com" />
        <link rel="preconnect" href="https://www.tradingview-widget.com" />
        {ads.adsenseClient && (
          <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ads.adsenseClient}`} crossOrigin="anonymous" />
        )}
      </head>
      <body>{children}</body>
    </html>
  );
}
