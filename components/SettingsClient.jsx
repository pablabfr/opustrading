"use client";
import { useEffect, useState } from "react";
import { BASE, ads, site, sourceNames } from "@/lib/site";
import { CATEGORIES } from "@/lib/categories";
import { useAccount } from "@/lib/hooks";
import { useSettings } from "@/lib/settings";
import { accountsEnabled } from "@/lib/supabase";
import AuthModal, { passwordProblem } from "./AuthModal";
import Footer from "./Footer";
import { Logo, Wordmark } from "./Icons";

const SECTIONS = [
  ["appearance", "Appearance"],
  ["news", "News"],
  ["live", "Live updates"],
  ["time", "Time"],
  ["account", "Account"],
  ["privacy", "Privacy & data"],
];

function Row({ title, desc, children, stack = false }) {
  return (
    <div className={`set-row ${stack ? "stack" : ""}`}>
      <div className="set-text">
        <span className="set-title">{title}</span>
        {desc && <span className="set-desc">{desc}</span>}
      </div>
      <div className="set-control">{children}</div>
    </div>
  );
}

function Segmented({ value, options, onChange, label }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={String(v)} type="button" role="radio" aria-checked={value === v} className={value === v ? "is-active" : ""} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`switch ${checked ? "is-on" : ""}`} onClick={() => onChange(!checked)}>
      <span className="switch-knob" />
    </button>
  );
}

function ChipToggles({ items, hidden, onChange }) {
  const set = new Set(hidden);
  return (
    <div className="chip-toggles">
      {items.map(([key, label]) => {
        const on = !set.has(key);
        return (
          <button
            key={key}
            type="button"
            aria-pressed={on}
            className={`chip-toggle ${on ? "is-on" : ""}`}
            onClick={() => {
              const next = new Set(set);
              if (on) next.add(key);
              else next.delete(key);
              onChange([...next]);
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

const ACCENTS = [
  ["amber", "Amber"],
  ["violet", "Violet"],
  ["blue", "Blue"],
  ["green", "Green"],
  ["pink", "Pink"],
];

export default function SettingsClient() {
  const { settings: s, update, reset } = useSettings();
  const account = useAccount();
  const [saved, setSaved] = useState(false);
  const [auth, setAuth] = useState(false);
  const [pw, setPw] = useState({ next: "", confirm: "", msg: "", ok: false });
  const [notifyMsg, setNotifyMsg] = useState("");

  const set = (patch) => {
    update(patch);
    setSaved(true);
  };
  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 1600);
    return () => clearTimeout(t);
  }, [saved]);

  async function toggleNotify(on) {
    setNotifyMsg("");
    if (!on) return set({ notifyWatchlist: false });
    if (typeof Notification === "undefined") return setNotifyMsg("Your browser doesn't support notifications.");
    const perm = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
    if (perm !== "granted") return setNotifyMsg("Notifications are blocked for this site in your browser settings.");
    set({ notifyWatchlist: true });
  }

  async function changePassword(e) {
    e.preventDefault();
    const problem = passwordProblem(pw.next);
    if (problem) return setPw((p) => ({ ...p, msg: problem, ok: false }));
    if (pw.next !== pw.confirm) return setPw((p) => ({ ...p, msg: "The two passwords don't match.", ok: false }));
    const ok = await account.changePassword(pw.next);
    setPw({ next: "", confirm: "", ok, msg: ok ? "Password updated." : "Couldn't update it. Try signing out and back in first." });
  }

  async function deleteAccount() {
    if (!window.confirm("Delete your account and watchlist for good? This can't be undone.")) return;
    const ok = await account.deleteAccount();
    if (ok) window.location.href = `${BASE}/`;
    else setPw((p) => ({ ...p, msg: "Couldn't delete your account. Please try again.", ok: false }));
  }

  const adChoices = () => {
    try {
      window.googlefc = window.googlefc || {};
      window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
      window.googlefc.callbackQueue.push(() => window.googlefc.showRevocationMessage());
    } catch {}
  };

  return (
    <>
      <header className="site-header simple">
        <div className="wrap topbar-row">
          <a className="brand" href={`${BASE}/`} aria-label={`${site.name} home`}>
            <Logo />
            <Wordmark />
          </a>
          <a className="btn btn-ghost btn-sm" href={`${BASE}/`}>
            Back to the news
          </a>
        </div>
      </header>

      <main className="wrap settings">
        <div className="settings-head">
          <h1>Settings</h1>
          <p className="muted">Changes save straight away on this device.</p>
        </div>

        <div className="settings-layout">
          <nav className="settings-nav" aria-label="Settings sections">
            {SECTIONS.map(([id, label]) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
          </nav>

          <div className="settings-panels">
            <section id="appearance" className="set-card">
              <h2>Appearance</h2>
              <Row title="Theme" desc="System follows your device's light or dark setting.">
                <Segmented label="Theme" value={s.theme} onChange={(theme) => set({ theme })} options={[["system", "System"], ["light", "Light"], ["dark", "Dark"]]} />
              </Row>
              <Row title="Accent colour" desc="Used for buttons, links and highlights.">
                <div className="swatches" role="radiogroup" aria-label="Accent colour">
                  {ACCENTS.map(([key, label]) => (
                    <button key={key} type="button" role="radio" aria-checked={s.accent === key} aria-label={label} title={label} className={`swatch sw-${key} ${s.accent === key ? "is-active" : ""}`} onClick={() => set({ accent: key })} />
                  ))}
                </div>
              </Row>
              <Row title="Text size">
                <Segmented label="Text size" value={s.textSize} onChange={(textSize) => set({ textSize })} options={[["sm", "Small"], ["md", "Medium"], ["lg", "Large"]]} />
              </Row>
              <Row title="Layout" desc="Compact fits more stories on screen.">
                <Segmented label="Layout" value={s.density} onChange={(density) => set({ density })} options={[["comfortable", "Comfortable"], ["compact", "Compact"]]} />
              </Row>
              <Row title="Reduce motion" desc="Turns off sliding, fading and the moving headline ticker.">
                <Toggle label="Reduce motion" checked={s.reduceMotion} onChange={(reduceMotion) => set({ reduceMotion })} />
              </Row>
            </section>

            <section id="news" className="set-card">
              <h2>News</h2>
              <Row title="Open on" desc="The section you see first when you visit.">
                <select className="select" value={s.defaultSection} onChange={(e) => set({ defaultSection: e.target.value })}>
                  <option value="">Front page</option>
                  {Object.entries(CATEGORIES).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </Row>
              <Row title="AI summaries" desc="The one-line summary and 'Why it matters' on each story.">
                <Toggle label="AI summaries" checked={s.showSummaries} onChange={(showSummaries) => set({ showSummaries })} />
              </Row>
              <Row title="Live stock prices on stories" desc="Turn off to save data on slow connections.">
                <Toggle label="Live stock prices on stories" checked={s.showPrices} onChange={(showPrices) => set({ showPrices })} />
              </Row>
              <Row title="Good / bad news labels">
                <Toggle label="Good or bad news labels" checked={s.showMood} onChange={(showMood) => set({ showMood })} />
              </Row>
              <Row title="Topics" desc="Untick topics you don't want to see." stack>
                <ChipToggles items={Object.entries(CATEGORIES)} hidden={s.hiddenCats} onChange={(hiddenCats) => set({ hiddenCats })} />
              </Row>
              <Row title="Sources" desc="Untick publishers you'd rather not see." stack>
                <ChipToggles items={sourceNames.map((n) => [n, n])} hidden={s.hiddenSources} onChange={(hiddenSources) => set({ hiddenSources })} />
              </Row>
            </section>

            <section id="live" className="set-card">
              <h2>Live updates</h2>
              <Row title="Check for new stories automatically">
                <Toggle label="Check for new stories automatically" checked={s.autoRefresh} onChange={(autoRefresh) => set({ autoRefresh })} />
              </Row>
              <Row title="How often">
                <Segmented label="How often" value={s.refreshSecs} onChange={(refreshSecs) => set({ refreshSecs })} options={[[30, "30 sec"], [60, "1 min"], [300, "5 min"]]} />
              </Row>
              <Row title="When new stories arrive" desc="'Ask first' shows a button instead of moving the page.">
                <Segmented label="When new stories arrive" value={s.instantNew} onChange={(instantNew) => set({ instantNew })} options={[[true, "Show straight away"], [false, "Ask first"]]} />
              </Row>
              <Row title="Watchlist alerts" desc="A browser notification when a new story mentions a stock you've saved. Works while the site is open.">
                <Toggle label="Watchlist alerts" checked={s.notifyWatchlist} onChange={toggleNotify} />
              </Row>
              {notifyMsg && <p className="form-error">{notifyMsg}</p>}
            </section>

            <section id="time" className="set-card">
              <h2>Time</h2>
              <Row title="Clock and story times">
                <select className="select" value={s.clockZone} onChange={(e) => set({ clockZone: e.target.value })}>
                  <option value="Europe/London">London</option>
                  <option value="America/New_York">New York</option>
                  <option value="Asia/Tokyo">Tokyo</option>
                  <option value="local">My device's time zone</option>
                </select>
              </Row>
              <Row title="Clock format">
                <Segmented label="Clock format" value={s.hour12} onChange={(hour12) => set({ hour12 })} options={[[false, "24-hour"], [true, "12-hour"]]} />
              </Row>
            </section>

            <section id="account" className="set-card">
              <h2>Account</h2>
              {!accountsEnabled ? (
                <p className="muted">Accounts aren't switched on yet. Once they are, you'll be able to sign in here to save a watchlist.</p>
              ) : !account.user ? (
                <Row title="You're not signed in" desc="A free account lets you save stocks to a watchlist.">
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setAuth(true)}>
                    Sign in or create account
                  </button>
                </Row>
              ) : (
                <>
                  <Row title="Email" desc={account.user.email}>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={account.signOut}>
                      Sign out
                    </button>
                  </Row>
                  <Row title="Change password" stack>
                    <form className="pw-form" onSubmit={changePassword}>
                      <input type="password" autoComplete="new-password" placeholder="New password" value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} maxLength={72} />
                      <input type="password" autoComplete="new-password" placeholder="Confirm new password" value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} maxLength={72} />
                      <button type="submit" className="btn btn-primary btn-sm">
                        Update password
                      </button>
                    </form>
                  </Row>
                  {pw.msg && <p className={pw.ok ? "form-ok" : "form-error"}>{pw.msg}</p>}
                  <Row title="Delete account" desc="Permanently removes your email and watchlist.">
                    <button type="button" className="btn btn-danger btn-sm" onClick={deleteAccount}>
                      Delete account
                    </button>
                  </Row>
                </>
              )}
            </section>

            <section id="privacy" className="set-card">
              <h2>Privacy &amp; data</h2>
              <Row title="Ad privacy choices" desc={ads.adsenseClient ? "Change whether ads can be personalised." : "Ads aren't switched on yet, so there's nothing to choose."}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={adChoices} disabled={!ads.adsenseClient}>
                  Manage
                </button>
              </Row>
              <Row title="Reset settings" desc="Puts every setting on this page back to how it started.">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { reset(); setSaved(true); }}>
                  Reset
                </button>
              </Row>
              <p className="muted small">
                Settings are stored only in this browser. Read our <a href={`${BASE}/privacy/`}>privacy policy</a>.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
      <AuthModal open={auth} mode="signin" onClose={() => setAuth(false)} />
      <div className={`toast ${saved ? "is-on" : ""}`} role="status" aria-live="polite">
        Saved
      </div>
    </>
  );
}
