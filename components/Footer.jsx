import { BASE, site } from "@/lib/site";
import { Logo, Wordmark } from "./Icons";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <Logo size={24} />
          <Wordmark />
        </div>
        <nav className="footer-links" aria-label="Footer">
          <a href={`${BASE}/`}>Front page</a>
          <a href={`${BASE}/settings/`}>Settings</a>
          <a href={`${BASE}/about/`}>About</a>
          <a href={`${BASE}/privacy/`}>Privacy &amp; cookies</a>
        </nav>
        <p>
          <strong>This isn't financial advice.</strong> We use AI to summarise reporting from other publishers, and it can get things wrong, so read the original article before you
          act on anything. We never tell you what to buy or sell. If you invest, your capital is at risk and you could get back less than you put in.
        </p>
        <p>Some broker links are affiliate links, so we may earn a commission at no cost to you. Live prices and charts by TradingView.</p>
        <p className="muted small">© {new Date().getFullYear()} {site.name}</p>
      </div>
    </footer>
  );
}
