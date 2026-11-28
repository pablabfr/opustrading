"use client";
import { BASE, site } from "@/lib/site";
import { useSettings } from "@/lib/settings";
import Footer from "./Footer";
import { Logo, Wordmark } from "./Icons";

export default function SimplePage({ title, children }) {
  useSettings(); // keeps theme, accent and text size in step with the reader's settings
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
      <main className="wrap prose">
        <h1>{title}</h1>
        {children}
      </main>
      <Footer />
    </>
  );
}
